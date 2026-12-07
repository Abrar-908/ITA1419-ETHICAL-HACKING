import json
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import (
    TrainingModule,
    QuizQuestion,
    QuizResult,
    User,
    Department,
    AuditLog,
)
from app.schemas.all_schemas import (
    TrainingModuleOut,
    TrainingModuleCreate,
    QuizQuestionOut,
    QuizQuestionCreate,
    QuizResultOut,
    QuizResultCreate,
    TrainingProgressOut,
    ComparisonAnalyticsOut,
    DepartmentComparisonItem,
    EmployeeProgressionItem,
)
from app.api.deps import require_admin, get_current_active_user, log_audit

router = APIRouter()


@router.get("/modules", response_model=List[TrainingModuleOut], summary="List Training Modules")
def list_modules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return db.query(TrainingModule).order_by(TrainingModule.order_index).all()


@router.post("/modules", response_model=TrainingModuleOut, status_code=status.HTTP_201_CREATED, summary="Create Training Module")
def create_module(
    module_in: TrainingModuleCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    module = TrainingModule(**module_in.dict())
    db.add(module)
    db.commit()
    db.refresh(module)
    return module


@router.post("/modules/{module_id}/complete", summary="Mark Module as Completed")
def complete_module(
    module_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    module = db.query(TrainingModule).filter(TrainingModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Training module not found")

    # Record completion in AuditLog so it persists reliably
    log_audit(
        db=db,
        user_id=current_user.id,
        action="TRAINING_MODULE_COMPLETED",
        entity_type="TrainingModule",
        entity_id=module.id,
        details=f"User completed module: {module.title} ({module.topic})"
    )

    return {
        "status": "success",
        "message": f"Module '{module.title}' marked as completed",
        "module_id": module_id,
        "completed": True
    }


@router.get("/questions", response_model=List[QuizQuestionOut], summary="List 5-Question Assessment Questions")
def list_questions(
    module_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(QuizQuestion)
    if module_id:
        query = query.filter(QuizQuestion.module_id == module_id)
    return query.all()


@router.post("/quiz/submit", response_model=QuizResultOut, status_code=status.HTTP_201_CREATED, summary="Submit Assessment Quiz Answers")
def submit_quiz(
    quiz_in: QuizResultCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    percentage = (quiz_in.score / quiz_in.total_questions) * 100.0 if quiz_in.total_questions > 0 else 0.0
    passed = percentage >= 70.0

    result = QuizResult(
        user_id=current_user.id,
        assessment_type=quiz_in.assessment_type or "post_training",
        score=quiz_in.score,
        total_questions=quiz_in.total_questions,
        percentage=percentage,
        passed=passed,
        answers_json=quiz_in.answers_json
    )
    db.add(result)
    db.commit()
    db.refresh(result)

    # If post-training passed, set user.training_completed = True
    if passed and quiz_in.assessment_type == "post_training":
        current_user.training_completed = True
        db.commit()

    log_audit(
        db=db,
        user_id=current_user.id,
        action="QUIZ_SUBMITTED",
        entity_type="QuizResult",
        entity_id=result.id,
        details=f"User {current_user.email} scored {quiz_in.score}/{quiz_in.total_questions} ({percentage:.1f}%) in {quiz_in.assessment_type}"
    )

    dept = current_user.department
    return QuizResultOut(
        id=result.id,
        user_id=result.user_id,
        assessment_type=result.assessment_type,
        score=result.score,
        total_questions=result.total_questions,
        percentage=result.percentage,
        passed=result.passed,
        answers_json=result.answers_json,
        completed_at=result.completed_at,
        user_full_name=current_user.full_name,
        department_name=dept.name if dept else "General"
    )


@router.get("/quiz/history", response_model=List[QuizResultOut], summary="Get Assessment History")
def get_quiz_history(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(QuizResult).order_by(QuizResult.completed_at.desc())
    if current_user.role != "admin":
        query = query.filter(QuizResult.user_id == current_user.id)

    results = query.limit(limit).all()
    output = []
    for r in results:
        user = r.user
        dept = user.department if user else None
        output.append(QuizResultOut(
            id=r.id,
            user_id=r.user_id,
            assessment_type=r.assessment_type,
            score=r.score,
            total_questions=r.total_questions,
            percentage=r.percentage,
            passed=r.passed,
            answers_json=r.answers_json,
            completed_at=r.completed_at,
            user_full_name=user.full_name if user else "Employee",
            department_name=dept.name if dept else "General"
        ))
    return output


@router.get("/progress", response_model=TrainingProgressOut, summary="Get Employee Learning Progress")
def get_learning_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Section 5: Employee Learning Progress
    Displays:
    - Completed training modules
    - Quiz scores
    - Training progress
    - Areas requiring improvement
    - Recommended learning materials
    """
    modules = db.query(TrainingModule).all()
    total_modules = len(modules) or 4

    # Extract completed module IDs from user's audit log completions
    completed_logs = db.query(AuditLog).filter(
        AuditLog.user_id == current_user.id,
        AuditLog.action == "TRAINING_MODULE_COMPLETED"
    ).all()
    completed_ids = list(set([log.entity_id for log in completed_logs if log.entity_id]))

    completed_count = min(len(completed_ids), total_modules)
    progress_pct = round((completed_count / total_modules) * 100, 1) if total_modules > 0 else 0.0

    # User's quiz results
    quizzes = db.query(QuizResult).filter(
        QuizResult.user_id == current_user.id
    ).order_by(QuizResult.completed_at.desc()).all()

    latest_score = quizzes[0].percentage if quizzes else None

    # Determine areas requiring improvement based on missed questions
    weak_areas = []
    if quizzes:
        latest = quizzes[0]
        if latest.percentage < 100:
            if latest.score <= 2:
                weak_areas = ["Suspicious URL Detection", "Vishing Warning Signs", "Phishing Identification"]
            elif latest.score <= 4:
                weak_areas = ["Fake Login Domain Recognition", "MFA Security Practices"]
        else:
            weak_areas = ["Continuous Refreshment: Advanced Pretexting"]
    else:
        weak_areas = ["Phishing Email Indicators", "Deceptive Domain Structures"]

    recommended = [
        {
            "title": "Interactive Fake Login Page Sandbox",
            "topic": "Domain Typo-Squatting & Subdomain Analysis",
            "reason": "Reinforces practical visual recognition of deceptive authentication gateways.",
            "estimated_minutes": 8,
            "action": "open_demo"
        },
        {
            "title": "Email Security Protocol Guide (SPF/DKIM/DMARC)",
            "topic": "Technical Authentication Mechanisms",
            "reason": "Explains cryptographic verification and SPF alignment policies.",
            "estimated_minutes": 12,
            "action": "open_guide"
        },
        {
            "title": "Voice Pretexting & MFA Push Fatigue Defense",
            "topic": "Social Engineering Countermeasures",
            "reason": "Teaches out-of-band verification procedures during high-pressure phone requests.",
            "estimated_minutes": 10,
            "action": "open_vishing"
        }
    ]

    return TrainingProgressOut(
        total_modules=total_modules,
        completed_modules_count=completed_count,
        progress_percentage=progress_pct,
        completed_module_ids=completed_ids,
        latest_quiz_score=latest_score,
        total_quizzes_taken=len(quizzes),
        areas_for_improvement=weak_areas,
        recommended_materials=recommended
    )


@router.get("/comparison", response_model=ComparisonAnalyticsOut, summary="Pre vs Post Training Improvement Comparison")
def get_training_comparison(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Section 6: Improvement Comparison
    Allows administrator to compare pre-training and post-training assessment performance.
    """
    pre_results = db.query(QuizResult).filter(QuizResult.assessment_type == "pre_training").all()
    post_results = db.query(QuizResult).filter(QuizResult.assessment_type == "post_training").all()

    pre_avg = round(sum(r.percentage for r in pre_results) / len(pre_results), 1) if pre_results else 0.0
    post_avg = round(sum(r.percentage for r in post_results) / len(post_results), 1) if post_results else 0.0
    delta = round(post_avg - pre_avg, 1)

    pre_passed = sum(1 for r in pre_results if r.passed)
    pre_pass_rate = round((pre_passed / len(pre_results)) * 100, 1) if pre_results else 0.0

    post_passed = sum(1 for r in post_results if r.passed)
    post_pass_rate = round((post_passed / len(post_results)) * 100, 1) if post_results else 0.0

    # Department-wise comparison
    departments = db.query(Department).all()
    dept_comparison = []

    for dept in departments:
        dept_user_ids = [u.id for u in dept.users]
        d_pre = [r for r in pre_results if r.user_id in dept_user_ids]
        d_post = [r for r in post_results if r.user_id in dept_user_ids]

        d_pre_avg = round(sum(r.percentage for r in d_pre) / len(d_pre), 1) if d_pre else 0.0
        d_post_avg = round(sum(r.percentage for r in d_post) / len(d_post), 1) if d_post else 0.0
        d_imp = round(d_post_avg - d_pre_avg, 1)

        dept_comparison.append(DepartmentComparisonItem(
            department_name=dept.name,
            department_code=dept.code,
            pre_avg_score=d_pre_avg,
            post_avg_score=d_post_avg,
            improvement_pct=d_imp,
            participants=len(dept_user_ids)
        ))

    # Employee progression
    employees = db.query(User).filter(User.role == "employee").all()
    progression = []
    for emp in employees:
        user_pre = [r for r in pre_results if r.user_id == emp.id]
        user_post = [r for r in post_results if r.user_id == emp.id]

        p_score = user_pre[-1].percentage if user_pre else None
        po_score = user_post[-1].percentage if user_post else None
        imp = round(po_score - p_score, 1) if (po_score is not None and p_score is not None) else None
        dept_name = emp.department.name if emp.department else "General"
        emp_completed_logs = db.query(AuditLog).filter(
            AuditLog.user_id == emp.id,
            AuditLog.action == "TRAINING_MODULE_COMPLETED"
        ).all()
        emp_completed_count = len(set(l.entity_id for l in emp_completed_logs if l.entity_id))

        progression.append(EmployeeProgressionItem(
            user_id=emp.id,
            full_name=emp.full_name,
            department=dept_name,
            pre_score=p_score,
            post_score=po_score,
            improvement_delta=imp,
            modules_completed=emp_completed_count,
            status="Certified" if (po_score is not None and po_score >= 70) else "In Progress"
        ))

    return ComparisonAnalyticsOut(
        pre_training_avg=pre_avg,
        post_training_avg=post_avg,
        improvement_delta=delta,
        pre_pass_rate=pre_pass_rate,
        post_pass_rate=post_pass_rate,
        total_pre_assessments=len(pre_results),
        total_post_assessments=len(post_results),
        department_comparison=dept_comparison,
        employee_progression=progression
    )
