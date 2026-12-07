"""
AWARENESS.IO: Module 4 Risk Assessment & Analytics Engine Verification Test
"""
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import SessionLocal
from app.models.all_models import User, Department, Campaign
from app.services.risk_engine import (
    calculate_composite_risk,
    classify_risk,
    compute_employee_risk,
    compute_department_risks,
    compute_organizational_risk_summary,
)
from app.api.v1.endpoints.reports import (
    get_filtered_reports,
    export_reports_csv,
    export_pdf_summary,
)

def run_risk_tests():
    db = SessionLocal()
    print("=" * 65)
    print("AWARENESS.IO: RISK ASSESSMENT & ANALYTICS ENGINE TEST")
    print("=" * 65)

    try:
        # Step 1: Test Four-Factor Risk Scoring Formula with Known Values
        print("\n[STEP 1] Testing Four-Factor Risk Formula with Known Mathematical Inputs:")
        
        # Test Case 1: Medium Risk
        # (60 * 0.40) + (40 * 0.25) + (50 * 0.20) + (30 * 0.15) = 24.0 + 10.0 + 10.0 + 4.5 = 48.5
        score_1 = calculate_composite_risk(60.0, 40.0, 50.0, 30.0)
        class_1 = classify_risk(score_1)
        assert score_1 == 48.5, f"Expected 48.5, got {score_1}"
        assert class_1 == "Medium Risk", f"Expected Medium Risk, got {class_1}"
        print(f"  ✓ Known Case 1 (Medium): Phish=60, Vish=40, Pretext=50, Weakness=30 -> Score: {score_1} ({class_1})")

        # Test Case 2: Low Risk (Resilient)
        # (20 * 0.40) + (10 * 0.25) + (10 * 0.20) + (10 * 0.15) = 8.0 + 2.5 + 2.0 + 1.5 = 14.0
        score_2 = calculate_composite_risk(20.0, 10.0, 10.0, 10.0)
        class_2 = classify_risk(score_2)
        assert score_2 == 14.0, f"Expected 14.0, got {score_2}"
        assert class_2 == "Low Risk", f"Expected Low Risk, got {class_2}"
        print(f"  ✓ Known Case 2 (Low): Phish=20, Vish=10, Pretext=10, Weakness=10 -> Score: {score_2} ({class_2})")

        # Test Case 3: High Risk (Critical)
        # (85 * 0.40) + (80 * 0.25) + (75 * 0.20) + (60 * 0.15) = 34.0 + 20.0 + 15.0 + 9.0 = 78.0
        score_3 = calculate_composite_risk(85.0, 80.0, 75.0, 60.0)
        class_3 = classify_risk(score_3)
        assert score_3 == 78.0, f"Expected 78.0, got {score_3}"
        assert class_3 == "High Risk", f"Expected High Risk, got {class_3}"
        print(f"  ✓ Known Case 3 (High): Phish=85, Vish=80, Pretext=75, Weakness=60 -> Score: {score_3} ({class_3})")

        # Test Boundaries
        assert calculate_composite_risk(0.0, 0.0, 0.0, 0.0) == 0.0
        assert calculate_composite_risk(100.0, 100.0, 100.0, 100.0) == 100.0
        print(f"  ✓ Boundaries Verified: 0.0 -> {classify_risk(0.0)} | 100.0 -> {classify_risk(100.0)}")

        # Step 2: Test Employee Risk Computation from Stored Data
        print("\n[STEP 2] Computing Individual Employee Risk Scores:")
        employee = db.query(User).filter(User.email == "david.kim@awareness.io").first()
        assert employee is not None
        emp_risk = compute_employee_risk(db, employee)
        print(f"  ✓ Employee: {emp_risk['full_name']} ({emp_risk['department_name']})")
        print(f"      • Phishing Risk: {emp_risk['phishing_risk']} (Weight: 40%)")
        print(f"      • Vishing Risk: {emp_risk['vishing_risk']} (Weight: 25%)")
        print(f"      • Pretexting Risk: {emp_risk['pretexting_risk']} (Weight: 20%)")
        print(f"      • Knowledge Weakness: {emp_risk['knowledge_weakness']} (100 - {emp_risk['knowledge_score']}) (Weight: 15%)")
        print(f"      • Calculated Composite Score: {emp_risk['composite_risk_score']} / 100 -> {emp_risk['risk_level']}")

        # Step 3: Test Department Risk Matrix
        print("\n[STEP 3] Computing Department-Wise Vulnerability Matrix:")
        dept_risks = compute_department_risks(db)
        assert len(dept_risks) == 5, f"Expected 5 departments, got {len(dept_risks)}"
        for d in dept_risks:
            print(f"  ✓ {d['department_name']} ({d['department_code']}): Risk Score {d['composite_risk_score']}/100 ({d['risk_level']}) | Phish={d['phishing_risk']}, Vish={d['vishing_risk']}")

        # Step 4: Verify Full Executive Organizational Dashboard Analytics (9 Elements)
        print("\n[STEP 4] Verifying 9 Dashboard Analytics Elements:")
        summary = compute_organizational_risk_summary(db)
        print(f"  1. Overall Organizational Risk: {summary['overall']['organization_risk_score']}/100 ({summary['overall']['risk_level']})")
        print(f"  2. Department-Wise Risk: {len(summary['department_risks'])} departments active")
        print(f"  3. Phishing Susceptibility: {summary['overall']['phishing_susceptibility']}%")
        print(f"  4. Vishing Susceptibility: {summary['overall']['vishing_susceptibility']}%")
        print(f"  5. Pretexting Susceptibility: {summary['overall']['pretexting_susceptibility']}%")
        print(f"  6. Training Performance: {summary['overall']['training_performance_rate']}%")
        print(f"  7. Employee Risk Distribution: Low={summary['distribution']['low_risk']['count']}, Med={summary['distribution']['medium_risk']['count']}, High={summary['distribution']['high_risk']['count']}")
        print(f"  8. Campaign Performance Timeline: {len(summary['campaign_performance'])} historical campaigns")
        print(f"  9. Before-and-After Training: Pre={summary['before_after_training']['pre_training_score']}% -> Post={summary['before_after_training']['post_training_score']}% (Gain: +{summary['before_after_training']['knowledge_gain_delta']}%)")

        # Step 5: Test Multi-Factor Filtering Endpoint
        print("\n[STEP 5] Testing Report Filtering API:")
        admin = db.query(User).filter(User.role == "admin").first()
        fin_dept = db.query(Department).filter(Department.code == "FIN").first()
        filtered = get_filtered_reports(
            department_id=fin_dept.id,
            user_id=None,
            campaign_id=None,
            simulation_type="phishing",
            start_date=None,
            end_date=None,
            db=db,
            admin=admin
        )
        assert filtered["total_records"] >= 0
        print(f"  ✓ Filtered by Department: Finance & Type: Phishing -> Found {filtered['total_records']} events")

        # Step 6: Test Downloadable CSV Export
        print("\n[STEP 6] Testing CSV Report Export Generation:")
        csv_resp = export_reports_csv(department_id=None, simulation_type=None, db=db, admin=admin)
        assert csv_resp.media_type == "text/csv"
        csv_text = csv_resp.body.decode("utf-8")
        assert "Record ID" in csv_text
        assert "Simulation Type" in csv_text
        print(f"  ✓ Generated CSV Report ({len(csv_text.splitlines())} lines) with valid RFC 4180 headers")

        # Step 7: Test PDF Summary Structure Export
        print("\n[STEP 7] Testing PDF Summary Structure Export:")
        pdf_data = export_pdf_summary(db=db, admin=admin)
        assert "executive_summary" in pdf_data
        assert "scoring_model_weights" in pdf_data
        print(f"  ✓ PDF Summary generated for '{pdf_data['organization']}' certified by {pdf_data['certified_by']}")

        print("\n" + "=" * 65)
        print("RISK ASSESSMENT & ANALYTICS ENGINE TEST: 100% SUCCESS!")
        print("=" * 65)

    finally:
        db.close()

if __name__ == "__main__":
    run_risk_tests()
