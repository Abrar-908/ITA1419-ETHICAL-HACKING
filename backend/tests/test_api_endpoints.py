import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import SessionLocal
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.all_models import (
    User,
    Department,
    EmailTemplate,
    Campaign,
    SimulationEvent,
    VishingScenario,
    PretextingAssessment,
    TrainingModule,
    QuizQuestion,
    QuizResult,
    RiskAssessment,
    AuditLog
)
from app.api.v1.endpoints.health import health_check, system_status
from app.api.v1.endpoints.analytics import get_overview_kpis, get_department_matrix
from app.api.v1.endpoints.reports import get_executive_report

def run_tests():
    db = SessionLocal()
    print("=" * 60)
    print("AWARENESS.IO: BACKEND & DATABASE VERIFICATION TEST SUITE")
    print("=" * 60)

    try:
        # 1. Verify 12 Database Tables
        print("\n[VERIFICATION 1] Checking 12 Relational Tables in awareness.db:")
        table_counts = {
            "1. Users": db.query(User).count(),
            "2. Departments": db.query(Department).count(),
            "3. Campaigns": db.query(Campaign).count(),
            "4. Email Templates": db.query(EmailTemplate).count(),
            "5. Simulation Events": db.query(SimulationEvent).count(),
            "6. Vishing Scenarios": db.query(VishingScenario).count(),
            "7. Pretexting Assessments": db.query(PretextingAssessment).count(),
            "8. Training Modules": db.query(TrainingModule).count(),
            "9. Quiz Questions": db.query(QuizQuestion).count(),
            "10. Quiz Results": db.query(QuizResult).count(),
            "11. Risk Assessments": db.query(RiskAssessment).count(),
            "12. Audit Logs": db.query(AuditLog).count(),
        }

        for name, count in table_counts.items():
            print(f"  ✓ {name}: {count} records found")
            assert count > 0, f"Table {name} has no data!"

        # 2. Verify Authentication, Bcrypt Password Verification & JWT
        print("\n[VERIFICATION 2] Testing Password Hashing & JWT RBAC:")
        admin = db.query(User).filter(User.email == "admin@awareness.io").first()
        assert admin is not None
        assert verify_password("AdminPass2026!", admin.hashed_password) is True
        print("  ✓ Admin password verification with bcrypt: SUCCESS")

        employee = db.query(User).filter(User.email == "alex.rivera@awareness.io").first()
        assert employee is not None
        assert verify_password("DemoPass2026!", employee.hashed_password) is True
        print("  ✓ Employee password verification with bcrypt: SUCCESS")

        admin_token = create_access_token(admin.email, admin.role)
        assert len(admin_token) > 20
        print(f"  ✓ Signed JWT Token generation: {admin_token[:25]}... (Role: {admin.role})")

        # 3. Verify Health & System Status Endpoints
        print("\n[VERIFICATION 3] Testing Core System Endpoints:")
        health = health_check(db)
        print("  ✓ Health Check:", health)
        assert health["database"] == "healthy"

        status = system_status()
        print("  ✓ System Status:", status["platform"], "| Modules:", list(status["modules"].keys()))

        # 4. Verify Analytics KPIs & Department Matrix
        print("\n[VERIFICATION 4] Testing Risk Analytics & Department Aggregation:")
        kpis = get_overview_kpis(db=db, current_user=admin)
        print(f"  ✓ Overview KPIs: Employees: {kpis['total_employees']} | Click Rate: {kpis['phishing_click_rate']}% | Report Rate: {kpis['suspicious_report_rate']}% | Completion: {kpis['training_completion_rate']}%")

        matrix = get_department_matrix(db=db, current_user=admin)
        print(f"  ✓ Department Risk Matrix: {len(matrix)} departments evaluated:")
        for m in matrix:
            print(f"      - {m['department']} ({m['code']}): Risk Score {m['riskScore']} | Click: {m['clickRate']}% | Report: {m['reportRate']}%")

        # 5. Verify Executive Report Generation
        print("\n[VERIFICATION 5] Testing Executive Summary Report Generation:")
        report = get_executive_report(db=db, admin=admin)
        print(f"  ✓ Executive Report Title: {report['title']}")
        print(f"  ✓ Organization Risk Score: {report['metrics']['organization_risk_score']}")
        print(f"  ✓ Executive Findings: {len(report['executive_findings'])} insights generated")

        # 6. Test User CRUD Operation
        print("\n[VERIFICATION 6] Testing Live Database CRUD Mutation:")
        depts_first_id = db.query(Department).first().id
        test_user = User(
            email="temp.test@awareness.io",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Temporary Subject",
            role="employee",
            department_id=depts_first_id,
            job_title="Security Tester"
        )
        db.add(test_user)
        db.commit()
        db.refresh(test_user)
        created_id = test_user.id
        print(f"  ✓ Created user ID {created_id} ({test_user.email})")

        # Read & Update
        fetched = db.query(User).filter(User.id == created_id).first()
        fetched.job_title = "Senior Security Tester"
        db.commit()
        print(f"  ✓ Updated user ID {created_id} job title to '{fetched.job_title}'")

        # Delete
        db.delete(fetched)
        db.commit()
        assert db.query(User).filter(User.id == created_id).first() is None
        print(f"  ✓ Deleted user ID {created_id} cleanly")

        print("\n" + "=" * 60)
        print("ALL 6 VERIFICATION PHASES PASSED WITH 100% SUCCESS!")
        print("=" * 60)

    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
