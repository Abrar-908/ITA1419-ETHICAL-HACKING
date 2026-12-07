# AWARENESS.IO: Academic Capstone Demonstration & Evaluation Guide

This guide provides an evaluator or demonstration presenter with an exact walkthrough script to showcase every module, security control, and analytics feature of the **AWARENESS.IO** enterprise cybersecurity platform.

---

## 1. Quick Startup Commands

### Terminal 1: Backend Server (FastAPI)
```powershell
cd d:\AWARENESS\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Health Check: `http://127.0.0.1:8000/api/v1/health`
- Interactive OpenAPI / Swagger UI: `http://127.0.0.1:8000/docs`

### Terminal 2: Frontend Server (React + Vite)
```powershell
cd d:\AWARENESS\frontend
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 2. Demonstration Accounts

| Role | Username / Email | Password | Primary Purpose in Demonstration |
|:---|:---|:---|:---|
| **Administrator** | `admin@awareness.io` | `AdminPass2026!` | Orchestrating simulations, inspecting enterprise KPIs, generating audits & compliance reports |
| **Test Employee** | `alex.rivera@awareness.io` | `DemoPass2026!` | Experiencing employee training, voice telephone simulations, and knowledge quizzes |

---

## 3. Step-by-Step Capstone Demonstration Script

### Walkthrough Step 1: Administrator Authentication & Overview Dashboard
1. Open `http://localhost:5173` in your browser.
2. Click **"Demo Credentials"** or enter `admin@awareness.io` / `AdminPass2026!`.
3. Click **"Sign In"**.
4. **Point to Showcase**:
   - **Dark Navy & Cyan SaaS Theme**: Cyber-themed UI with Lucide iconography and responsive grid.
   - **Executive KPI Cards**: Real-time aggregation of Total Employees (8), Total Campaigns (3), Organization Risk Score (29.2 - Low Risk), Click Rate (13.0%), Report Rate (51.2%), and Training Completion (87.5%).
   - **Department Risk Matrix**: Comparative chart illustrating vulnerability scores across Finance, HR, Engineering, Sales, and Operations.
   - **Recent Simulation Activities**: Live event telemetry showing dispatches, link clicks, and employee reports.

---

### Walkthrough Step 2: Module 1 – Phishing Campaign Simulation
1. Click **"Phishing Campaigns"** in the sidebar.
2. **Point to Showcase**:
   - **5 Educational Templates**: Highlight templates such as *Fake Password-Expiry*, *Delivery Notification Alert*, *HR Document Notification*, and *IT Account Verification*.
   - **Indicators of Compromise (IoC)**: Click on a template to view the deceptive sender address, artificial urgency cues, and header anomalies.
3. **Simulate a Campaign Launch**:
   - Click **"Create Campaign"**.
   - Name: `Q4 Executive Financial Review Simulation`.
   - Target Department: `Finance`.
   - Template: `Fake Password-Expiry Notification`.
   - Click **"Create & Dispatch"**.
   - Notice the status updates to `Active` and telemetry events (`OPENED`, `CLICKED`, `REPORTED`) populate immediately with calculated mathematical rates:
     $$\text{Click Rate} = \frac{\text{Clicked}}{\text{Delivered}} \times 100 \quad \text{and} \quad \text{Report Rate} = \frac{\text{Reported}}{\text{Delivered}} \times 100$$
4. **Ethical Safe Landing Page**:
   - Click **"Preview Safe Landing Page"**.
   - Note that password fields are permanently disabled with warning banners showing how real-world credential harvesting attacks operate without collecting actual user data.

---

### Walkthrough Step 3: Module 2 – Pretexting & Vishing Scenario Engine
1. Click **"Vishing & Pretexting"** in the sidebar.
2. **Point to Showcase**:
   - **6 Interactive Phone Scenarios**:
     1. *IT Support MFA Verification*
     2. *Bank Account Verification*
     3. *HR Password Reset*
     4. *Technical Support Impersonation*
     5. *Urgent Manager Request*
     6. *Employee Information Request*
3. **Voice Audio Playback**:
   - Click **"Play Audio"** on Scenario 1.
   - Listen to the Web Speech API synthetic caller asking for an urgent MFA push approval.
4. **Branching Decision Engine**:
   - Inspect the 4 choices ($A, B, C, D$).
   - Select Choice **C** (*"Refuse credential disclosure and verify caller via official internal directory"*).
   - Click **"Submit Decision"**.
   - Observe instant security feedback and behavioral score calculation.
5. **Department Vulnerability Calculator**:
   - Review the 5 behavioral dimensions: Unsafe Disclosure, MFA Approval, Caller Identity Verification, Urgent Request Yield, and Impersonation Awareness.

---

### Walkthrough Step 4: Module 3 – Awareness Training & Countermeasures
1. Click **"Awareness Training"** in the sidebar.
2. **Point to Showcase**:
   - **Section 1: 5-Question Adaptive Knowledge Assessment**: Phishing detection, suspicious URLs, vishing cues, MFA fatigue, and password hygiene.
   - **Section 2: Fake Login Page Recognition**: Side-by-side interactive visual analyzer comparing HTTP vs. HTTPS, typo-squatting, deceptive subdomains, and browser security certificates.
   - **Section 3: Email Security Guide (SPF, DKIM, DMARC)**: Technical DNS configuration guide with an interactive record syntax evaluator.
   - **Section 4: Pre vs. Post Training Comparison**: Measured benchmark comparison showing an average **$+48.6\%$** security resilience gain across employees.

---

### Walkthrough Step 5: Risk Assessment & Analytics Engine
1. Click **"Risk Analytics"** in the sidebar.
2. **Point to Showcase**:
   - **The 4-Factor Mathematical Formula**:
     $$\text{Risk Score} = (0.40 \times \text{Phish}) + (0.25 \times \text{Vish}) + (0.20 \times \text{Pretext}) + (0.15 \times (100 - \text{Knowledge}))$$
   - **Risk Gauge**: Displaying the organization-wide classification (Low Risk 0–39, Medium Risk 40–69, High Risk 70–100).
   - **Department Vulnerability Matrix**: Breakdown across Finance, HR, Engineering, Sales, and Operations.
   - **Interactive Filters**: Slicing analytics by department and simulation type.

---

### Walkthrough Step 6: Reports & Compliance Exporting
1. Click **"Reports"** in the sidebar.
2. **Point to Showcase**:
   - **Multi-Factor Filters**: Filter by Department, Simulation Type, Campaign, and Date.
   - **Download CSV Report**: Click **"Download CSV"** to receive an RFC-4180 compliant export of all simulation and risk events.
   - **Printable Executive PDF Summary**: Click **"Export Executive PDF"** to preview the structured executive compliance report signed off by platform security leadership.
   - **Immutable Audit Trail**: Review the immutable audit log table recording every administrative action.

---

### Walkthrough Step 7: Employee Portal Perspective
1. Click **"Logout"** in the top navigation bar.
2. Sign in as employee: `alex.rivera@awareness.io` / `DemoPass2026!`.
3. **Point to Showcase**:
   - **Employee Security Portal**: Streamlined interface displaying personal learning progress (75%), assigned training modules, and upcoming simulation assessments.
   - **Access Control Enforcement**: Notice that administrative navigation links (Campaign Management, Employee Management, Audit Logs) are completely hidden for standard employees.
   - Direct attempts to access `/campaigns` or `/users` via API endpoints return **HTTP 403 Forbidden**.

---

## 4. Verification Checkpoints for Evaluators

- [x] **Backend REST API**: Responding at `http://127.0.0.1:8000/docs`
- [x] **Frontend Web Application**: Operating at `http://localhost:5173`
- [x] **All 12 Database Tables**: Populated in `awareness.db`
- [x] **All 3 Threat Modules**: Phishing, Vishing, Pretexting active and interactive
- [x] **4-Factor Risk Model**: Mathematically validated with automated unit tests
- [x] **Zero Credential Harvesting**: Fully compliant with ethical educational standards
- [x] **Production Build**: Verified clean compilation (`dist/index.html`)
