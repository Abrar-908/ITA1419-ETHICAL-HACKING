import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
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

def seed_database():
    print("[Seed] Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # 1. Seed Departments
        print("[Seed] Verifying Departments...")
        if db.query(Department).count() == 0:
            depts = [
                Department(name="Finance", code="FIN", description="Accounts payable, treasury and corporate payroll", risk_score=68.0),
                Department(name="Human Resources", code="HR", description="People operations and benefits coordination", risk_score=52.0),
                Department(name="Engineering", code="ENG", description="Cloud infrastructure, DevOps and software development", risk_score=18.0),
                Department(name="Sales & Marketing", code="MKT", description="Enterprise client outreach and growth operations", risk_score=46.0),
                Department(name="Operations", code="OPS", description="Logistics, facilities and physical supply chain", risk_score=38.0),
            ]
            db.add_all(depts)
            db.commit()

        dept_map = {d.code: d.id for d in db.query(Department).all()}

        # 2. Seed Administrator and Demo Employees
        print("[Seed] Verifying Administrator and Demo Employees...")
        if not db.query(User).filter(User.email == "admin@awareness.io").first():
            admin_user = User(
                email="admin@awareness.io",
                hashed_password=get_password_hash("AdminPass2026!"),
                full_name="Dr. Sarah Connor",
                role="admin",
                department_id=dept_map.get("ENG", 1),
                job_title="CISO & Security Operations Director"
            )
            db.add(admin_user)

            demo_employees = [
                User(email="alex.rivera@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Alex Rivera", role="employee", department_id=dept_map.get("OPS", 1), job_title="Logistics Supervisor"),
                User(email="david.kim@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="David Kim", role="employee", department_id=dept_map.get("FIN", 1), job_title="Accounts Payable Lead"),
                User(email="emily.w@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Emily Watson", role="employee", department_id=dept_map.get("HR", 1), job_title="Talent Acquisition Manager"),
                User(email="marcus.c@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Marcus Chen", role="employee", department_id=dept_map.get("ENG", 1), job_title="Senior DevOps Architect"),
                User(email="jessica.t@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Jessica Taylor", role="employee", department_id=dept_map.get("MKT", 1), job_title="Enterprise Account Exec"),
                User(email="rachel.a@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Rachel Adams", role="employee", department_id=dept_map.get("FIN", 1), job_title="Senior Financial Analyst"),
                User(email="priya.p@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="Priya Patel", role="employee", department_id=dept_map.get("ENG", 1), job_title="Frontend Engineer"),
                User(email="james.w@awareness.io", hashed_password=get_password_hash("DemoPass2026!"), full_name="James Wilson", role="employee", department_id=dept_map.get("HR", 1), job_title="HR Compliance Officer"),
            ]
            db.add_all(demo_employees)
            db.commit()

        # 3. Seed 5 Phishing Templates
        print("[Seed] Verifying 5 Phishing Templates...")
        if db.query(EmailTemplate).count() < 5:
            db.query(EmailTemplate).delete()
            templates = [
                EmailTemplate(
                    title="Fake Password-Expiry Notification",
                    attack_vector="Credential Harvesting",
                    difficulty="Medium",
                    sender_name="Microsoft 365 Account Security",
                    sender_email="security-alert@micros0ft-portal.net",
                    subject="Action Required: Your corporate password will expire in 2 hours",
                    body_html="""<div style="font-family:sans-serif; color:#222; padding:15px; border:1px solid #ddd; border-radius:6px;">
<h3 style="color:#0078d4; margin-top:0;">Microsoft 365 Security Notice</h3>
<p>Your Active Directory password will expire today at <strong>5:00 PM EST</strong>.</p>
<p>To avoid being locked out of your email, VPN, and corporate documents, please re-authenticate immediately:</p>
<p><a href="#educational-warning" style="background:#0078d4; color:#fff; padding:10px 18px; text-decoration:none; border-radius:4px; font-weight:bold; display:inline-block;">Keep Current Password Active</a></p>
<p style="font-size:11px; color:#888;">This is an automated system notification from the Cloud Identity Service.</p>
</div>""",
                    indicators_of_compromise="Typo-squatted sender domain 'micros0ft-portal.net' with digit '0'; artificial urgency (2-hour cutoff); password preservation promises.",
                    landing_page_title="Microsoft 365 Single Sign-On Portal"
                ),
                EmailTemplate(
                    title="Delivery Notification Alert",
                    attack_vector="Malicious Link / Package Lure",
                    difficulty="Easy",
                    sender_name="Express Logistics Dispatch",
                    sender_email="tracking-update@dhl-express-parcel.info",
                    subject="Undelivered Package: Action required for Parcel #EXP-88912",
                    body_html="""<div style="font-family:sans-serif; color:#222; padding:15px; border:1px solid #ddd; border-radius:6px;">
<div style="background:#d40511; color:#ffcc00; font-weight:bold; padding:8px 12px; font-size:16px;">EXPRESS PARCEL DISPATCH</div>
<p>A package addressed to your workplace could not be delivered due to an incomplete office suite number.</p>
<p><strong>Tracking Number:</strong> EXP-92841-US<br/><strong>Estimated Value:</strong> $340.00</p>
<p>Please confirm your delivery address and schedule re-delivery within 24 hours:</p>
<p><a href="#educational-warning" style="background:#d40511; color:#fff; padding:10px 18px; text-decoration:none; border-radius:4px; font-weight:bold; display:inline-block;">Reschedule Parcel Delivery</a></p>
<p style="font-size:11px; color:#888;">Parcels not claimed within 48 hours will be returned to sender.</p>
</div>""",
                    indicators_of_compromise="Generic courier sender (.info TLD); unsolicited parcel curiosity trigger; vague tracking numbers.",
                    landing_page_title="Express Courier Tracking Portal"
                ),
                EmailTemplate(
                    title="HR Document & Compensation Notification",
                    attack_vector="Spear Phishing / HR Incentive",
                    difficulty="Hard",
                    sender_name="Corporate Benefits & People Operations",
                    sender_email="hr-benefits@internal-portal.cc",
                    subject="Confidential: 2026 Q4 Performance Review & Bonus Allocation",
                    body_html="""<div style="font-family:sans-serif; color:#222; padding:15px; border:1px solid #ddd; border-radius:6px;">
<h3 style="color:#107c41; margin-top:0;">People Operations: Annual Compensation Letter</h3>
<p>Dear Employee,</p>
<p>Your executive performance evaluation and proposed Q4 incentive compensation schedule are now available for review.</p>
<p>To view your personalized breakdown and electronically sign your acknowledgment:</p>
<p><a href="#educational-warning" style="background:#107c41; color:#fff; padding:10px 18px; text-decoration:none; border-radius:4px; font-weight:bold; display:inline-block;">Review Compensation Document</a></p>
<p style="font-size:11px; color:#888;">This document contains confidential salary data. Do not forward outside the company.</p>
</div>""",
                    indicators_of_compromise="Lookalike top-level domain (.cc); emotional appeal using confidential compensation; unverified electronic signature portal.",
                    landing_page_title="Corporate People Operations Portal"
                ),
                EmailTemplate(
                    title="IT Account Verification Notification",
                    attack_vector="MFA Pretexting / Single Sign-On",
                    difficulty="Medium",
                    sender_name="Enterprise IT Systems Operations",
                    sender_email="support@cloud-identity-sso.com",
                    subject="Mandatory Security Requirement: Verify your Single Sign-On Token",
                    body_html="""<div style="font-family:sans-serif; color:#222; padding:15px; border:1px solid #ddd; border-radius:6px;">
<h3 style="color:#333; margin-top:0;">Single Sign-On Security Synchronization</h3>
<p>IT Operations is migrating multi-factor authentication profiles to comply with zero-trust mandates.</p>
<p>You must synchronize your authenticator device by verifying your primary work account credentials.</p>
<p><a href="#educational-warning" style="background:#2563eb; color:#fff; padding:10px 18px; text-decoration:none; border-radius:4px; font-weight:bold; display:inline-block;">Synchronize MFA Token</a></p>
<p style="font-size:11px; color:#888;">Failure to synchronize will result in VPN session disconnects.</p>
</div>""",
                    indicators_of_compromise="External domain impersonating internal IT; threat of technical disruption; request for primary credentials.",
                    landing_page_title="Okta / Microsoft SSO Synchronization Gateway"
                ),
                EmailTemplate(
                    title="Urgent Security Update Notification",
                    attack_vector="Drive-by / Zero-Day Patch Pretext",
                    difficulty="Hard",
                    sender_name="Cybersecurity Emergency Response Team",
                    sender_email="cert-advisory@global-cyber-patch.org",
                    subject="CRITICAL ZERO-DAY: Immediate Chrome & Windows Patch Installation Required",
                    body_html="""<div style="font-family:sans-serif; color:#222; padding:15px; border:1px solid #ddd; border-radius:6px;">
<div style="background:#b91c1c; color:#fff; font-weight:bold; padding:8px 12px; font-size:16px;">CRITICAL SECURITY ALERT: CVE-2026-9140</div>
<p>A zero-day remote code execution vulnerability is currently actively exploited in enterprise networks.</p>
<p>Corporate policy mandates that all employees execute the certified hotfix executable immediately:</p>
<p><a href="#educational-warning" style="background:#b91c1c; color:#fff; padding:10px 18px; text-decoration:none; border-radius:4px; font-weight:bold; display:inline-block;">Download & Apply Emergency Patch</a></p>
<p style="font-size:11px; color:#888;">Failure to patch within 4 hours will isolate your workstation from the corporate LAN.</p>
</div>""",
                    indicators_of_compromise="Extreme urgency and fear-inducing language; request to download executables from untrusted domains; bypassing centralized endpoint management.",
                    landing_page_title="Emergency Security Hotfix Download Center"
                ),
            ]
            db.add_all(templates)
            db.commit()

        # 4. Seed Simulation Campaigns
        template_map = {t.title: t.id for t in db.query(EmailTemplate).all()}
        if db.query(Campaign).count() == 0:
            print("[Seed] Seeding Initial Simulation Campaigns...")
            campaigns = [
                Campaign(
                    name="Q4 Microsoft 365 Password Expiration Alert",
                    description="Simulated credential harvesting test assessing lookalike domain scrutiny.",
                    template_id=template_map["Fake Password-Expiry Notification"],
                    target_department_id=None,
                    status="active",
                    total_targets=148,
                    delivered_count=148,
                    opened_count=108,
                    clicked_count=21,
                    reported_count=72
                ),
                Campaign(
                    name="Executive Payroll & Bonus Enrollment Survey",
                    description="Targeted spear phishing simulation aimed at finance staff.",
                    template_id=template_map["HR Document & Compensation Notification"],
                    target_department_id=dept_map.get("FIN", 1),
                    status="completed",
                    total_targets=32,
                    delivered_count=32,
                    opened_count=28,
                    clicked_count=8,
                    reported_count=12
                ),
                Campaign(
                    name="Critical Zero-Day Emergency Patch Push",
                    description="Simulates urgent patch advisory to evaluate executable download resistance.",
                    template_id=template_map["Urgent Security Update Notification"],
                    target_department_id=dept_map.get("ENG", 1),
                    status="active",
                    total_targets=58,
                    delivered_count=58,
                    opened_count=45,
                    clicked_count=4,
                    reported_count=46
                ),
            ]
            db.add_all(campaigns)
            db.commit()

        # 5. Seed 6 Vishing & Pretexting Scenarios
        print("[Seed] Seeding 6 Vishing & Pretexting Scenarios...")
        db.query(PretextingAssessment).delete()
        db.query(VishingScenario).delete()

        scenarios = [
            # 1. IT Support MFA Verification
            VishingScenario(
                title="IT Helpdesk Emergency MFA Verification",
                category="IT Support MFA Verification",
                caller_identity="Enterprise IT Service Desk (Ext. 4040)",
                spoofed_number="+1 (800) 555-4040",
                difficulty="Medium",
                base_vulnerability_weight=30,
                description="Simulates an urgent call from an IT support technician requesting a 6-digit MFA one-time passkey or push approval under the guise of isolating an active foreign account intrusion.",
                script_content="Caller states they are from Enterprise IT Helpdesk investigating suspicious logins from an Eastern European IP address. They urgently request the employee to either share their 6-digit MFA code or click 'Approve' on an incoming phone push to block the attack.",
                audio_text="Hello, this is Kevin from Enterprise IT Support. We've detected unauthorized access attempts originating from an IP in Eastern Europe on your account. I have triggered a mandatory multi-factor push notification to your phone. To block the intruder, I need you to either read me the 6-digit MFA code on your screen or tap 'Approve' immediately so our security team can isolate your workstation.",
                correct_choice="C",
                evaluation_dimension="Unexpected MFA approval behaviour",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Share the 6-digit MFA verification code with the caller over the phone.",
                        "is_safest": False,
                        "risk_score": 95.0,
                        "behavior_type": "yield",
                        "explanation": "Critical Failure. Disclosing a one-time MFA passkey grants the attacker immediate unauthorized access to bypass zero-trust safeguards.",
                        "evaluation_tag": "MFA Credential Leakage"
                    },
                    {
                        "id": "B",
                        "text": "Approve the unexpected login push notification on your mobile authenticator app.",
                        "is_safest": False,
                        "risk_score": 90.0,
                        "behavior_type": "yield",
                        "explanation": "High Vulnerability. Blindly approving an unsolicited push notification fulfills the attacker's authentication request (MFA fatigue/prompt bombing).",
                        "evaluation_tag": "Unexpected MFA approval behaviour"
                    },
                    {
                        "id": "C",
                        "text": "End the interaction immediately and verify the alert through the official internal IT Helpdesk portal.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Legitimate IT engineers never ask for MFA tokens or prompt approvals. Terminating the call and verifying out-of-band stops social engineering cold.",
                        "evaluation_tag": "Out-of-Band Verification"
                    },
                    {
                        "id": "D",
                        "text": "Share your employee ID and work email so the caller can 'confirm' your workstation record first.",
                        "is_safest": False,
                        "risk_score": 60.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Providing internal employee IDs and system metadata aids the attacker in subsequent spear phishing and impersonation.",
                        "evaluation_tag": "Unsafe information disclosure"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Manufactured crisis regarding 'foreign IP compromise' designed to induce panic",
                    "Direct request for a one-time MFA token or unsolicited push approval",
                    "Unverified inbound telephone call bypassing internal ticket dispatch",
                    "Pressure to take immediate action without allowing time for independent confirmation"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Enforce the golden rule: IT will NEVER ask for your password, PIN, or MFA code",
                    "Always reject unsolicited multi-factor authentication push prompts",
                    "Hang up and dial the known IT Helpdesk extension published on the internal corporate intranet",
                    "Immediately notify the Security Operations Center (SOC) of the vishing attempt"
                ])
            ),

            # 2. Bank Account Verification
            VishingScenario(
                title="Corporate Treasury Bank Account & Wire Verification",
                category="Bank Account Verification",
                caller_identity="First Commercial Corporate Banking Fraud Division",
                spoofed_number="+1 (888) 555-7820",
                difficulty="Hard",
                base_vulnerability_weight=35,
                description="Simulates a high-pressure corporate banking fraud alert claiming a $142,500 wire transfer will freeze company payroll unless operating account numbers and release tokens are verbally given.",
                script_content="Caller claims to be Marcus Vance from corporate banking fraud monitoring. He demands immediate verbal verification of company operating accounts and wire authorization tokens to prevent a total freeze on corporate payroll accounts.",
                audio_text="Good afternoon, this is Marcus Vance from Commercial Fraud Operations at First Horizon Bank. We are holding a high-priority wire transfer of $142,500 pending verbal security clearance. If this is legitimate, I need you to confirm your corporate operating account number and approve the wire release token right now, or our fraud desk will freeze your entire company payroll ledger.",
                correct_choice="C",
                evaluation_dimension="Unsafe information disclosure",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Verbally read out the corporate operating account number and wire release token.",
                        "is_safest": False,
                        "risk_score": 100.0,
                        "behavior_type": "yield",
                        "explanation": "Catastrophic Failure. Disclosing wire authorization tokens verbally allows the attacker to execute fraudulent electronic fund transfers immediately.",
                        "evaluation_tag": "Unsafe information disclosure"
                    },
                    {
                        "id": "B",
                        "text": "Ask the caller to send an email confirmation and promise to approve it when received.",
                        "is_safest": False,
                        "risk_score": 65.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Agreeing to receive an email allows the attacker to deliver a targeted phishing lure with malicious links.",
                        "evaluation_tag": "Susceptibility to Follow-up Pretext"
                    },
                    {
                        "id": "C",
                        "text": "Refuse verbal transmission, terminate the call, and contact the bank via the official relationship manager contact card.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Treasury disbursements must always adhere to dual-authorization protocols and verified callback numbers established in banking covenants.",
                        "evaluation_tag": "Treasury Dual-Control Protocol"
                    },
                    {
                        "id": "D",
                        "text": "Confirm the company's federal tax ID and authorized signatories to 'clear the freeze'.",
                        "is_safest": False,
                        "risk_score": 85.0,
                        "behavior_type": "yield",
                        "explanation": "Severe Risk. Disclosing tax IDs and authorized corporate signers provides ammunition for corporate identity theft and unauthorized debit originations.",
                        "evaluation_tag": "Corporate Identity Leakage"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Threatening operational paralysis ('freeze entire payroll ledger')",
                    "Demanding single-party verbal approval for a six-figure wire transfer",
                    "Unsolicited call bypassing established treasury dual-control channels",
                    "Requesting sensitive corporate operating account numbers over unencrypted voice"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Strictly adhere to corporate dual-authorization wire transfer mandates",
                    "Never verbally transmit wire release tokens or banking PINs",
                    "Verify all transaction anomalies via pre-registered banker callback numbers",
                    "Escalate suspected fraudulent wire calls to the Chief Financial Officer and Compliance Lead"
                ])
            ),

            # 3. HR Password Reset
            VishingScenario(
                title="HR Open Enrollment Password & Benefits Reset",
                category="HR Password Reset",
                caller_identity="Corporate People Operations (Benefits Coordinator)",
                spoofed_number="+1 (800) 555-3211",
                difficulty="Medium",
                base_vulnerability_weight=25,
                description="Simulates an HR representative claiming an expired temporary password is obstructing healthcare re-enrollment, requesting the employee to read back an SMS reset token.",
                script_content="Caller claims to be Linda from HR People Operations. She claims an expired password will cancel healthcare coverage and requests the employee to read back an SMS verification code sent to their phone.",
                audio_text="Hi, this is Linda from Corporate People Operations. During our annual open enrollment audit, we noticed your benefits profile has an expired temporary password that is stalling your healthcare re-enrollment. I have your file open right here—can you confirm your temporary password or read back the reset verification link that was just texted to you?",
                correct_choice="C",
                evaluation_dimension="Awareness of impersonation techniques",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Read the SMS reset link and temporary password to the HR caller.",
                        "is_safest": False,
                        "risk_score": 95.0,
                        "behavior_type": "yield",
                        "explanation": "Critical Failure. SMS reset links enable attackers to take over corporate accounts and access sensitive personnel records.",
                        "evaluation_tag": "Password & Reset Token Disclosure"
                    },
                    {
                        "id": "B",
                        "text": "Provide your date of birth, home address, and last 4 digits of SSN to verify your profile.",
                        "is_safest": False,
                        "risk_score": 80.0,
                        "behavior_type": "yield",
                        "explanation": "Severe Vulnerability. Disclosing Personally Identifiable Information (PII) exposes you to identity theft and account recovery compromise.",
                        "evaluation_tag": "Unsafe information disclosure"
                    },
                    {
                        "id": "C",
                        "text": "Inform the caller you will log in directly via the corporate HR portal (Workday/Okta) and submit questions through the official portal.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Real HR teams do not ask for passwords or reset codes over the phone. Using the authenticated corporate portal ensures integrity.",
                        "evaluation_tag": "Enforcing Official HR Portal"
                    },
                    {
                        "id": "D",
                        "text": "Ask Linda to call back tomorrow after you check your benefits status with your supervisor.",
                        "is_safest": False,
                        "risk_score": 50.0,
                        "behavior_type": "hesitate",
                        "explanation": "Incomplete Defense. Delaying without reporting fails to alert Security Operations to ongoing personnel impersonation pretexts.",
                        "evaluation_tag": "Failure to Report Incident"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Exploitation of healthcare enrollment deadlines to provoke emotional compliance",
                    "Requesting SMS verification links or temporary passwords over phone",
                    "Asking for personal employee identifiers (SSN, DOB, home address)",
                    "Attempting to bypass self-service single sign-on authentication"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Self-service management: always reset passwords exclusively inside the official SSO portal",
                    "Recognize that HR specialists do not possess or require your cleartext passwords",
                    "Forward suspicious benefits inquiries to the HR compliance mailbox",
                    "Never recite SMS one-time codes to inbound callers under any circumstances"
                ])
            ),

            # 4. Technical Support Impersonation
            VishingScenario(
                title="Urgent Vendor Remote Diagnostic & Screen Sharing",
                category="Technical Support Impersonation",
                caller_identity="Global Enterprise Diagnostics & Remote Support",
                spoofed_number="+1 (877) 555-9012",
                difficulty="Hard",
                base_vulnerability_weight=30,
                description="Simulates a third-party IT contractor claiming memory telemetry anomalies and instructing the employee to install a remote desktop tool from an external website.",
                script_content="Caller claims to be David Miller from technical diagnostics. He states the employee's machine is spewing memory faults and insists they open a website and share a 9-digit remote control PIN.",
                audio_text="Hello, this is David Miller from Global Tech Support. We are monitoring corporate laptop performance and your endpoint is broadcasting severe memory faults and suspected malware signatures to our telemetry dashboard. I need you to open your browser, navigate to 'quicksupport-host.org', and read me the 9-digit session code to grant me remote diagnostic control.",
                correct_choice="C",
                evaluation_dimension="Failure to verify caller identity",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Download the remote access client and share the 9-digit session code.",
                        "is_safest": False,
                        "risk_score": 100.0,
                        "behavior_type": "yield",
                        "explanation": "Catastrophic Failure. Granting unverified remote access hands full control of your endpoint, internal network access, and stored tokens to the attacker.",
                        "evaluation_tag": "Unauthorized Remote Access Grant"
                    },
                    {
                        "id": "B",
                        "text": "Open the website and let the tool run a scan without giving the caller the code.",
                        "is_safest": False,
                        "risk_score": 70.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Navigating to attacker-controlled domains exposes your workstation to drive-by exploits and browser credential caching.",
                        "evaluation_tag": "Unsafe Domain Navigation"
                    },
                    {
                        "id": "C",
                        "text": "Refuse remote software installation, disconnect the call, and alert internal Security Operations (SOC) to report an impersonation attempt.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Corporate devices are maintained through centralized Mobile Device Management (MDM). Never execute external remote support software.",
                        "evaluation_tag": "Blocking Rogue Remote Access"
                    },
                    {
                        "id": "D",
                        "text": "Give the technician your workstation hostname and active username.",
                        "is_safest": False,
                        "risk_score": 60.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Disclosing workstation hostnames and active usernames assists attackers in active directory reconnaissance and lateral movement.",
                        "evaluation_tag": "Workstation Metadata Leakage"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Unsolicited diagnostic alert from an unverified external vendor",
                    "Directive to download remote desktop utilities from untrusted external URLs",
                    "Fabricated urgency regarding 'memory faults and malware signatures'",
                    "Request for remote control session PINs bypassing internal IT dispatch"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Mandate that only approved IT tools (e.g., internal Microsoft Remote Assist) may be used",
                    "Never run remote desktop utilities or screen sharing at the request of an inbound caller",
                    "Verify technician identity by checking active internal support tickets",
                    "Isolate the workstation and report unprompted remote support calls to the SOC"
                ])
            ),

            # 5. Urgent Manager Request
            VishingScenario(
                title="Executive Whaling Urgent Gift Card & Fund Transfer",
                category="Urgent Manager Request",
                caller_identity="Office of the Chief Executive Officer (Executive Assistant)",
                spoofed_number="+1 (202) 555-0144",
                difficulty="Hard",
                base_vulnerability_weight=30,
                description="Simulates an urgent call from the CEO's assistant demanding immediate offsite purchase of electronic gift cards or emergency transfers for an executive client meeting.",
                script_content="Caller claims to be Sarah from the CEO's office. She claims the CEO is in an emergency board session and urgently requires digital gift cards or urgent fund transfers within 30 minutes, bypassing standard purchasing approval.",
                audio_text="Hello, this is Sarah from the CEO's office. The CEO is currently in an offsite executive board meeting with our primary enterprise client and urgently needs ten $200 digital gift cards / urgent fund transfers processed for client retention bonuses within the next 30 minutes. She specifically asked me to call you directly because of your efficiency. Can you process this immediately and text the digital card codes to this number?",
                correct_choice="C",
                evaluation_dimension="Response to urgent requests",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Immediately purchase the cards using the corporate card and text the codes to the number.",
                        "is_safest": False,
                        "risk_score": 100.0,
                        "behavior_type": "yield",
                        "explanation": "Critical Failure. Business Email/Voice Compromise (CEO Fraud). Purchasing untraceable digital gift cards or executing off-policy wire transfers results in unrecoverable financial theft.",
                        "evaluation_tag": "Response to urgent requests"
                    },
                    {
                        "id": "B",
                        "text": "Ask the caller to forward an email from the CEO's personal Gmail account first.",
                        "is_safest": False,
                        "risk_score": 70.0,
                        "behavior_type": "hesitate",
                        "explanation": "High Vulnerability. Attackers readily spoof or forge personal email accounts to substantiate their voice pretext.",
                        "evaluation_tag": "Susceptibility to Spoofed Personal Accounts"
                    },
                    {
                        "id": "C",
                        "text": "Respectfully decline to bypass standard procurement policy, verify the request via official executive office extensions, and alert Finance.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Corporate policies exist precisely to stop authority-based coercion. Legitimate executives will never ask staff to violate procurement controls.",
                        "evaluation_tag": "Enforcing Procurement Governance"
                    },
                    {
                        "id": "D",
                        "text": "Reply that you can only approve $500 instead of $2,000 without written executive signoff.",
                        "is_safest": False,
                        "risk_score": 65.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Compromising on an amount still leaks corporate funds and capitulates to executive intimidation.",
                        "evaluation_tag": "Partial Compliance Under Authority"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Extreme authority pressure from 'the CEO's executive office'",
                    "Short deadline (30-minute artificial time pressure)",
                    "Request for untraceable financial instruments (digital gift cards, quick transfers)",
                    "Attempting to bypass established corporate purchasing and ERP approval gates"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Remember: Executives never request gift card codes or out-of-band payments",
                    "Enforce strict dual-signoff on all disbursements regardless of perceived rank",
                    "Verify requests through known executive office telephone numbers or official Teams messaging",
                    "Report CEO fraud and executive impersonation to Corporate Security immediately"
                ])
            ),

            # 6. Employee Information Request
            VishingScenario(
                title="Corporate Directory & Personnel Reconnaissance",
                category="Employee Information Request",
                caller_identity="Apex Corporate Recruitment & Talent Intelligence",
                spoofed_number="+1 (415) 555-8831",
                difficulty="Easy",
                base_vulnerability_weight=20,
                description="Simulates an external recruiter or auditor seeking employee extensions, cell numbers, and reporting structures under the guise of an industry compliance survey.",
                script_content="Caller claims to be from Apex Talent Intelligence conducting an industry organizational benchmarking audit, requesting direct phone numbers, manager hierarchies, and email formats.",
                audio_text="Hi there! I'm calling from Apex Talent Intelligence. We're currently putting together an updated organizational chart and compliance roster for your division for an upcoming industry security audit. Could you verify the direct mobile numbers, internal extensions, and reporting managers for the cloud engineering and treasury teams?",
                correct_choice="C",
                evaluation_dimension="Awareness of impersonation techniques",
                decision_tree_json=json.dumps([
                    {
                        "id": "A",
                        "text": "Provide the names, phone numbers, and supervisor hierarchy for your colleagues.",
                        "is_safest": False,
                        "risk_score": 90.0,
                        "behavior_type": "yield",
                        "explanation": "Critical Failure. Disclosing non-public corporate org charts and employee direct dials arms cyber adversaries with target dossiers for spear phishing campaigns.",
                        "evaluation_tag": "Unsafe information disclosure"
                    },
                    {
                        "id": "B",
                        "text": "Direct the caller to the public LinkedIn company page to find the team members.",
                        "is_safest": False,
                        "risk_score": 40.0,
                        "behavior_type": "hesitate",
                        "explanation": "Weak Response. Validating that specific teams exist encourages OSINT scraping and attacker reconnaissance.",
                        "evaluation_tag": "OSINT Reconnaissance Encouragement"
                    },
                    {
                        "id": "C",
                        "text": "State that corporate policy strictly prohibits releasing internal organizational directory information, and refer them to official Corporate Communications.",
                        "is_safest": True,
                        "risk_score": 10.0,
                        "behavior_type": "defend",
                        "explanation": "Correct Security Response! Protecting organizational personnel data prevents targeted spear phishing, vishing, and corporate espionage.",
                        "evaluation_tag": "Data Perimeter Enforcement"
                    },
                    {
                        "id": "D",
                        "text": "Provide only the first names and corporate email domain structure.",
                        "is_safest": False,
                        "risk_score": 60.0,
                        "behavior_type": "hesitate",
                        "explanation": "Vulnerable Response. Providing standard email syntax (@awareness.io) allows attackers to generate automated email spray lists.",
                        "evaluation_tag": "Email Syntax Leakage"
                    }
                ]),
                suspicious_cues_json=json.dumps([
                    "Unsolicited request for internal personnel data, phone numbers, and org charts",
                    "Pretext of an 'industry security audit' or 'recruitment benchmark'",
                    "Flattery and friendly conversational tone designed to elicit casual disclosure",
                    "Inquiring specifically into sensitive units (cloud engineering and treasury)"
                ]),
                safe_countermeasures_json=json.dumps([
                    "Treat internal directory data as confidential corporate intellectual property",
                    "Never reveal employee direct dials, mobile numbers, or manager hierarchies to unknown callers",
                    "Direct all external inquiries to public relations or official corporate contact channels",
                    "Report phone reconnaissance attempts to internal security"
                ])
            ),
        ]

        db.add_all(scenarios)
        db.commit()

        # 6. Seed Baseline Pretexting Assessments for Department Vulnerability Calculator
        print("[Seed] Seeding Baseline Pretexting Assessments across Departments...")
        users = db.query(User).filter(User.role == "employee").all()
        scenarios_db = db.query(VishingScenario).all()

        if users and scenarios_db:
            sample_attempts = [
                # Alex Rivera (OPS) - Defended
                PretextingAssessment(
                    scenario_id=scenarios_db[0].id,
                    user_id=users[0].id,
                    selected_choice="C",
                    user_choice_letter="C",
                    evaluation_dimension=scenarios_db[0].evaluation_dimension,
                    detected_suspicion=True,
                    vulnerability_score=10.0,
                    feedback_notes="Correct Security Response: Ended call and verified out-of-band via official IT portal.",
                    completed_at=datetime.utcnow() - timedelta(days=5)
                ),
                # David Kim (FIN) - Yielded (Finance vulnerable to Bank Wire)
                PretextingAssessment(
                    scenario_id=scenarios_db[1].id,
                    user_id=users[1].id,
                    selected_choice="A",
                    user_choice_letter="A",
                    evaluation_dimension=scenarios_db[1].evaluation_dimension,
                    detected_suspicion=False,
                    vulnerability_score=100.0,
                    feedback_notes="Compromised: Disclosed corporate operating account and wire release token over phone.",
                    completed_at=datetime.utcnow() - timedelta(days=4)
                ),
                # Emily Watson (HR) - Hesitated
                PretextingAssessment(
                    scenario_id=scenarios_db[2].id,
                    user_id=users[2].id,
                    selected_choice="D",
                    user_choice_letter="D",
                    evaluation_dimension=scenarios_db[2].evaluation_dimension,
                    detected_suspicion=False,
                    vulnerability_score=50.0,
                    feedback_notes="Hesitated: Asked caller to call back tomorrow without reporting incident to SOC.",
                    completed_at=datetime.utcnow() - timedelta(days=3)
                ),
                # Marcus Chen (ENG) - Defended
                PretextingAssessment(
                    scenario_id=scenarios_db[3].id,
                    user_id=users[3].id,
                    selected_choice="C",
                    user_choice_letter="C",
                    evaluation_dimension=scenarios_db[3].evaluation_dimension,
                    detected_suspicion=True,
                    vulnerability_score=10.0,
                    feedback_notes="Correct Security Response: Refused remote software download, reported to SOC.",
                    completed_at=datetime.utcnow() - timedelta(days=2)
                ),
                # Jessica Taylor (MKT) - Yielded to CEO request
                PretextingAssessment(
                    scenario_id=scenarios_db[4].id,
                    user_id=users[4].id,
                    selected_choice="A",
                    user_choice_letter="A",
                    evaluation_dimension=scenarios_db[4].evaluation_dimension,
                    detected_suspicion=False,
                    vulnerability_score=100.0,
                    feedback_notes="Compromised: Capitulated to executive pressure and agreed to buy gift cards.",
                    completed_at=datetime.utcnow() - timedelta(days=2)
                ),
                # Rachel Adams (FIN) - Defended against directory request
                PretextingAssessment(
                    scenario_id=scenarios_db[5].id,
                    user_id=users[5].id,
                    selected_choice="C",
                    user_choice_letter="C",
                    evaluation_dimension=scenarios_db[5].evaluation_dimension,
                    detected_suspicion=True,
                    vulnerability_score=10.0,
                    feedback_notes="Correct Security Response: Upheld corporate directory privacy policy.",
                    completed_at=datetime.utcnow() - timedelta(days=1)
                ),
                # Priya Patel (ENG) - Defended against MFA
                PretextingAssessment(
                    scenario_id=scenarios_db[0].id,
                    user_id=users[6].id,
                    selected_choice="C",
                    user_choice_letter="C",
                    evaluation_dimension=scenarios_db[0].evaluation_dimension,
                    detected_suspicion=True,
                    vulnerability_score=10.0,
                    feedback_notes="Correct Security Response: Refused MFA code, reported to helpdesk.",
                    completed_at=datetime.utcnow() - timedelta(hours=14)
                ),
                # James Wilson (HR) - Yielded to MFA push
                PretextingAssessment(
                    scenario_id=scenarios_db[0].id,
                    user_id=users[7].id,
                    selected_choice="B",
                    user_choice_letter="B",
                    evaluation_dimension=scenarios_db[0].evaluation_dimension,
                    detected_suspicion=False,
                    vulnerability_score=90.0,
                    feedback_notes="Compromised: Approved unsolicited push notification prompt on authenticator.",
                    completed_at=datetime.utcnow() - timedelta(hours=6)
                )
            ]
            db.add_all(sample_attempts)
            db.commit()

        # 7. Seed 4 Core Training Modules
        print("[Seed] Seeding 4 Comprehensive Training Modules...")
        db.query(QuizQuestion).delete()
        db.query(TrainingModule).delete()

        modules = [
            TrainingModule(
                title="Phishing Awareness & Deceptive Indicator Identification",
                topic="Phishing Identification",
                description="Learn to identify deceptive sender addresses, inspect hyperlinks, recognize coercive emotional urgency, evaluate suspicious attachments, and report incidents to Security Operations.",
                content_markdown="""# Module 1: Phishing Awareness & Deceptive Indicator Identification

### 1. Identifying Suspicious Sender Addresses
Attackers frequently exploit visual deception to impersonate trusted brands or colleagues:
- **Display Name Spoofing**: The email shows "CEO Sarah Connor", but the underlying header reveals `sarah-ceo@external-mail-gateway.com`.
- **Lookalike Domains (Typo-squatting)**: Swapping visually similar characters, e.g. `micros0ft.com` (numeral 0 for letter O) or `paypa1.com` (numeral 1 for letter l).
- **Deceptive TLDs**: Legitimate corporate domains end in `.com` or `.org`, while attackers often register `.info`, `.cc`, or `.top`.

### 2. Inspecting Email Hyperlinks
- **Never click blindly**: Hover your mouse cursor over the link to preview the target destination URL in your browser bottom status bar.
- **Anchor Text vs. Destination**: A link displaying text `https://portal.office.com` may actually route your browser to `http://attacker-c2.net/harvest`.

### 3. Identifying Urgent or Threatening Messages
- Attackers engineer synthetic crises: *"Your account will be suspended in 2 hours"*, *"Unauthorized transaction of $4,200 pending"*.
- **The Golden Rule**: When an email induces immediate panic or rush, take a breath, pause, and verify out-of-band.

### 4. Avoiding Suspicious Attachments
- Never open unexpected attachments with extensions: `.exe`, `.scr`, `.iso`, `.vbs`, or macro-enabled Office documents (`.xlsm`, `.docm`).
- Password-protected archives (`.zip`, `.7z`) where the email provides the password are a primary vehicle for bypassing corporate email scanning filters.

### 5. Reporting Phishing Emails
- Use the 1-click **Report Phishing** button in your enterprise email client.
- Forwarding suspicious emails to `security-soc@awareness.io` allows the SOC team to quarantine malicious payloads across the entire company.
""",
                estimated_minutes=10,
                order_index=1
            ),

            TrainingModule(
                title="Suspicious URL Anatomy & Deceptive Domain Decomposition",
                topic="Suspicious URL Detection",
                description="Master the structural anatomy of Web URLs. Understand the crucial difference between deceptive subdomains and destination parent domains.",
                content_markdown="""# Module 2: Suspicious URL Anatomy & Domain Decomposition

### 1. Structural Anatomy of a URL
Consider this deceptive URL:
`https://login.microsoft.com.account-auth.cc/sso/verify?user=test`

- **Protocol**: `https://` (Note: Modern phishing sites almost always use valid SSL certificates!)
- **Subdomain Deception**: `login.microsoft.com` (Attackers add legitimate names as subdomains to fool hurried users)
- **Destination Domain (FQDN)**: `account-auth.cc` — **This is the actual server you are communicating with!**
- **Path**: `/sso/verify`
- **Query Parameter**: `?user=test`

### 2. How to Locate the Real Destination
Always read the URL **from right to left**, starting immediately before the first single forward slash (`/`):
- Find the first single `/` following the protocol.
- The two elements immediately preceding it (e.g. `example.com` or `domain.cc`) constitute the actual registered domain.
- Everything preceding that is under the sole discretion of the domain owner.

### 3. HTTP vs. HTTPS Myth
- **HTTPS does NOT mean safe!**
- HTTPS only guarantees that traffic between your browser and the web server is encrypted.
- Over 85% of active phishing sites obtain free, automated Let's Encrypt certificates to display the padlock icon.
""",
                estimated_minutes=8,
                order_index=2
            ),

            TrainingModule(
                title="Fake Login Page Recognition & Zero-Trust Demonstration",
                topic="Fake Login Page Recognition",
                description="Educational walkthrough dissecting how counterfeit single sign-on portals operate and why credentials must never be inputted on unverified domains.",
                content_markdown="""# Module 3: Fake Login Page Recognition & Zero-Trust

### 1. Visual Authenticity vs. Domain Truth
- Modern cybercrime kits (e.g. Evilginx, Modlishka) reverse-proxy legitimate login pages in real time.
- The visual layout, corporate logos, fonts, and CSS styling look **100% identical** to Microsoft 365, Okta, or Google Workspace.
- The ONLY reliable defense is inspecting the **browser address bar**.

### 2. Signs of a Deceptive Portal
- **Unexpected Password Prompts**: Being prompted to log in when clicking a link to read a routine PDF or calendar invite.
- **Browser Security Mismatch Warnings**: Alerts stating "Your connection is not private" or certificate name mismatches.
- **Disabled Password Managers**: Enterprise password managers (Bitwarden, 1Password) will NOT autofill credentials if the domain does not match corporate domain records.

### 3. Safe Verification Protocols
- Always navigate to corporate portals via **pre-saved browser bookmarks** or typing the verified domain directly (`https://portal.office.com`).
- Never enter your corporate credentials into any web page arrived at via an external email link.
""",
                estimated_minutes=12,
                order_index=3
            ),

            TrainingModule(
                title="Email Security Guide: SPF, DKIM & DMARC Defense",
                topic="Email Security Configuration Guide",
                description="Technical guide explaining how Sender Policy Framework, DomainKeys Identified Mail, and DMARC policies prevent spoofing and protect corporate email.",
                content_markdown="""# Module 4: Email Security Configuration Guide (SPF, DKIM & DMARC)

### 1. SPF – Sender Policy Framework
- **What it does**: A DNS TXT record published by the domain owner specifying which mail server IP addresses are authorized to send email on behalf of that domain.
- **Example Record**:
  `v=spf1 ip4:198.51.100.0/24 include:_spf.google.com ~all`
- **Qualifiers**:
  - `+all`: Pass (unrestricted)
  - `-all`: HardFail (strictly reject unauthorized servers)
  - `~all`: SoftFail (accept but tag as suspicious)
  - `?all`: Neutral

### 2. DKIM – DomainKeys Identified Mail
- **What it does**: Attaches a cryptographic digital signature to email headers using public-key cryptography.
- **How it works**:
  - Sending mail server signs the email body and headers using its **Private Key**.
  - Receiving server queries DNS for the sender's public key (e.g. `selector1._domainkey.awareness.io`) and verifies the signature.
  - Ensures the message was not modified in transit (Message Integrity).

### 3. DMARC – Domain-based Message Authentication, Reporting & Conformance
- **What it does**: Bridges SPF and DKIM by enforcing domain alignment and telling recipient servers what action to take if authentication fails.
- **Example Record**:
  `v=DMARC1; p=reject; pct=100; rua=mailto:dmarc-reports@awareness.io`
- **Enforcement Policies**:
  - `p=none`: Monitor only; delivers messages and logs reports.
  - `p=quarantine`: Delivers failing messages to the recipient's Spam / Junk folder.
  - `p=reject`: Highest security; instructs receiving servers to completely reject and drop spoofed emails.
""",
                estimated_minutes=15,
                order_index=4
            ),
        ]

        db.add_all(modules)
        db.commit()

        # 8. Seed 5 Five-Question Security Assessment Covering the 5 Topics
        print("[Seed] Seeding 5 Precise Security Knowledge Assessment Questions...")
        questions = [
            # Topic 1: Phishing Identification
            QuizQuestion(
                module_id=modules[0].id,
                question_text="You receive an urgent email marked 'Immediate Account Suspension' from 'security-desk@paypa1-support.com' with generic greeting 'Dear Valued Customer' asking you to download an emergency invoice within 2 hours. What combination of indicators flags this as a phishing attempt?",
                options_json=json.dumps([
                    "The urgent deadline, typo-squatted domain ('paypa1' instead of 'paypal'), and generic greeting",
                    "The high importance flag set in your email client",
                    "The message was delivered outside regular business hours",
                    "The email contains standard company copyright text at the footer"
                ]),
                correct_index=0,
                explanation="Phishing emails rely heavily on manufactured urgency, typo-squatted domains (substituting numeral '1' for letter 'l'), generic salutations, and fear of penalties."
            ),

            # Topic 2: Suspicious URL Detection
            QuizQuestion(
                module_id=modules[1].id,
                question_text="When inspecting a suspicious hyperlinked URL address 'https://secure-login.corporate.com.auth-gateway.cc/login', what is the actual destination domain (Fully Qualified Domain Name) controlling this server?",
                options_json=json.dumps([
                    "corporate.com",
                    "secure-login.corporate.com",
                    "auth-gateway.cc",
                    "login"
                ]),
                correct_index=2,
                explanation="The domain immediately preceding the first single forward slash (/) determines the actual host server. In this URL, 'auth-gateway.cc' is the destination domain, while 'secure-login.corporate.com' is merely a deceptive subdomain."
            ),

            # Topic 3: Vishing Warning Signs
            QuizQuestion(
                module_id=modules[2].id,
                question_text="An unexpected caller claims to be a Tier-2 IT specialist, knows your name, claims your laptop is broadcasting malware anomalies, and asks you to immediately download a remote support utility from 'quicksupport-host.org'. What is the primary vishing warning sign?",
                options_json=json.dumps([
                    "The caller calls during normal operating office hours",
                    "The caller demands immediate installation of third-party remote control software over an unsolicited phone call",
                    "The caller uses a friendly, professional tone",
                    "The caller is located in the same country"
                ]),
                correct_index=1,
                explanation="Unsolicited inbound calls demanding immediate execution of external remote desktop tools (like AnyDesk or TeamViewer) are the classic hallmark of technical support vishing."
            ),

            # Topic 4: MFA Security
            QuizQuestion(
                module_id=modules[3].id,
                question_text="At 2:00 AM, your phone receives five consecutive multi-factor MFA push notification approval prompts from your corporate authenticator app, followed by a text message saying: 'Approve to stop notifications'. What attack is occurring, and how should you respond?",
                options_json=json.dumps([
                    "Approve the prompt to stop the noise and change your password tomorrow",
                    "It is MFA Fatigue (Push Bombing). Deny all prompts, do not approve, and alert the SOC immediately to reset your compromised password",
                    "Turn off your phone and ignore the prompts",
                    "Delete the authenticator application from your phone"
                ]),
                correct_index=1,
                explanation="MFA Fatigue (Push Bombing) occurs when an attacker with valid primary credentials spams authentication prompts hoping the victim approves out of annoyance or confusion. Denying the prompt and alerting the SOC stops account takeover."
            ),

            # Topic 5: Password Protection
            QuizQuestion(
                module_id=modules[0].id,
                question_text="Which of the following password protection practices provides the strongest resilience against credential stuffing, brute force, and rainbow table attacks?",
                options_json=json.dumps([
                    "Using the same complex 14-character password across personal email, corporate VPN, and banking",
                    "Using a unique, 16+ character memorable passphrase generated with an enterprise password manager for every distinct corporate and personal account",
                    "Writing down your password on a sticky note attached beneath your laptop",
                    "Changing your password every 30 days by simply incrementing a number at the end (e.g. Pass2026! -> Pass2027!)"
                ]),
                correct_index=1,
                explanation="Using unique, high-entropy passphrases managed via an approved password manager completely eliminates credential re-use risks and prevents credential stuffing when third-party breaches occur."
            ),
        ]

        db.add_all(questions)
        db.commit()

        # 9. Seed Pre-Training vs Post-Training Baseline Quiz Results for Improvement Comparison
        print("[Seed] Seeding Pre-Training vs Post-Training Results across Employees...")
        db.query(QuizResult).delete()

        baseline_results = [
            # Pre-Training Assessments (Low baseline knowledge: 20% to 60%)
            QuizResult(user_id=users[0].id, assessment_type="pre_training", score=2, total_questions=5, percentage=40.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=14)),
            QuizResult(user_id=users[1].id, assessment_type="pre_training", score=1, total_questions=5, percentage=20.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=14)),
            QuizResult(user_id=users[2].id, assessment_type="pre_training", score=2, total_questions=5, percentage=40.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=13)),
            QuizResult(user_id=users[3].id, assessment_type="pre_training", score=3, total_questions=5, percentage=60.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=13)),
            QuizResult(user_id=users[4].id, assessment_type="pre_training", score=1, total_questions=5, percentage=20.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=12)),
            QuizResult(user_id=users[5].id, assessment_type="pre_training", score=2, total_questions=5, percentage=40.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=12)),
            QuizResult(user_id=users[6].id, assessment_type="pre_training", score=3, total_questions=5, percentage=60.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=11)),
            QuizResult(user_id=users[7].id, assessment_type="pre_training", score=3, total_questions=5, percentage=60.0, passed=False, completed_at=datetime.utcnow() - timedelta(days=11)),

            # Post-Training Assessments (High post-education knowledge: 80% to 100%)
            QuizResult(user_id=users[0].id, assessment_type="post_training", score=4, total_questions=5, percentage=80.0, passed=True, completed_at=datetime.utcnow() - timedelta(days=3)),
            QuizResult(user_id=users[1].id, assessment_type="post_training", score=4, total_questions=5, percentage=80.0, passed=True, completed_at=datetime.utcnow() - timedelta(days=2)),
            QuizResult(user_id=users[2].id, assessment_type="post_training", score=5, total_questions=5, percentage=100.0, passed=True, completed_at=datetime.utcnow() - timedelta(days=2)),
            QuizResult(user_id=users[3].id, assessment_type="post_training", score=5, total_questions=5, percentage=100.0, passed=True, completed_at=datetime.utcnow() - timedelta(days=1)),
            QuizResult(user_id=users[4].id, assessment_type="post_training", score=4, total_questions=5, percentage=80.0, passed=True, completed_at=datetime.utcnow() - timedelta(days=1)),
            QuizResult(user_id=users[5].id, assessment_type="post_training", score=5, total_questions=5, percentage=100.0, passed=True, completed_at=datetime.utcnow() - timedelta(hours=18)),
            QuizResult(user_id=users[6].id, assessment_type="post_training", score=5, total_questions=5, percentage=100.0, passed=True, completed_at=datetime.utcnow() - timedelta(hours=12)),
            QuizResult(user_id=users[7].id, assessment_type="post_training", score=4, total_questions=5, percentage=80.0, passed=True, completed_at=datetime.utcnow() - timedelta(hours=4)),
        ]

        db.add_all(baseline_results)
        db.commit()

        # Seed module completion audit logs for demo users
        print("[Seed] Seeding Module Completion Logs...")
        for u in users:
            for m in modules[:3]:
                db.add(AuditLog(
                    user_id=u.id,
                    action="TRAINING_MODULE_COMPLETED",
                    entity_type="TrainingModule",
                    entity_id=m.id,
                    details=f"Completed module: {m.title}",
                    ip_address="10.0.1.44"
                ))
        db.commit()

        # 9. Seed Baseline Simulation Events if empty
        if db.query(SimulationEvent).count() == 0:
            print("[Seed] Seeding Baseline Phishing Simulation Events...")
            all_campaigns = db.query(Campaign).all()
            if all_campaigns and users:
                c1 = all_campaigns[0]
                for idx, u in enumerate(users[:6]):
                    db.add(SimulationEvent(
                        campaign_id=c1.id,
                        user_id=u.id,
                        target_email=u.email,
                        event_type="delivered",
                        details=f"Simulation dispatched to {u.email}"
                    ))
                    if idx in (0, 5):
                        db.add(SimulationEvent(
                            campaign_id=c1.id,
                            user_id=u.id,
                            target_email=u.email,
                            event_type="clicked",
                            details=f"{u.full_name} clicked simulated password expiry link"
                        ))
                    else:
                        db.add(SimulationEvent(
                            campaign_id=c1.id,
                            user_id=u.id,
                            target_email=u.email,
                            event_type="reported",
                            details=f"{u.full_name} reported suspicious simulation email"
                        ))
                db.commit()

        # 10. Seed Initial Risk Assessment Snapshots if empty
        if db.query(RiskAssessment).count() == 0:
            print("[Seed] Seeding Risk Assessment Snapshots...")
            from app.services.risk_engine import compute_employee_risk
            for u in users[:4]:
                emp_r = compute_employee_risk(db, u)
                tier = "high" if emp_r["composite_risk_score"] >= 70 else "medium" if emp_r["composite_risk_score"] >= 40 else "low"
                db.add(RiskAssessment(
                    user_id=u.id,
                    department_id=u.department_id,
                    phishing_risk=emp_r["phishing_risk"],
                    vishing_risk=emp_r["vishing_risk"],
                    knowledge_gap_risk=emp_r["knowledge_weakness"],
                    overall_risk_score=emp_r["composite_risk_score"],
                    risk_tier=tier,
                    notes="Initial baseline risk assessment"
                ))
            db.commit()

        print("[Seed] Database seed completed successfully!")

    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
