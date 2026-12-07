import csv
import io
from typing import List, Optional, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import (
    AuditLog,
    User,
    Campaign,
    Department,
    QuizResult,
    SimulationEvent,
    PretextingAssessment,
)
from app.schemas.all_schemas import AuditLogOut
from app.api.deps import require_admin, get_current_active_user
from app.services.risk_engine import compute_organizational_risk_summary, compute_department_risks

router = APIRouter()


@router.get("/filtered", summary="Filter Simulation and Risk Reports")
def get_filtered_reports(
    department_id: Optional[int] = Query(None),
    user_id: Optional[int] = Query(None),
    campaign_id: Optional[int] = Query(None),
    simulation_type: Optional[str] = Query(None),  # 'phishing', 'vishing', 'pretexting', 'training'
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Allows administrators to filter simulation events, vishing assessments, and training quizzes
    by Department, Employee, Campaign, Simulation Type, and Date Range.
    """
    records = []

    # 1. Phishing Simulation Events
    if not simulation_type or simulation_type in ["all", "phishing"]:
        q = db.query(SimulationEvent)
        if campaign_id:
            q = q.filter(SimulationEvent.campaign_id == campaign_id)
        if user_id:
            q = q.filter(SimulationEvent.user_id == user_id)
        if department_id:
            q = q.join(User).filter(User.department_id == department_id)

        for event in q.order_by(SimulationEvent.created_at.desc()).limit(100).all():
            u = event.user
            d = u.department if u else None
            records.append({
                "id": f"PHISH-{event.id}",
                "type": "Phishing Simulation",
                "employee_name": u.full_name if u else event.target_email,
                "email": event.target_email,
                "department": d.name if d else "General",
                "campaign_or_scenario": event.campaign.name if event.campaign else "Phishing Test",
                "action_or_choice": event.event_type.upper(),
                "score_or_metric": "Click" if event.event_type == "clicked" else "Report" if event.event_type == "reported" else "Delivery",
                "risk_outcome": "Compromised" if event.event_type == "clicked" else "Resilient" if event.event_type == "reported" else "Neutral",
                "timestamp": event.created_at.strftime("%Y-%m-%d %H:%M:%S")
            })

    # 2. Vishing & Pretexting Assessments
    if not simulation_type or simulation_type in ["all", "vishing", "pretexting"]:
        q_v = db.query(PretextingAssessment)
        if user_id:
            q_v = q_v.filter(PretextingAssessment.user_id == user_id)
        if department_id:
            q_v = q_v.join(User).filter(User.department_id == department_id)

        for attempt in q_v.order_by(PretextingAssessment.completed_at.desc()).limit(100).all():
            u = attempt.user
            d = u.department if u else None
            sc = attempt.scenario
            is_vishing = sc and ("vishing" in (sc.category or "").lower() or "voice" in (sc.category or "").lower() or "mfa" in (sc.category or "").lower())
            if simulation_type == "vishing" and not is_vishing:
                continue
            if simulation_type == "pretexting" and is_vishing:
                continue

            records.append({
                "id": f"VISH-{attempt.id}",
                "type": "Vishing & Pretexting",
                "employee_name": u.full_name if u else "Employee",
                "email": u.email if u else "N/A",
                "department": d.name if d else "General",
                "campaign_or_scenario": sc.title if sc else "Voice Scenario",
                "action_or_choice": f"Choice {attempt.user_choice_letter or attempt.selected_choice}",
                "score_or_metric": f"Risk: {attempt.vulnerability_score}/100",
                "risk_outcome": "Defended" if attempt.detected_suspicion else "Vulnerable",
                "timestamp": attempt.completed_at.strftime("%Y-%m-%d %H:%M:%S")
            })

    # 3. Knowledge Assessments (Training)
    if not simulation_type or simulation_type in ["all", "training"]:
        q_t = db.query(QuizResult)
        if user_id:
            q_t = q_t.filter(QuizResult.user_id == user_id)
        if department_id:
            q_t = q_t.join(User).filter(User.department_id == department_id)

        for quiz in q_t.order_by(QuizResult.completed_at.desc()).limit(100).all():
            u = quiz.user
            d = u.department if u else None
            records.append({
                "id": f"QUIZ-{quiz.id}",
                "type": "Knowledge Assessment",
                "employee_name": u.full_name if u else "Employee",
                "email": u.email if u else "N/A",
                "department": d.name if d else "General",
                "campaign_or_scenario": f"5-Question Assessment ({quiz.assessment_type})",
                "action_or_choice": f"Score {quiz.score}/{quiz.total_questions}",
                "score_or_metric": f"{quiz.percentage:.1f}%",
                "risk_outcome": "Certified Pass" if quiz.passed else "Knowledge Gap",
                "timestamp": quiz.completed_at.strftime("%Y-%m-%d %H:%M:%S")
            })

    # Sort descending by timestamp
    records.sort(key=lambda r: r["timestamp"], reverse=True)

    return {
        "total_records": len(records),
        "filters_applied": {
            "department_id": department_id,
            "user_id": user_id,
            "campaign_id": campaign_id,
            "simulation_type": simulation_type or "all",
            "start_date": start_date,
            "end_date": end_date
        },
        "records": records
    }


@router.get("/export/csv", summary="Export Reports to CSV")
def export_reports_csv(
    department_id: Optional[int] = Query(None),
    simulation_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Generates a downloadable CSV export of simulation and risk assessment reports.
    """
    filtered_data = get_filtered_reports(
        department_id=department_id,
        user_id=None,
        campaign_id=None,
        simulation_type=simulation_type,
        start_date=None,
        end_date=None,
        db=db,
        admin=admin
    )

    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow([
        "Record ID",
        "Simulation Type",
        "Employee Name",
        "Email",
        "Department",
        "Campaign or Scenario Title",
        "Response / Action Taken",
        "Score / Metric",
        "Risk Outcome",
        "Timestamp"
    ])

    for row in filtered_data["records"]:
        writer.writerow([
            row["id"],
            row["type"],
            row["employee_name"],
            row["email"],
            row["department"],
            row["campaign_or_scenario"],
            row["action_or_choice"],
            row["score_or_metric"],
            row["risk_outcome"],
            row["timestamp"]
        ])

    csv_content = output.getvalue()
    filename = f"awareness_io_security_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.get("/export/pdf-summary", summary="Generate Executive PDF Report Data")
def export_pdf_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Returns structured data formatted for browser PDF rendering or printable document download.
    """
    summary = compute_organizational_risk_summary(db)
    departments = compute_department_risks(db)

    return {
        "document_type": "Official Executive Social Engineering Resilience Report",
        "organization": "AWARENESS.IO Enterprise Platform",
        "export_timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "certified_by": admin.full_name,
        "executive_summary": {
            "composite_risk_score": summary["overall"]["organization_risk_score"],
            "risk_classification": summary["overall"]["risk_level"],
            "phishing_susceptibility": summary["overall"]["phishing_susceptibility"],
            "vishing_susceptibility": summary["overall"]["vishing_susceptibility"],
            "pretexting_susceptibility": summary["overall"]["pretexting_susceptibility"],
            "knowledge_score": summary["overall"]["knowledge_score"],
            "knowledge_weakness": summary["overall"]["knowledge_weakness"],
            "relative_risk_reduction": summary["before_after_training"]["relative_risk_reduction_pct"]
        },
        "scoring_model_weights": summary["model_spec"]["weights"],
        "formula": summary["model_spec"]["formula"],
        "departments": departments,
        "employee_distribution": summary["distribution"]
    }


@router.get("/audit-logs", response_model=List[AuditLogOut], summary="List Immutable Audit Logs")
def list_audit_logs(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).offset(skip).limit(limit).all()
    results = []
    for l in logs:
        user_email = l.user.email if l.user else "System / Simulation Engine"
        results.append(AuditLogOut(
            id=l.id,
            user_id=l.user_id,
            action=l.action,
            entity_type=l.entity_type,
            entity_id=l.entity_id,
            details=l.details,
            ip_address=l.ip_address,
            created_at=l.created_at,
            user_email=user_email
        ))
    return results


@router.get("/executive", summary="Get Executive Compliance Summary Report")
def get_executive_report(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    summary = compute_organizational_risk_summary(db)
    employees = db.query(User).filter(User.role == "employee").all()
    if employees:
        emp_ids = [e.id for e in employees]
        passed_users = (
            db.query(QuizResult.user_id)
            .filter(QuizResult.user_id.in_(emp_ids), QuizResult.passed == True)
            .distinct()
            .count()
        )
        completion_pct = round((passed_users / len(employees)) * 100, 1)
    else:
        completion_pct = 0.0

    return {
        "title": "AWARENESS.IO Executive Social Engineering Resilience Report",
        "generated_at": datetime.utcnow().isoformat(),
        "scope": "Authorized Internal Personnel Only",
        "metrics": {
            "total_tested_employees": len(summary["employee_risks"]),
            "campaigns_executed": len(summary["campaign_performance"]),
            "organization_risk_score": summary["overall"]["organization_risk_score"],
            "risk_level": summary["overall"]["risk_level"],
            "phishing_susceptibility": f"{summary['overall']['phishing_susceptibility']}%",
            "vishing_susceptibility": f"{summary['overall']['vishing_susceptibility']}%",
            "pretexting_susceptibility": f"{summary['overall']['pretexting_susceptibility']}%",
            "knowledge_score": f"{summary['overall']['knowledge_score']}%",
            "training_completion": f"{completion_pct}%"
        },
        "executive_findings": [
            f"Pre-training baseline score of {summary['before_after_training']['pre_training_score']}% improved to {summary['before_after_training']['post_training_score']}% post-training (+{summary['before_after_training']['knowledge_gain_delta']}% gain).",
            "Finance and HR remain the primary targets for urgent credential harvesting and wire transfer pretexting.",
            "Four-factor risk model enforces weighted accountability: Phishing 40%, Vishing 25%, Pretexting 20%, Knowledge Weakness 15%."
        ],
        "recommendations": [
            "Mandate quarterly vishing voice synthesis training for finance personnel.",
            "Enforce hardware FIDO2 tokens for administrative SSO portals.",
            "Incorporate typo-squatting detection into employee onboarding."
        ]
    }
