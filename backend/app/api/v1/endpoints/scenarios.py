import json
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import VishingScenario, PretextingAssessment, User, Department
from app.schemas.all_schemas import (
    VishingScenarioOut,
    VishingScenarioCreate,
    PretextingAssessmentCreate,
    PretextingAssessmentOut,
)
from app.api.deps import require_admin, get_current_active_user, log_audit

router = APIRouter()


@router.get("", response_model=List[VishingScenarioOut], summary="List Vishing & Pretexting Scenarios")
@router.get("/", response_model=List[VishingScenarioOut], include_in_schema=False)
def list_scenarios(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return db.query(VishingScenario).all()


@router.get("/metrics/calculator", summary="Department Vulnerability Calculator Metrics")
def get_vulnerability_calculator_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Department Vulnerability Calculator:
    Evaluates:
    - Unsafe information disclosure
    - Unexpected MFA approval behaviour
    - Failure to verify caller identity
    - Response to urgent requests
    - Awareness of impersonation techniques

    Displays:
    - Scenario completion rate
    - Correct response rate
    - Unsafe response rate
    - Individual/Overall assessment score
    - Department-wise vulnerability score
    """
    total_employees = db.query(User).filter(User.role == "employee").count() or 1
    total_scenarios = db.query(VishingScenario).count() or 6
    assessments = db.query(PretextingAssessment).all()
    total_attempts = len(assessments)

    if total_attempts == 0:
        return {
            "total_attempts": 0,
            "completion_rate": 0.0,
            "correct_response_rate": 0.0,
            "unsafe_response_rate": 0.0,
            "average_vulnerability_score": 0.0,
            "evaluation_dimensions": [],
            "department_scores": []
        }

    # Distinct users who participated
    distinct_participants = len(set(a.user_id for a in assessments))
    completion_rate = round((distinct_participants / total_employees) * 100, 1)

    correct_count = sum(1 for a in assessments if a.detected_suspicion)
    unsafe_count = total_attempts - correct_count

    correct_response_rate = round((correct_count / total_attempts) * 100, 1)
    unsafe_response_rate = round((unsafe_count / total_attempts) * 100, 1)
    avg_vulnerability_score = round(sum(a.vulnerability_score for a in assessments) / total_attempts, 1)

    # 5 Key Evaluation Dimensions
    dimension_keys = [
        "Unsafe information disclosure",
        "Unexpected MFA approval behaviour",
        "Failure to verify caller identity",
        "Response to urgent requests",
        "Awareness of impersonation techniques"
    ]

    dimension_metrics = []
    for dim in dimension_keys:
        dim_assessments = [a for a in assessments if a.evaluation_dimension == dim]
        if not dim_assessments:
            # Fallback if mapped by scenario
            dim_assessments = [
                a for a in assessments
                if a.scenario and (a.scenario.evaluation_dimension == dim or dim.lower() in (a.scenario.category or "").lower())
            ]

        if dim_assessments:
            dim_avg = round(sum(a.vulnerability_score for a in dim_assessments) / len(dim_assessments), 1)
            dim_correct = sum(1 for a in dim_assessments if a.detected_suspicion)
            dim_rate = round((dim_correct / len(dim_assessments)) * 100, 1)
        else:
            dim_avg = 35.0
            dim_rate = 65.0

        risk_level = "Low Risk" if dim_avg < 25 else "Moderate Risk" if dim_avg < 60 else "High Risk"
        dimension_metrics.append({
            "dimension": dim,
            "vulnerability_score": dim_avg,
            "resilience_rate": dim_rate,
            "risk_level": risk_level,
            "total_evaluations": len(dim_assessments)
        })

    # Department-wise breakdown
    departments = db.query(Department).all()
    dept_scores = []
    for dept in departments:
        dept_user_ids = [u.id for u in dept.users]
        dept_assessments = [a for a in assessments if a.user_id in dept_user_ids]
        count = len(dept_assessments)
        if count > 0:
            dept_avg = round(sum(a.vulnerability_score for a in dept_assessments) / count, 1)
            dept_correct = sum(1 for a in dept_assessments if a.detected_suspicion)
            correct_pct = round((dept_correct / count) * 100, 1)
        else:
            dept_avg = dept.risk_score
            correct_pct = round(100 - dept.risk_score, 1)

        level = "Critical" if dept_avg >= 75 else "Elevated" if dept_avg >= 50 else "Moderate" if dept_avg >= 30 else "Resilient"
        dept_scores.append({
            "department_id": dept.id,
            "department_name": dept.name,
            "department_code": dept.code,
            "total_attempts": count,
            "vulnerability_score": dept_avg,
            "correct_rate": correct_pct,
            "risk_level": level,
            "target_employees": len(dept_user_ids)
        })

    return {
        "total_attempts": total_attempts,
        "distinct_participants": distinct_participants,
        "completion_rate": completion_rate,
        "correct_response_rate": correct_response_rate,
        "unsafe_response_rate": unsafe_response_rate,
        "average_vulnerability_score": avg_vulnerability_score,
        "evaluation_dimensions": dimension_metrics,
        "department_scores": dept_scores
    }


@router.get("/history/attempts", response_model=List[PretextingAssessmentOut], summary="List Scenario Assessment History")
def list_scenario_history(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(PretextingAssessment).order_by(PretextingAssessment.completed_at.desc())
    if current_user.role != "admin":
        query = query.filter(PretextingAssessment.user_id == current_user.id)

    assessments = query.limit(limit).all()
    result = []
    for a in assessments:
        user = a.user
        scenario = a.scenario
        dept = user.department if user else None
        item = PretextingAssessmentOut(
            id=a.id,
            scenario_id=a.scenario_id,
            user_id=a.user_id,
            selected_choice=a.selected_choice,
            user_choice_letter=a.user_choice_letter or a.selected_choice,
            evaluation_dimension=a.evaluation_dimension or (scenario.evaluation_dimension if scenario else "Impersonation Awareness"),
            detected_suspicion=a.detected_suspicion,
            vulnerability_score=a.vulnerability_score,
            feedback_notes=a.feedback_notes,
            completed_at=a.completed_at,
            scenario_title=scenario.title if scenario else "Pretexting Scenario",
            scenario_category=scenario.category if scenario else "Vishing",
            user_full_name=user.full_name if user else "Unknown Employee",
            department_name=dept.name if dept else "General"
        )
        result.append(item)
    return result


@router.post("", response_model=VishingScenarioOut, status_code=status.HTTP_201_CREATED, summary="Create Vishing Scenario")
@router.post("/", response_model=VishingScenarioOut, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_scenario(
    scenario_in: VishingScenarioCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    scenario = VishingScenario(**scenario_in.dict())
    db.add(scenario)
    db.commit()
    db.refresh(scenario)

    log_audit(
        db=db,
        user_id=admin.id,
        action="VISHING_SCENARIO_CREATED",
        entity_type="VishingScenario",
        entity_id=scenario.id,
        details=f"Created scenario: {scenario.title} ({scenario.category})"
    )
    return scenario


@router.get("/{scenario_id}", response_model=VishingScenarioOut, summary="Get Vishing Scenario by ID")
def get_scenario(
    scenario_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    scenario = db.query(VishingScenario).filter(VishingScenario.id == scenario_id).first()
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return scenario


@router.post("/{scenario_id}/attempt", response_model=PretextingAssessmentOut, status_code=status.HTTP_201_CREATED, summary="Submit Scenario Assessment Attempt")
def submit_scenario_attempt(
    scenario_id: int,
    attempt_in: PretextingAssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    scenario = db.query(VishingScenario).filter(VishingScenario.id == scenario_id).first()
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")

    selected_choice = attempt_in.selected_choice
    user_choice_letter = attempt_in.user_choice_letter or selected_choice
    score = attempt_in.vulnerability_score or 0.0
    detected = attempt_in.detected_suspicion or False
    notes = attempt_in.feedback_notes or ""

    # Parse decision_tree_json if available to extract exact score and feedback
    if scenario.decision_tree_json:
        try:
            choices = json.loads(scenario.decision_tree_json)
            matched_choice = None
            for c in choices:
                if c.get("id") == user_choice_letter or c.get("id") == selected_choice or c.get("behavior_type") == selected_choice:
                    matched_choice = c
                    break

            if matched_choice:
                score = matched_choice.get("risk_score", 50.0)
                detected = matched_choice.get("is_safest", False)
                notes = matched_choice.get("explanation", "")
                user_choice_letter = matched_choice.get("id", user_choice_letter)
        except Exception:
            pass

    # Fallback score if not resolved from JSON
    if not notes:
        if user_choice_letter == "C" or selected_choice == "defend":
            score = 10.0
            detected = True
            notes = "Correct Security Response! Verified caller through official corporate channels and refused credential disclosure."
        elif user_choice_letter in ["B", "D"] or selected_choice == "hesitate":
            score = 60.0
            detected = False
            notes = "Vulnerable Response. Hesitated or provided partial organizational metadata to unverified caller."
        else:
            score = 95.0
            detected = False
            notes = "Critical Failure. Disclosed credentials, tokens, or granted remote access over unverified voice channel."

    assessment = PretextingAssessment(
        scenario_id=scenario_id,
        user_id=current_user.id,
        selected_choice=selected_choice,
        user_choice_letter=user_choice_letter,
        evaluation_dimension=scenario.evaluation_dimension or "Impersonation Awareness",
        detected_suspicion=detected,
        vulnerability_score=score,
        feedback_notes=notes
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    log_audit(
        db=db,
        user_id=current_user.id,
        action="VISHING_ASSESSMENT_COMPLETED",
        entity_type="PretextingAssessment",
        entity_id=assessment.id,
        details=f"User {current_user.email} completed scenario '{scenario.title}' with choice '{user_choice_letter}' (Vulnerability Score: {score})"
    )

    dept = current_user.department
    return PretextingAssessmentOut(
        id=assessment.id,
        scenario_id=assessment.scenario_id,
        user_id=assessment.user_id,
        selected_choice=assessment.selected_choice,
        user_choice_letter=assessment.user_choice_letter,
        evaluation_dimension=assessment.evaluation_dimension,
        detected_suspicion=assessment.detected_suspicion,
        vulnerability_score=assessment.vulnerability_score,
        feedback_notes=assessment.feedback_notes,
        completed_at=assessment.completed_at,
        scenario_title=scenario.title,
        scenario_category=scenario.category,
        user_full_name=current_user.full_name,
        department_name=dept.name if dept else "General"
    )
