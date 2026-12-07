import sys
from pathlib import Path
from datetime import datetime

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import SessionLocal
from app.models.all_models import Campaign, EmailTemplate, SimulationEvent, Department, User
from app.api.v1.endpoints.campaigns import (
    create_campaign,
    launch_campaign,
    pause_campaign,
    complete_campaign,
    record_simulation_event,
    get_campaign_detail,
)
from app.schemas.all_schemas import CampaignCreate, SimulationEventCreate

def test_full_phishing_workflow():
    db = SessionLocal()
    print("=" * 65)
    print("AWARENESS.IO: MODULE 1 PHISHING SIMULATION WORKFLOW TEST")
    print("=" * 65)

    try:
        # Step 1: Verify 5 Predefined Templates
        print("\n[STEP 1] Verifying 5 Educational Email Templates:")
        templates = db.query(EmailTemplate).all()
        assert len(templates) >= 5, f"Expected at least 5 templates, found {len(templates)}"
        
        expected_lures = [
            "Fake Password-Expiry Notification",
            "Delivery Notification Alert",
            "HR Document & Compensation Notification",
            "IT Account Verification Notification",
            "Urgent Security Update Notification"
        ]
        
        found_titles = [t.title for t in templates]
        for lure in expected_lures:
            assert lure in found_titles, f"Missing template: {lure}"
            print(f"  ✓ Template verified: '{lure}'")

        # Step 2: Create Campaign
        print("\n[STEP 2] Creating Phishing Simulation Campaign:")
        admin = db.query(User).filter(User.role == "admin").first()
        assert admin is not None
        fin_dept = db.query(Department).filter(Department.code == "FIN").first()
        assert fin_dept is not None
        target_template = db.query(EmailTemplate).filter(EmailTemplate.title == "Fake Password-Expiry Notification").first()
        assert target_template is not None

        camp_in = CampaignCreate(
            name=f"Workflow Test Simulation {int(datetime.utcnow().timestamp())}",
            description="Testing automated delivery, clicks, and reporting pipeline.",
            template_id=target_template.id,
            target_department_id=fin_dept.id,
            status="scheduled"
        )
        created_campaign = create_campaign(campaign_in=camp_in, db=db, admin=admin)
        camp_id = created_campaign.id
        print(f"  ✓ Campaign created: '{created_campaign.name}' (ID: {camp_id})")
        print(f"  ✓ Target Department: {created_campaign.target_department_name} | Targets: {created_campaign.total_targets}")
        assert created_campaign.status == "scheduled"

        # Step 3: Launch Simulation
        print("\n[STEP 3] Launching Authorized Internal Simulation:")
        launch_res = launch_campaign(campaign_id=camp_id, db=db, admin=admin)
        print("  ✓ Launch response:", launch_res["message"])
        
        camp_db = db.query(Campaign).filter(Campaign.id == camp_id).first()
        assert camp_db.status == "active"
        assert camp_db.delivered_count > 0
        print(f"  ✓ Simulated email delivery dispatched: {camp_db.delivered_count} recipients")

        # Step 4: Record Telemetry (Opened, Clicked, Reported)
        print("\n[STEP 4] Simulating Employee Telemetry Interactions:")
        # Event A: Email Opened
        ev_open = record_simulation_event(
            campaign_id=camp_id,
            event_in=SimulationEventCreate(
                campaign_id=camp_id,
                target_email="david.kim@awareness.io",
                event_type="opened",
                details="Target opened simulated M365 email"
            ),
            db=db,
            current_user=admin
        )
        print("  ✓ Event recorded: OPENED for", ev_open.target_email)

        # Event B: Link Clicked (Triggers educational landing page)
        ev_click = record_simulation_event(
            campaign_id=camp_id,
            event_in=SimulationEventCreate(
                campaign_id=camp_id,
                target_email="david.kim@awareness.io",
                event_type="clicked",
                details="Target clicked simulated lure link (redirected to Safe Landing Page)"
            ),
            db=db,
            current_user=admin
        )
        print("  ✓ Event recorded: CLICKED for", ev_click.target_email)

        # Event C: Suspicious Email Reported
        ev_report = record_simulation_event(
            campaign_id=camp_id,
            event_in=SimulationEventCreate(
                campaign_id=camp_id,
                target_email="rachel.a@awareness.io",
                event_type="reported",
                details="Target utilized 'Report Phishing' add-in"
            ),
            db=db,
            current_user=admin
        )
        print("  ✓ Event recorded: REPORTED for", ev_report.target_email)

        # Step 5: Verify Exact Analytics Calculations
        print("\n[STEP 5] Verifying Campaign Analytics Formulas:")
        detail = get_campaign_detail(campaign_id=camp_id, db=db, current_user=admin)
        analytics = detail["analytics"]
        
        delivered = detail["delivered_count"]
        clicked = detail["clicked_count"]
        reported = detail["reported_count"]
        
        expected_click_rate = round((clicked / delivered * 100), 1)
        expected_report_rate = round((reported / delivered * 100), 1)
        expected_interaction_rate = round(((clicked + reported) / delivered * 100), 1)

        print(f"  ✓ Delivered: {delivered} | Clicked: {clicked} | Reported: {reported}")
        print(f"  ✓ Click Rate: {analytics['click_rate']}% (Expected: {expected_click_rate}%)")
        print(f"  ✓ Report Rate: {analytics['report_rate']}% (Expected: {expected_report_rate}%)")
        print(f"  ✓ Interaction Rate: {analytics['interaction_rate']}% (Expected: {expected_interaction_rate}%)")
        print(f"  ✓ Resilience Delta: {analytics['resilience_delta']}")

        assert analytics["click_rate"] == expected_click_rate
        assert analytics["report_rate"] == expected_report_rate

        # Step 6: Pause and Complete Campaign Lifecycle
        print("\n[STEP 6] Testing Campaign Lifecycle Transitions:")
        pause_res = pause_campaign(campaign_id=camp_id, db=db, admin=admin)
        print("  ✓ Pause response:", pause_res["message"])
        assert db.query(Campaign).filter(Campaign.id == camp_id).first().status == "paused"

        complete_res = complete_campaign(campaign_id=camp_id, db=db, admin=admin)
        print("  ✓ Complete response:", complete_res["message"])
        camp_final = db.query(Campaign).filter(Campaign.id == camp_id).first()
        assert camp_final.status == "completed"
        assert camp_final.completed_at is not None
        print(f"  ✓ Campaign finalized at: {camp_final.completed_at}")

        # Cleanup test campaign to keep database pristine
        db.delete(camp_final)
        db.commit()
        print("\n[STEP 7] Cleanup: Test campaign removed, database pristine.")

        print("\n" + "=" * 65)
        print("PHISHING SIMULATION MODULE WORKFLOW TEST: 100% SUCCESS!")
        print("=" * 65)

    finally:
        db.close()

if __name__ == "__main__":
    test_full_phishing_workflow()
