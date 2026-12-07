from typing import Dict, Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import (
    User,
    Department,
    Campaign,
    SimulationEvent,
    QuizResult,
    PretextingAssessment,
    TrainingModule,
    AuditLog,
)
from app.api.deps import get_current_active_user
from app.services.risk_engine import (
    compute_organizational_risk_summary,
    compute_department_risks,
    compute_employee_risk,
    calculate_composite_risk,
    classify_risk,
)

router = APIRouter()


@router.get("/risk-model", summary="Get Four-Factor Risk Scoring Analytics")
def get_risk_model_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Returns transparent employee and department-wise risk indicators:
    Formula: Risk Score = (Phishing × 0.40) + (Vishing × 0.25) + (Pretexting × 0.20) + ((100 - Knowledge Score) × 0.15)
    Classifications: Low (0-39), Medium (40-69), High (70-100).
    """
    return compute_organizational_risk_summary(db)


@router.get("/overview", summary="Get Admin Dashboard KPI Metrics")
def get_overview_kpis(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Returns live aggregated KPIs computed directly from the database.
    """
    summary = compute_organizational_risk_summary(db)
    total_employees = db.query(User).filter(User.role == "employee").count()
    total_campaigns = db.query(Campaign).count()
    active_campaigns = db.query(Campaign).filter(Campaign.status == "active").count()

    delivered_sum = db.query(func.sum(Campaign.delivered_count)).scalar() or 0
    clicked_sum = db.query(func.sum(Campaign.clicked_count)).scalar() or 0
    reported_sum = db.query(func.sum(Campaign.reported_count)).scalar() or 0

    click_rate = round((clicked_sum / delivered_sum * 100), 1) if delivered_sum > 0 else 0.0
    report_rate = round((reported_sum / delivered_sum * 100), 1) if delivered_sum > 0 else 0.0

    # Compute training completion dynamically from passed post-training quizzes
    employees = db.query(User).filter(User.role == "employee").all()
    if employees:
        emp_ids = [e.id for e in employees]
        passed_users = (
            db.query(QuizResult.user_id)
            .filter(QuizResult.user_id.in_(emp_ids), QuizResult.passed == True)
            .distinct()
            .count()
        )
        training_completion_rate = round((passed_users / len(employees)) * 100, 1)
    else:
        passed_users = 0
        training_completion_rate = 0.0

    return {
        "total_employees": total_employees,
        "total_campaigns": total_campaigns,
        "active_campaigns": active_campaigns,
        "average_risk_score": summary["overall"]["organization_risk_score"],
        "phishing_click_rate": click_rate,
        "suspicious_report_rate": report_rate,
        "training_completion_rate": training_completion_rate,
        "employees_trained_count": passed_users,
    }


@router.get("/department-matrix", summary="Get Department Vulnerability Matrix")
def get_department_matrix(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    dept_risks = compute_department_risks(db)
    matrix = []
    for d in dept_risks:
        matrix.append({
            "department": d["department_name"],
            "code": d["department_code"],
            "riskScore": d["composite_risk_score"],
            "phishingRisk": d["phishing_risk"],
            "vishingRisk": d["vishing_risk"],
            "pretextingRisk": d["pretexting_risk"],
            "knowledgeScore": d["knowledge_score"],
            "knowledgeWeakness": d["knowledge_weakness"],
            "clickRate": d["click_rate"],
            "reportRate": d["report_rate"],
            "headCount": d["headcount"],
            "riskLevel": d["risk_level"]
        })
    return matrix


@router.get("/vectors", summary="Get Attack Vector Vulnerability Share")
def get_attack_vectors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return [
        {"name": "Phishing (40% Weight)", "value": 40, "color": "#38BDF8"},
        {"name": "Vishing (25% Weight)", "value": 25, "color": "#A855F7"},
        {"name": "Pretexting (20% Weight)", "value": 20, "color": "#F43F5E"},
        {"name": "Knowledge Weakness (15% Weight)", "value": 15, "color": "#F59E0B"},
    ]


@router.get("/trends", summary="Get Campaign & Assessment Trends from Database")
def get_behavioral_trends(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    campaigns = db.query(Campaign).order_by(Campaign.created_at.asc()).all()
    if not campaigns:
        return []

    trends = []
    for c in campaigns:
        click_rate = round((c.clicked_count / c.delivered_count * 100), 1) if c.delivered_count > 0 else 0.0
        report_rate = round((c.reported_count / c.delivered_count * 100), 1) if c.delivered_count > 0 else 0.0
        trends.append({
            "label": c.name[:20] + ("..." if len(c.name) > 20 else ""),
            "date": c.created_at.strftime("%b %d"),
            "clickRate": click_rate,
            "reportRate": report_rate,
            "delivered": c.delivered_count,
        })
    return trends


@router.get("/recent-activities", summary="Get Live Recent Simulation & Assessment Activities")
def get_recent_activities(
    limit: int = 12,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    items: List[Dict[str, Any]] = []

    events_q = db.query(SimulationEvent).filter(SimulationEvent.event_type != "delivered")
    if current_user.role not in ["admin", "analyst"]:
        events_q = events_q.filter(
            (SimulationEvent.user_id == current_user.id) | (SimulationEvent.target_email == current_user.email)
        )
    for ev in events_q.order_by(SimulationEvent.created_at.desc()).limit(limit).all():
        u = ev.user
        dept = u.department.name if u and u.department else "Organization"
        ev_lower = ev.event_type.lower()
        items.append({
            "id": f"ev-{ev.id}",
            "type": "click" if ev_lower == "clicked" else "report" if ev_lower == "reported" else "launch",
            "user": u.full_name if u else ev.target_email,
            "department": dept,
            "detail": ev.details or f"Phishing simulation {ev_lower}: {ev.campaign.name if ev.campaign else ''}",
            "timestamp": ev.created_at.isoformat(),
            "severity": "high" if ev_lower == "clicked" else "low" if ev_lower == "reported" else "medium",
        })

    vish_q = db.query(PretextingAssessment)
    if current_user.role not in ["admin", "analyst"]:
        vish_q = vish_q.filter(PretextingAssessment.user_id == current_user.id)
    for pa in vish_q.order_by(PretextingAssessment.completed_at.desc()).limit(6).all():
        u = pa.user
        dept = u.department.name if u and u.department else "Organization"
        items.append({
            "id": f"pa-{pa.id}",
            "type": "assessment",
            "user": u.full_name if u else "Employee",
            "department": dept,
            "detail": f"Vishing/Pretexting scenario ({pa.scenario.title if pa.scenario else 'Scenario'}): {'Detected' if pa.detected_suspicion else 'Vulnerable'}",
            "timestamp": pa.completed_at.isoformat(),
            "severity": "low" if pa.detected_suspicion else "high",
        })

    quiz_q = db.query(QuizResult)
    if current_user.role not in ["admin", "analyst"]:
        quiz_q = quiz_q.filter(QuizResult.user_id == current_user.id)
    for qr in quiz_q.order_by(QuizResult.completed_at.desc()).limit(6).all():
        u = qr.user
        dept = u.department.name if u and u.department else "Organization"
        items.append({
            "id": f"qr-{qr.id}",
            "type": "assessment",
            "user": u.full_name if u else "Employee",
            "department": dept,
            "detail": f"Security Quiz ({qr.assessment_type}): scored {qr.score}/{qr.total_questions} ({qr.percentage:.0f}%)",
            "timestamp": qr.completed_at.isoformat(),
            "severity": "low" if qr.passed else "medium",
        })

    items.sort(key=lambda x: x["timestamp"], reverse=True)
    return items[:limit]


@router.get("/employee-summary", summary="Get Logged-In Employee Real Metrics")
def get_employee_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Returns live metrics computed strictly from stored database interactions for the logged-in user.
    """
    emp_risk = compute_employee_risk(db, current_user)
    awareness_score = round(max(0.0, 100.0 - emp_risk["composite_risk_score"]), 1)

    events = db.query(SimulationEvent).filter(
        (SimulationEvent.user_id == current_user.id) | (SimulationEvent.target_email == current_user.email)
    ).all()
    delivered = sum(1 for e in events if e.event_type.lower() == "delivered")
    clicked = sum(1 for e in events if e.event_type.lower() == "clicked")
    reported = sum(1 for e in events if e.event_type.lower() == "reported")

    assessments = db.query(PretextingAssessment).filter(PretextingAssessment.user_id == current_user.id).all()
    scenarios_passed = sum(1 for a in assessments if a.detected_suspicion)

    quizzes = db.query(QuizResult).filter(QuizResult.user_id == current_user.id).order_by(QuizResult.completed_at.desc()).all()
    latest_quiz = quizzes[0].percentage if quizzes else None

    total_modules = db.query(TrainingModule).count()
    completed_logs = db.query(AuditLog).filter(
        AuditLog.user_id == current_user.id,
        AuditLog.action == "TRAINING_MODULE_COMPLETED"
    ).all()
    completed_modules = len(set(l.entity_id for l in completed_logs if l.entity_id))

    return {
        "awareness_score": awareness_score,
        "composite_risk_score": emp_risk["composite_risk_score"],
        "risk_level": emp_risk["risk_level"],
        "department_name": emp_risk["department_name"],
        "simulations_delivered": delivered,
        "simulations_clicked": clicked,
        "simulations_reported": reported,
        "scenarios_completed": len(assessments),
        "scenarios_passed": scenarios_passed,
        "total_modules": total_modules,
        "completed_modules": min(completed_modules, total_modules),
        "latest_quiz_score": latest_quiz,
    }
