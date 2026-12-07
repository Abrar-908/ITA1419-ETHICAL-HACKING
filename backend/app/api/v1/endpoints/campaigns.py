from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import Campaign, EmailTemplate, SimulationEvent, Department, User
from app.schemas.all_schemas import (
    CampaignOut,
    CampaignCreate,
    CampaignUpdate,
    EmailTemplateOut,
    EmailTemplateCreate,
    SimulationEventCreate,
    SimulationEventOut,
)
from app.api.deps import require_admin, get_current_active_user, log_audit

router = APIRouter()

# --- Email Templates ---
@router.get("/templates", response_model=List[EmailTemplateOut], summary="List Phishing Email Templates")
def list_templates(
    vector: Optional[str] = None,
    difficulty: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(EmailTemplate)
    if vector:
        query = query.filter(EmailTemplate.attack_vector == vector)
    if difficulty:
        query = query.filter(EmailTemplate.difficulty == difficulty)
    return query.order_by(EmailTemplate.id.asc()).all()


@router.get("/templates/{template_id}", response_model=EmailTemplateOut, summary="Get Email Template by ID")
def get_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    template = db.query(EmailTemplate).filter(EmailTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Email template not found")
    return template


@router.post("/templates", response_model=EmailTemplateOut, status_code=status.HTTP_201_CREATED, summary="Create Email Template")
def create_template(
    template_in: EmailTemplateCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    template = EmailTemplate(**template_in.dict())
    db.add(template)
    db.commit()
    db.refresh(template)

    log_audit(
        db=db,
        user_id=admin.id,
        action="TEMPLATE_CREATED",
        entity_type="EmailTemplate",
        entity_id=template.id,
        details=f"Created simulation template: {template.title}"
    )
    return template


# --- Campaigns ---
@router.get("/my-inbox", summary="Get Active Simulations Assigned to Current Employee")
def get_my_simulation_inbox(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Returns active phishing simulations targeting the current user's department or all departments,
    including template details and whether the user already interacted with them.
    """
    campaigns = db.query(Campaign).filter(
        Campaign.status == "active"
    ).order_by(Campaign.created_at.desc()).all()

    inbox = []
    for c in campaigns:
        if c.target_department_id is not None and current_user.department_id is not None:
            if c.target_department_id != current_user.department_id:
                continue

        user_events = db.query(SimulationEvent).filter(
            SimulationEvent.campaign_id == c.id,
            (SimulationEvent.user_id == current_user.id) | (SimulationEvent.target_email == current_user.email)
        ).all()

        event_types = {e.event_type.lower() for e in user_events}
        tpl = c.template
        iocs = []
        if tpl and tpl.indicators_of_compromise:
            try:
                import json
                parsed = json.loads(tpl.indicators_of_compromise)
                iocs = parsed if isinstance(parsed, list) else [str(parsed)]
            except Exception:
                iocs = [line.strip() for line in tpl.indicators_of_compromise.splitlines() if line.strip()]

        inbox.append({
            "campaign_id": c.id,
            "campaign_name": c.name,
            "status": c.status,
            "scheduled_start": c.scheduled_start.isoformat() if c.scheduled_start else None,
            "template_title": tpl.title if tpl else "Security Simulation",
            "sender_name": tpl.sender_name if tpl else "IT Security",
            "sender_email": tpl.sender_email if tpl else "alert@company-security.net",
            "subject": tpl.subject if tpl else c.name,
            "body_html": tpl.body_html if tpl else "<p>Simulated security awareness message.</p>",
            "indicators": iocs,
            "landing_page_title": tpl.landing_page_title if tpl else "Security Verification Portal",
            "already_clicked": "clicked" in event_types,
            "already_reported": "reported" in event_types,
        })
    return inbox


@router.get("", response_model=List[CampaignOut], summary="List Phishing Simulation Campaigns")
@router.get("/", response_model=List[CampaignOut], include_in_schema=False)
def list_campaigns(
    status_filter: Optional[str] = None,
    department_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Campaign)
    if status_filter:
        query = query.filter(Campaign.status == status_filter)
    if department_id:
        query = query.filter(Campaign.target_department_id == department_id)
    campaigns = query.order_by(Campaign.created_at.desc()).all()

    results = []
    for c in campaigns:
        tpl_title = c.template.title if c.template else "Custom Template"
        dept_name = c.target_department.name if c.target_department else "All Departments"
        c_dict = {
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "template_id": c.template_id,
            "target_department_id": c.target_department_id,
            "status": c.status,
            "scheduled_start": c.scheduled_start,
            "completed_at": c.completed_at,
            "total_targets": c.total_targets,
            "delivered_count": c.delivered_count,
            "opened_count": c.opened_count or 0,
            "clicked_count": c.clicked_count,
            "reported_count": c.reported_count,
            "created_at": c.created_at,
            "template_title": tpl_title,
            "target_department_name": dept_name
        }
        results.append(CampaignOut(**c_dict))
    return results


@router.post("", response_model=CampaignOut, status_code=status.HTTP_201_CREATED, summary="Create Phishing Campaign")
@router.post("/", response_model=CampaignOut, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_campaign(
    campaign_in: CampaignCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    template = db.query(EmailTemplate).filter(EmailTemplate.id == campaign_in.template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Email template not found")

    # Determine real targeted users from database
    if campaign_in.selected_employee_ids and len(campaign_in.selected_employee_ids) > 0:
        target_users = db.query(User).filter(User.id.in_(campaign_in.selected_employee_ids)).all()
    elif campaign_in.target_department_id:
        target_users = db.query(User).filter(User.department_id == campaign_in.target_department_id, User.is_active == True).all()
    else:
        target_users = db.query(User).filter(User.role == "employee", User.is_active == True).all()

    target_count = len(target_users)
    is_active = (campaign_in.status or "active") == "active"
    campaign = Campaign(
        name=campaign_in.name,
        description=campaign_in.description,
        template_id=campaign_in.template_id,
        target_department_id=campaign_in.target_department_id,
        status=campaign_in.status or "active",
        total_targets=target_count,
        delivered_count=target_count if is_active else 0,
        opened_count=0,
        clicked_count=0,
        reported_count=0,
        scheduled_start=datetime.utcnow()
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    if is_active and target_users:
        for u in target_users:
            db.add(SimulationEvent(
                campaign_id=campaign.id,
                user_id=u.id,
                target_email=u.email,
                event_type="delivered",
                details=f"Simulation dispatched to {u.email}"
            ))
        db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_CREATED",
        entity_type="Campaign",
        entity_id=campaign.id,
        details=f"Created simulation campaign: '{campaign.name}' with status '{campaign.status}'"
    )

    dept_name = campaign.target_department.name if campaign.target_department else "All Departments"
    return CampaignOut(
        id=campaign.id,
        name=campaign.name,
        description=campaign.description,
        template_id=campaign.template_id,
        target_department_id=campaign.target_department_id,
        status=campaign.status,
        scheduled_start=campaign.scheduled_start,
        completed_at=campaign.completed_at,
        total_targets=campaign.total_targets,
        delivered_count=campaign.delivered_count,
        opened_count=campaign.opened_count,
        clicked_count=campaign.clicked_count,
        reported_count=campaign.reported_count,
        created_at=campaign.created_at,
        template_title=template.title,
        target_department_name=dept_name
    )


@router.get("/{campaign_id}", summary="Get Detailed Campaign Report")
def get_campaign_detail(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    events = db.query(SimulationEvent).filter(SimulationEvent.campaign_id == campaign_id).order_by(SimulationEvent.created_at.desc()).limit(20).all()
    
    delivered = campaign.delivered_count
    clicked = campaign.clicked_count
    reported = campaign.reported_count
    opened = campaign.opened_count or 0

    click_rate = round((clicked / delivered * 100), 1) if delivered > 0 else 0.0
    report_rate = round((reported / delivered * 100), 1) if delivered > 0 else 0.0
    interaction_rate = round(((clicked + reported) / delivered * 100), 1) if delivered > 0 else 0.0

    return {
        "id": campaign.id,
        "name": campaign.name,
        "description": campaign.description,
        "template_id": campaign.template_id,
        "template_title": campaign.template.title if campaign.template else "Custom",
        "attack_vector": campaign.template.attack_vector if campaign.template else "Phishing",
        "target_department": campaign.target_department.name if campaign.target_department else "All Departments",
        "status": campaign.status,
        "scheduled_start": campaign.scheduled_start.isoformat(),
        "completed_at": campaign.completed_at.isoformat() if campaign.completed_at else None,
        "total_targets": campaign.total_targets,
        "delivered_count": delivered,
        "opened_count": opened,
        "clicked_count": clicked,
        "reported_count": reported,
        "analytics": {
            "click_rate": click_rate,
            "report_rate": report_rate,
            "interaction_rate": min(interaction_rate, 100.0),
            "resilience_delta": round(report_rate - click_rate, 1)
        },
        "recent_events": [
            {
                "id": ev.id,
                "event_type": ev.event_type,
                "target_email": ev.target_email,
                "details": ev.details,
                "ip_address": ev.ip_address,
                "created_at": ev.created_at.isoformat()
            }
            for ev in events
        ]
    }


@router.put("/{campaign_id}", response_model=CampaignOut, summary="Update Campaign")
def update_campaign(
    campaign_id: int,
    campaign_in: CampaignUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    if campaign_in.name:
        campaign.name = campaign_in.name
    if campaign_in.description is not None:
        campaign.description = campaign_in.description
    if campaign_in.status:
        campaign.status = campaign_in.status
        if campaign_in.status == "completed" and not campaign.completed_at:
            campaign.completed_at = datetime.utcnow()
    if campaign_in.target_department_id is not None:
        campaign.target_department_id = campaign_in.target_department_id

    db.commit()
    db.refresh(campaign)

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_UPDATED",
        entity_type="Campaign",
        entity_id=campaign.id,
        details=f"Updated campaign {campaign.name} (Status: {campaign.status})"
    )

    dept_name = campaign.target_department.name if campaign.target_department else "All Departments"
    return CampaignOut(
        id=campaign.id,
        name=campaign.name,
        description=campaign.description,
        template_id=campaign.template_id,
        target_department_id=campaign.target_department_id,
        status=campaign.status,
        scheduled_start=campaign.scheduled_start,
        completed_at=campaign.completed_at,
        total_targets=campaign.total_targets,
        delivered_count=campaign.delivered_count,
        opened_count=campaign.opened_count or 0,
        clicked_count=campaign.clicked_count,
        reported_count=campaign.reported_count,
        created_at=campaign.created_at,
        template_title=campaign.template.title if campaign.template else "Custom",
        target_department_name=dept_name
    )


@router.post("/{campaign_id}/launch", summary="Launch/Resume Campaign Simulation")
def launch_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.status = "active"
    if campaign.delivered_count == 0:
        if campaign.target_department_id:
            target_users = db.query(User).filter(User.department_id == campaign.target_department_id, User.is_active == True).all()
        else:
            target_users = db.query(User).filter(User.role == "employee", User.is_active == True).all()
        campaign.total_targets = len(target_users)
        campaign.delivered_count = len(target_users)
        existing_delivered = db.query(SimulationEvent).filter(
            SimulationEvent.campaign_id == campaign.id,
            SimulationEvent.event_type == "delivered"
        ).count()
        if existing_delivered == 0:
            for u in target_users:
                db.add(SimulationEvent(
                    campaign_id=campaign.id,
                    user_id=u.id,
                    target_email=u.email,
                    event_type="delivered",
                    details=f"Simulation dispatched to {u.email}"
                ))
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_LAUNCHED",
        entity_type="Campaign",
        entity_id=campaign.id,
        details=f"Launched simulation run for '{campaign.name}'"
    )
    return {"message": f"Campaign '{campaign.name}' is now active and delivering simulations."}


@router.post("/{campaign_id}/pause", summary="Pause Campaign Simulation")
def pause_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.status = "paused"
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_PAUSED",
        entity_type="Campaign",
        entity_id=campaign.id,
        details=f"Paused simulation run for '{campaign.name}'"
    )
    return {"message": f"Campaign '{campaign.name}' is now paused."}


@router.post("/{campaign_id}/complete", summary="Mark Campaign as Completed")
def complete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.status = "completed"
    campaign.completed_at = datetime.utcnow()
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_COMPLETED",
        entity_type="Campaign",
        entity_id=campaign.id,
        details=f"Completed campaign '{campaign.name}'"
    )
    return {"message": f"Campaign '{campaign.name}' marked as completed."}


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete Campaign")
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    camp_name = campaign.name
    db.delete(campaign)
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="CAMPAIGN_DELETED",
        entity_type="Campaign",
        entity_id=campaign_id,
        details=f"Deleted campaign '{camp_name}'"
    )
    return None


@router.post("/{campaign_id}/events", response_model=SimulationEventOut, status_code=status.HTTP_201_CREATED, summary="Record Simulation Telemetry")
def record_simulation_event(
    campaign_id: int,
    event_in: SimulationEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Records an internal simulation telemetry event (delivered, opened, clicked, reported)
    and updates campaign counters in real-time.
    """
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    user = db.query(User).filter(User.email == event_in.target_email).first()
    user_id = user.id if user else current_user.id

    ev_type = event_in.event_type.strip().lower()
    if ev_type not in {"delivered", "opened", "clicked", "reported"}:
        raise HTTPException(status_code=400, detail="Invalid simulation event_type")

    if ev_type == "delivered":
        campaign.delivered_count += 1
    elif ev_type == "opened":
        campaign.opened_count = (campaign.opened_count or 0) + 1
    elif ev_type == "clicked":
        campaign.clicked_count += 1
    elif ev_type == "reported":
        campaign.reported_count += 1

    event = SimulationEvent(
        campaign_id=campaign_id,
        user_id=user_id,
        target_email=event_in.target_email,
        event_type=ev_type,
        details=event_in.details or f"Simulation event: {ev_type}"
    )
    db.add(event)
    db.commit()
    db.refresh(event)

    return event
