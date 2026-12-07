"""
AWARENESS.IO: Module 2 Vishing & Pretexting Engine Verification Test
"""
import sys
import json
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import SessionLocal
from app.models.all_models import VishingScenario, PretextingAssessment, User, Department
from app.api.v1.endpoints.scenarios import (
    list_scenarios,
    get_scenario,
    submit_scenario_attempt,
    get_vulnerability_calculator_metrics,
    list_scenario_history,
)
from app.schemas.all_schemas import PretextingAssessmentCreate

def run_vishing_tests():
    db = SessionLocal()
    print("=" * 65)
    print("AWARENESS.IO: MODULE 2 VISHING & PRETEXTING SCENARIOS TEST")
    print("=" * 65)

    try:
        # Step 1: Verify current user
        admin = db.query(User).filter(User.role == "admin").first()
        employee = db.query(User).filter(User.email == "alex.rivera@awareness.io").first()
        assert admin is not None, "Admin user must exist"
        assert employee is not None, "Demo employee must exist"
        print(f"\n[STEP 1] Testing with User: {employee.full_name} ({employee.email})")

        # Step 2: List all 6 Scenarios
        scenarios = list_scenarios(db=db, current_user=employee)
        print(f"\n[STEP 2] Verifying 6 Vishing Scenarios:")
        assert len(scenarios) >= 6, f"Expected at least 6 scenarios, got {len(scenarios)}"

        expected_categories = [
            "IT Support MFA Verification",
            "Bank Account Verification",
            "HR Password Reset",
            "Technical Support Impersonation",
            "Urgent Manager Request",
            "Employee Information Request"
        ]

        found_categories = [s.category for s in scenarios]
        for cat in expected_categories:
            assert cat in found_categories, f"Missing category: {cat}"
            scenario = next(s for s in scenarios if s.category == cat)
            print(f"  ✓ [{scenario.id}] {scenario.title}")
            print(f"      Category: {scenario.category} | Caller: {scenario.caller_identity}")
            assert scenario.audio_text, "Audio text must not be empty"
            assert scenario.decision_tree_json, "Decision tree must have response choices"

            choices = json.loads(scenario.decision_tree_json)
            assert len(choices) == 4, f"Scenario {scenario.id} must have 4 response choices"
            choice_ids = [c["id"] for c in choices]
            assert set(choice_ids) == {"A", "B", "C", "D"}, f"Choices must be A, B, C, D"

        # Step 3: Test Scenario Attempt - Correct Security Response (Choice C)
        test_scenario = scenarios[0]
        print(f"\n[STEP 3] Submitting Correct Decision (Choice C - Defend):")
        attempt_c = submit_scenario_attempt(
            scenario_id=test_scenario.id,
            attempt_in=PretextingAssessmentCreate(
                scenario_id=test_scenario.id,
                selected_choice="C",
                user_choice_letter="C"
            ),
            db=db,
            current_user=employee
        )
        assert attempt_c.detected_suspicion is True, "Choice C should detect suspicion"
        assert attempt_c.vulnerability_score == 10.0, f"Expected 10.0 risk score, got {attempt_c.vulnerability_score}"
        print(f"  ✓ Attempt Registered: ID {attempt_c.id}")
        print(f"  ✓ Detected Suspicion: {attempt_c.detected_suspicion} | Risk Score: {attempt_c.vulnerability_score}")
        print(f"  ✓ Feedback: {attempt_c.feedback_notes[:80]}...")

        # Step 4: Test Scenario Attempt - Unsafe Response (Choice A)
        print(f"\n[STEP 4] Submitting Vulnerable Decision (Choice A - Yield):")
        attempt_a = submit_scenario_attempt(
            scenario_id=test_scenario.id,
            attempt_in=PretextingAssessmentCreate(
                scenario_id=test_scenario.id,
                selected_choice="A",
                user_choice_letter="A"
            ),
            db=db,
            current_user=employee
        )
        assert attempt_a.detected_suspicion is False, "Choice A must be marked as not detected"
        assert attempt_a.vulnerability_score >= 90.0, f"Expected >= 90.0 risk score, got {attempt_a.vulnerability_score}"
        print(f"  ✓ Attempt Registered: ID {attempt_a.id}")
        print(f"  ✓ Detected Suspicion: {attempt_a.detected_suspicion} | Risk Score: {attempt_a.vulnerability_score}")
        print(f"  ✓ Feedback: {attempt_a.feedback_notes[:80]}...")

        # Step 5: Department Vulnerability Calculator Metrics
        print(f"\n[STEP 5] Testing Department Vulnerability Calculator Metrics:")
        metrics = get_vulnerability_calculator_metrics(db=db, current_user=admin)
        print(f"  ✓ Total Attempts: {metrics['total_attempts']}")
        print(f"  ✓ Completion Rate: {metrics['completion_rate']}%")
        print(f"  ✓ Correct Response Rate: {metrics['correct_response_rate']}%")
        print(f"  ✓ Unsafe Response Rate: {metrics['unsafe_response_rate']}%")
        print(f"  ✓ Average Vulnerability Score: {metrics['average_vulnerability_score']} / 100")

        assert len(metrics["evaluation_dimensions"]) == 5, "Expected 5 evaluation dimensions"
        print("  ✓ Evaluated 5 Key Dimensions:")
        for dim in metrics["evaluation_dimensions"]:
            print(f"      • {dim['dimension']}: {dim['vulnerability_score']}/100 ({dim['risk_level']})")

        print("  ✓ Department-Wise Scores:")
        for dept in metrics["department_scores"]:
            print(f"      • {dept['department_name']} ({dept['department_code']}): Vulnerability {dept['vulnerability_score']}/100 | Risk: {dept['risk_level']}")

        # Step 6: Test Scenario History
        print(f"\n[STEP 6] Testing Scenario History Log:")
        history = list_scenario_history(limit=10, db=db, current_user=admin)
        assert len(history) >= 2, "Expected history entries"
        print(f"  ✓ Retrieved {len(history)} recent scenario assessment attempts")
        latest = history[0]
        print(f"  ✓ Most recent: User '{latest.user_full_name}' - Scenario '{latest.scenario_title}' - Choice '{latest.user_choice_letter}' - Score {latest.vulnerability_score}")

        # Clean up test attempts
        db.delete(db.query(PretextingAssessment).filter(PretextingAssessment.id == attempt_c.id).first())
        db.delete(db.query(PretextingAssessment).filter(PretextingAssessment.id == attempt_a.id).first())
        db.commit()
        print(f"\n[STEP 7] Cleaned up temporary test attempts successfully.")

        print("\n" + "=" * 65)
        print("MODULE 2 VISHING & PRETEXTING ENGINE TEST: 100% SUCCESS!")
        print("=" * 65)

    finally:
        db.close()

if __name__ == "__main__":
    run_vishing_tests()
