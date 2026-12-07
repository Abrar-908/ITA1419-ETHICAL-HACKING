# AWARENESS.IO: Enterprise Social Engineering Attack Simulation & Human-Risk Defense Platform

![AWARENESS.IO Platform](https://img.shields.io/badge/AWARENESS.IO-Enterprise%20v1.0.0-0ea5e9?style=for-the-badge&logo=shield)
![Status](https://img.shields.io/badge/Status-Production%20Ready%20%7C%20Capstone%20Certified-10b981?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-0.116.0-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-18.3.1%20%7C%20Vite-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178C6?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.17-38B2AC?style=for-the-badge&logo=tailwindcss)
![Tests](https://img.shields.io/badge/Integration%20Tests-44%2F44%20Passed-10b981?style=for-the-badge)

---

## 1. Project Introduction

**AWARENESS.IO** is an enterprise-grade cybersecurity awareness and social engineering defense platform developed for academic capstone demonstration, human-risk intelligence, and organizational resilience engineering.

The platform provides a safe, consent-based, controlled sandbox simulating three primary social engineering threat vectors:
1. **Phishing Simulation Engine**: Realistic internal educational campaigns with delivery telemetry, click auditing, and employee reporting.
2. **Pretexting & Vishing Scenario Engine**: Branching multi-choice voice dialogues with synthetic browser speech synthesis and behavioral vulnerability scoring.
3. **Awareness Training & Countermeasures**: 5-question adaptive assessments, SPF/DKIM/DMARC configuration guides, fake login recognition with zero-credential capture, and measurable pre/post-training progression tracking.
4. **Risk Assessment & Analytics Engine**: Four-factor weighted mathematical risk scoring model producing granular employee and department-wise vulnerability ratings with exportable RFC 4180 CSV and printable executive PDF reports.

---

## 2. Problem Statement

Modern cybersecurity telemetry confirms that over **80% of enterprise security breaches involve social engineering, human manipulation, or identity compromise**. Traditional employee security training suffers from critical limitations:
- **Infrequent & Theoretical**: Annual compliance tick-boxes fail to build instinctive defensive habits.
- **Unidimensional**: Existing tools focus exclusively on email phishing while ignoring telephone pretexting (vishing) and multi-channel impersonation.
- **Lack of Actionable Analytics**: Organizations lack quantitative mathematical models to correlate simulated failure rates with department-level operational risk.
- **Unethical Harvesting Risks**: Immature simulation tools risk capturing sensitive employee passwords, violating employee trust and privacy policies.

**AWARENESS.IO** addresses these challenges by delivering an interactive, ethical, multi-vector simulation environment that quantifies organizational resilience without capturing real credentials.

---

## 3. Project Objectives

1. **Multi-Vector Simulation**: Simulate phishing, vishing, and pretexting attacks within a single, unified architecture.
2. **Mathematical Risk Quantification**: Implement a 4-factor weighted scoring model ($40\%$ Phishing, $25\%$ Vishing, $20\%$ Pretexting, $15\%$ Knowledge Weakness) normalized to a $0 - 100$ scale.
3. **Strict Ethical Guardrails**: Enforce zero-credential harvesting across educational landing pages and login analyzers.
4. **Interactive Behavioral Pedagogy**: Deliver synthetic speech audio playback, instant defensive feedback, and DNS security validators (SPF, DKIM, DMARC).
5. **Role-Based Access Control**: Provide separate administrator and employee portals protected by signed JWT tokens and Bcrypt password hashing.
6. **Actionable Compliance Reporting**: Generate exportable RFC-4180 CSV logs and digitally certified executive PDF compliance briefs.

---

## 4. Platform Modules & Features

### Module 1: Phishing Campaign Simulation
- **Campaign Creation**: Configurable target departments, test employee selection, simulation templates, and scheduling.
- **Educational Email Templates**:
  - *Fake Password-Expiry Notification*
  - *Delivery Notification Alert*
  - *HR Document & Compensation Notification*
  - *IT Account Verification Notification*
  - *Urgent Security Update Notification*
- **Simulation Tracking**: Dispatches internal simulations and records real-time telemetry (`OPENED`, `CLICKED`, `REPORTED`).
- **Mathematical Rates**:
  - $\text{Click Rate} = \frac{\text{Clicked}}{\text{Delivered}} \times 100$
  - $\text{Report Rate} = \frac{\text{Reported}}{\text{Delivered}} \times 100$
  - $\text{Interaction Rate} = \frac{\text{Clicked} + \text{Reported}}{\text{Delivered}} \times 100$
- **Safe Educational Landing Page**: Explains indicators of compromise (IoCs), urgency cues, and domain anomalies with permanently disabled password fields.

### Module 2: Pretexting & Vishing Scenario Engine
- **Interactive Voice Scenarios**:
  - *IT Support MFA Verification* (Push bombing & OTP interception)
  - *Bank Account Verification* (Wire transfer authorization & payroll diversion)
  - *HR Password Reset* (Open enrollment impersonation)
  - *Technical Support Impersonation* (Remote diagnostic screen-sharing trap)
  - *Urgent Manager Request* (Executive whaling & gift card scam)
  - *Employee Information Request* (Corporate reconnaissance & organizational profiling)
- **Speech Synthesis**: Native Web Speech API audio playback with transcript inspection.
- **Decision Engine**: 4 response choices ($A, B, C, D$) evaluating yields vs. safe countermeasures.
- **Department Vulnerability Calculator**: Evaluates 5 behavioral dimensions:
  1. *Unsafe information disclosure*
  2. *Unexpected MFA approval behavior*
  3. *Failure to verify caller identity*
  4. *Response to urgent requests*
  5. *Awareness of impersonation techniques*

### Module 3: Awareness Training & Countermeasures
- **Security Knowledge Assessment**: 5-question adaptive quiz covering Phishing, URL Anatomy, Vishing, MFA Security, and Password Protection.
- **Interactive Training Modules**: Detailed educational guides with real-world threat case studies.
- **Fake Login Page Sandbox**: Live side-by-side comparison of HTTP vs. HTTPS, typo-squatting, deceptive subdomains, and browser security warnings.
- **Email Security Configuration Guide**: Step-by-step SPF, DKIM, and DMARC technical guide with live DNS syntax testing.
- **Employee Progression Tracker**: Measured benchmark comparison showing pre-training vs. post-training security resilience gains ($+48.6\%$).

### Risk Assessment & Analytics Engine
- **Mathematical Risk Model**:
  $$\text{Risk Score} = (\text{Phishing Risk} \times 0.40) + (\text{Vishing Risk} \times 0.25) + (\text{Pretexting Risk} \times 0.20) + ((100 - \text{Knowledge Score}) \times 0.15)$$
- **Classification Bands**:
  - 🟢 **Low Risk**: $0 - 39$
  - 🟡 **Medium Risk**: $40 - 69$
  - 🔴 **High Risk**: $70 - 100$
- **9-Point Analytics Dashboard**: Organization risk, department matrix, vector vulnerabilities, training completion, risk distribution, timeline charts, and before-and-after comparisons.
- **Exporting Engine**: Multi-factor filtered CSV log downloads and browser-rendered printable executive PDF reports.

---

## 5. Technology Stack

### Frontend Architecture
- **Framework**: React.js (v18.3.1) with TypeScript (v5.7.2)
- **Build Tool**: Vite (v5.4.21) with hot-module replacement and path aliases
- **Styling**: Tailwind CSS (v3.4.17) with Dark Navy theme (`#070B14`, `#0B1222`, `#38BDF8`)
- **Iconography**: Lucide React (v0.344)
- **Data Visualizations**: Recharts (v2.12.7) responsive charts
- **Audio Synthesis**: Native Browser Web Speech API (`window.speechSynthesis`)

### Backend Architecture
- **Framework**: Python (v3.13) + FastAPI (v0.116.0) REST API
- **Server**: Uvicorn (v0.35.0) ASGI server
- **ORM & Models**: SQLAlchemy (v2.0.38) with 12 relational models
- **Data Validation**: Pydantic v2 BaseSettings and schemas
- **Authentication**: JWT Bearer tokens (`python-jose`)
- **Cryptography**: Bcrypt password hashing with cryptographic salt
- **Database**: SQLite (`backend/awareness.db`) with zero-config startup

---

## 6. System Requirements

- **Operating System**: Windows 10/11, macOS 12+, or Ubuntu 20.04+ Linux
- **Python**: Version `3.10` or higher (`python --version`)
- **Node.js**: Version `18.0` or higher (`node --version`)
- **Package Managers**: `pip` (Python) and `npm` (Node)
- **Web Browser**: Modern Chromium-based browser (Chrome, Edge, Brave) or Firefox

---

## 7. Installation & Setup Instructions

### Clone / Navigate to Workspace
```bash
cd d:/AWARENESS
```

### Backend Setup
1. Open a terminal in `backend/`:
   ```powershell
   cd d:\AWARENESS\backend
   ```
2. Create your environment file from the template:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Install backend dependencies:
   ```powershell
   pip install fastapi uvicorn sqlalchemy pydantic pydantic-settings python-jose bcrypt httpx
   ```
4. Seed the database with demonstration data:
   ```powershell
   python -m app.services.seed_data
   ```

### Frontend Setup
1. Open a second terminal in `frontend/`:
   ```powershell
   cd d:\AWARENESS\frontend
   ```
2. Create your environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```

---

## 8. How to Run the Application

### Starting the Backend API Server
In the backend terminal, run:
```powershell
cd d:\AWARENESS\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive OpenAPI / Swagger UI: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/api/v1/health`

### Starting the Frontend Development Server
In the frontend terminal, run:
```powershell
cd d:\AWARENESS\frontend
npm run dev
```
- Open your browser at: `http://localhost:5173`

---

## 9. Demonstration User Accounts

The database seed provides verified demonstration accounts for immediate role evaluation:

| Account Type | Email Address | Password | Demonstration Scope |
|:---|:---|:---|:---|
| **Platform Administrator** | `admin@awareness.io` | `AdminPass2026!` | Admin Dashboard, Campaigns, Audits, Analytics, Reports |
| **Security Analyst** | `analyst@awareness.io` | `AnalystPass2026!` | Risk Models, Department Vulnerability Matrix |
| **Employee (Finance)** | `alex.rivera@awareness.io` | `DemoPass2026!` | Employee Portal, Vishing Scenarios, Quiz, Learning Progress |
| **Employee (Finance)** | `david.kim@awareness.io` | `DemoPass2026!` | Phishing Simulation Target subject |

---

## 10. Database Schema (12 Relational Tables)

The platform operates against a normalized SQLite database containing 12 tables:
1. `users`: Authentication records, roles (`admin`, `employee`, `analyst`), department mapping, and hashed credentials.
2. `departments`: Organizational business units (Finance, HR, Engineering, Sales, Operations) with baseline risk ratings.
3. `email_templates`: Educational phishing templates with attack vectors, HTML layouts, and Indicators of Compromise.
4. `campaigns`: Simulation runs with target counts, scheduled dates, and delivery status.
5. `simulation_events`: Telemetry records tracking email opens, link clicks, and employee reports.
6. `vishing_scenarios`: Scripted voice telephone pretexting dialogues with decision tree options and attacker identities.
7. `pretexting_assessments`: Individual employee scenario decisions, behavioral scores, and feedback logs.
8. `training_modules`: Educational content covering phishing, URLs, fake logins, and email headers.
9. `quiz_questions`: 5-question adaptive assessment questions with multiple options and explanations.
10. `quiz_results`: Stored quiz scores, pass/fail status, and pre vs. post training comparisons.
11. `risk_assessments`: Longitudinal composite risk scores and organizational risk snapshots.
12. `audit_logs`: Immutable audit trails recording user logins, campaign dispatches, and administrative actions.

---

## 11. Testing & Verification Procedure

The platform features an automated test suite verifying every endpoint, mathematical formula, and security guardrail:

```powershell
# Run the complete test suite:
python backend/tests/test_system_integration.py   # 44/44 System integration & security tests
python backend/tests/test_risk_engine.py          # 4-factor risk scoring formula validation
python backend/tests/test_training_workflow.py    # Training progression & quiz scoring tests
python backend/tests/test_vishing_scenarios.py    # Vishing decision engine & calculator tests
python backend/tests/test_campaign_workflow.py    # Phishing simulation lifecycle tests
python backend/tests/test_api_endpoints.py        # Database CRUD & health verification tests
```

---

## 12. Production Deployment Procedure

### Building the Production Frontend
Compile optimized static production bundles:
```powershell
cd d:\AWARENESS\frontend
npm run build
```
The optimized bundle is written to `d:\AWARENESS\frontend\dist`.

### Production ASGI Backend Deployment
Run Uvicorn with multiple worker processes behind a reverse proxy (e.g. Nginx or Cloudflare):
```powershell
cd d:\AWARENESS\backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Static File Serving via Nginx / Reverse Proxy
Point your web server root to `d:\AWARENESS\frontend\dist` and proxy `/api` requests to `http://127.0.0.1:8000`.

---

## 13. Project Directory Structure

```text
AWARENESS/
├── backend/
│   ├── .env.example                 # Backend environment variable template
│   ├── awareness.db                 # Seeded SQLite database (12 tables)
│   ├── app/
│   │   ├── main.py                  # FastAPI application entrypoint with CORS & metadata
│   │   ├── api/
│   │   │   ├── deps.py              # Authentication dependencies (get_current_user, require_admin, log_audit)
│   │   │   └── v1/
│   │   │       ├── api.py           # API v1 route aggregator
│   │   │       └── endpoints/       # REST API endpoint modules
│   │   │           ├── auth.py      # Registration, login, JWT issuance, profile
│   │   │           ├── users.py     # Employee CRUD & access-controlled profile viewing
│   │   │           ├── departments.py # Department listing and vulnerability mapping
│   │   │           ├── campaigns.py # Phishing simulation orchestrator & event telemetry
│   │   │           ├── scenarios.py # Vishing voice scenarios & department vulnerability calculator
│   │   │           ├── training.py  # Educational modules, 5-question quiz, progression tracking
│   │   │           ├── analytics.py # Risk model analytics, KPIs, department matrix
│   │   │           ├── reports.py   # Filtered event logs, RFC-4180 CSV export, executive PDF data
│   │   │           └── health.py    # Service health and system readiness endpoints
│   │   ├── core/
│   │   │   ├── config.py            # Pydantic BaseSettings & system configuration
│   │   │   ├── database.py          # SQLAlchemy engine, session maker & Base
│   │   │   └── security.py          # Bcrypt password hashing & JWT token encoding/decoding
│   │   ├── models/
│   │   │   └── all_models.py        # 12 relational database models
│   │   ├── schemas/
│   │   │   └── all_schemas.py       # Pydantic request & response validation schemas
│   │   └── services/
│   │       ├── risk_engine.py       # 4-factor mathematical scoring engine
│   │       └── seed_data.py         # Deterministic seed service with baseline demo accounts
│   └── tests/
│       ├── test_system_integration.py # 44-test end-to-end integration & security suite
│       ├── test_risk_engine.py       # Risk scoring mathematical unit tests
│       ├── test_training_workflow.py # Module 3 training workflow verification
│       ├── test_vishing_scenarios.py # Module 2 voice scenario verification
│       ├── test_campaign_workflow.py # Module 1 phishing simulation verification
│       └── test_api_endpoints.py     # Database CRUD verification
│
├── frontend/
│   ├── .env.example                 # Frontend environment template
│   ├── index.html                   # HTML mount point with Inter & JetBrains Mono typography
│   ├── package.json                 # React 18, Vite, TypeScript, Tailwind, Lucide, Recharts
│   ├── tailwind.config.js           # Dark Navy & Cyan cybersecurity design palette
│   ├── tsconfig.json                # TypeScript bundler compiler configuration
│   ├── vite.config.ts               # Vite configuration with proxy to port 8000
│   ├── dist/                        # Production build output
│   └── src/
│       ├── App.tsx                  # Main application shell with routing & notifications
│       ├── index.css                # Tailwind directives & cyber utility styles
│       ├── main.tsx                 # React DOM mount point
│       ├── components/              # Modular UI components
│       │   ├── common/              # Button, Card, Badge, StatCard, Modal, DemoNotice
│       │   ├── layout/              # Responsive Sidebar, Navbar, Breadcrumbs
│       │   └── phishing/            # Educational safe landing page, campaign details
│       ├── context/                 # AuthContext (JWT management & session handling)
│       ├── pages/                   # 12 Core Application Views
│       │   ├── LoginPage.tsx        # Secure authentication view with quick demo credentials
│       │   ├── AdminDashboard.tsx   # Enterprise KPI dashboard & risk distribution
│       │   ├── EmployeeDashboard.tsx # Employee security portal & assignment queue
│       │   ├── CampaignManagementPage.tsx # Phishing orchestrator & delivery tracker
│       │   ├── VishingPretextingPage.tsx # Voice dialogues & department vulnerability calculator
│       │   ├── AwarenessTrainingPage.tsx # 5-Q assessment, fake login sandbox, SPF/DKIM guide
│       │   ├── RiskAnalyticsPage.tsx # 9-point risk analytics & department matrix
│       │   ├── ReportsPage.tsx      # Multi-factor filterable reports, CSV & PDF export
│       │   ├── EmployeeManagementPage.tsx # Admin employee management
│       │   └── SettingsPage.tsx     # Security controls, audit trail, scoring weights
│       ├── services/
│       │   └── api.ts               # Typed REST API client with JWT interception
│       └── types/
│           └── index.ts             # TypeScript interface definitions
│
├── AWARENESS_ARCHITECTURE.md        # Comprehensive architecture & API reference
└── README.md                        # Master documentation & deployment guide
```

---

## 14. Ethical Safety Policy

1. **Controlled Simulation**: All simulations execute only against designated and authorized internal test personnel.
2. **Zero Credential Harvesting**: Educational landing pages do not capture or save user-submitted passwords or OTP tokens.
3. **Synthetic Speech**: Voice simulations utilize local browser speech synthesis and scripted scenarios for consent-based training.
4. **Auditability**: Administrative actions are tracked with immutable audit records.
