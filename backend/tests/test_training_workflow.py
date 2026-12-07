"""
AWARENESS.IO: Module 3 Awareness Training & Assessment Workflow Test
"""
import sys
import json
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import SessionLocal
from app.models.all_models import TrainingModule, QuizQuestion, QuizResult, User
from app.api.v1.endpoints.training import (
    list_modules,
    list_questions,
    submit_quiz,
    get_quiz_history,
    get_learning_progress,
    get_training_comparison,
    complete_module
)
from app.schemas.all_schemas import QuizResultCreate

def run_training_tests():
    db = SessionLocal()
    print("=" * 65)
    print("AWARENESS.IO: MODULE 3 AWARENESS TRAINING WORKFLOW TEST")
    print("=" * 65)

    try:
        admin = db.query(User).filter(User.role == "admin").first()
        employee = db.query(User).filter(User.email == "alex.rivera@awareness.io").first()
        assert admin is not None, "Admin user must exist"
        assert employee is not None, "Employee user must exist"
        print(f"\n[STEP 1] Testing with User: {employee.full_name} ({employee.email})")

        # Step 2: List Training Modules
        print(f"\n[STEP 2] Verifying 4 Educational Training Modules:")
        modules = list_modules(db=db, current_user=employee)
        assert len(modules) >= 4, f"Expected 4 training modules, got {len(modules)}"
        for m in modules:
            print(f"  ✓ [{m.id}] {m.title} ({m.topic}) - Est: {m.estimated_minutes} min")
            assert len(m.content_markdown) > 50, "Markdown content must be populated"

        # Step 3: List 5-Question Assessment Questions
        print(f"\n[STEP 3] Verifying 5 Precise Security Knowledge Assessment Questions:")
        questions = list_questions(module_id=None, db=db, current_user=employee)
        assert len(questions) == 5, f"Expected 5 questions, got {len(questions)}"

        expected_topics = [
            "Phishing",
            "URL",
            "Vishing",
            "MFA",
            "Password"
        ]
        q_texts = " ".join([q.question_text for q in questions])
        for topic in expected_topics:
            assert topic.lower() in q_texts.lower(), f"Assessment questions must cover topic: {topic}"

        for idx, q in enumerate(questions):
            options = json.loads(q.options_json)
            assert len(options) == 4, f"Question {q.id} must have 4 options"
            print(f"  ✓ Q{idx+1}: {q.question_text[:70]}...")
            print(f"      Options: {len(options)} | Correct Index: {q.correct_index}")
            print(f"      Explanation: {q.explanation[:60]}...")

        # Step 4: Test Module Completion Trigger
        print(f"\n[STEP 4] Completing Training Module 1:")
        complete_res = complete_module(module_id=modules[0].id, db=db, current_user=employee)
        assert complete_res["completed"] is True
        print(f"  ✓ Response: {complete_res['message']}")

        # Step 5: Test Submitting Quiz Answers
        print(f"\n[STEP 5] Submitting 5-Question Quiz Answers (Score: 5/5 = 100%):")
        quiz_submit_res = submit_quiz(
            quiz_in=QuizResultCreate(
                assessment_type="post_training",
                score=5,
                total_questions=5,
                answers_json=json.dumps({"0": 0, "1": 2, "2": 1, "3": 1, "4": 1})
            ),
            db=db,
            current_user=employee
        )
        assert quiz_submit_res.score == 5
        assert quiz_submit_res.percentage == 100.0
        assert quiz_submit_res.passed is True
        print(f"  ✓ Quiz ID {quiz_submit_res.id} Recorded: {quiz_submit_res.score}/{quiz_submit_res.total_questions} ({quiz_submit_res.percentage}%) - Passed: {quiz_submit_res.passed}")

        # Step 6: Test Employee Learning Progress API
        print(f"\n[STEP 6] Testing Employee Learning Progress API:")
        progress = get_learning_progress(db=db, current_user=employee)
        print(f"  ✓ Total Modules: {progress.total_modules} | Completed: {progress.completed_modules_count}")
        print(f"  ✓ Progress Percentage: {progress.progress_percentage}%")
        print(f"  ✓ Latest Quiz Score: {progress.latest_quiz_score}%")
        print(f"  ✓ Areas for Improvement: {progress.areas_for_improvement}")
        print(f"  ✓ Recommended Materials: {len(progress.recommended_materials)} suggestions")

        # Step 7: Test Pre vs Post Training Improvement Comparison API
        print(f"\n[STEP 7] Testing Pre vs Post Training Improvement Comparison API:")
        comparison = get_training_comparison(db=db, current_user=admin)
        print(f"  ✓ Pre-Training Benchmark Average: {comparison.pre_training_avg}% (Pass Rate: {comparison.pre_pass_rate}%)")
        print(f"  ✓ Post-Training Achievement Average: {comparison.post_training_avg}% (Pass Rate: {comparison.post_pass_rate}%)")
        print(f"  ✓ Knowledge Gain Delta: +{comparison.improvement_delta}%")
        print(f"  ✓ Department Comparisons ({len(comparison.department_comparison)} departments):")
        for dept in comparison.department_comparison:
            print(f"      • {dept.department_name} ({dept.department_code}): Pre {dept.pre_avg_score}% -> Post {dept.post_avg_score}% (+{dept.improvement_pct}%)")

        print(f"  ✓ Employee Progression Tracker ({len(comparison.employee_progression)} employees tracked)")

        # Cleanup test quiz
        db.delete(db.query(QuizResult).filter(QuizResult.id == quiz_submit_res.id).first())
        db.commit()
        print(f"\n[STEP 8] Cleaned up temporary test quiz result successfully.")

        print("\n" + "=" * 65)
        print("MODULE 3 AWARENESS TRAINING WORKFLOW TEST: 100% SUCCESS!")
        print("=" * 65)

    finally:
        db.close()

if __name__ == "__main__":
    run_training_tests()
