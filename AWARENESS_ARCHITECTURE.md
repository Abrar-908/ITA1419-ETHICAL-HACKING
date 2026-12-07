# AWARENESS.IO: System Architecture & Technical Specification

**AWARENESS.IO** is an enterprise-grade cybersecurity awareness and social engineering defense platform designed for academic capstone demonstration, human-risk intelligence, and proactive organizational defense.

---

## 1. High-Level System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend: React 18 + TypeScript + Vite + Tailwind CSS"]
        UI_Nav["Sidebar Navigation & Role-Based Routes"]
        UI_Admin["Admin Security Portal (KPIs, Matrices, Audits)"]
        UI_Emp["Employee Portal (Assignments, Scenarios, Quizzes)"]
        UI_Mod1["Module 1: Phishing Simulation Engine"]
        UI_Mod2["Module 2: Pretexting & Vishing Engine (Web Speech API)"]
        UI_Mod3["Module 3: Awareness Training & 5-Q Assessment Sandbox"]
        UI_Analytics["Risk Analytics & Department Matrices (Recharts)"]
        UI_Reports["Reporting & RFC-4180 CSV / Executive PDF Exporter"]
    end

    subgraph Gateway ["Backend REST API: Python 3.13 + FastAPI + Uvicorn"]
        API_Router["FastAPI Application (CORS, Validation, Error Handling)"]
        DEP_Auth["Authentication Dependency (OAuth2 Bearer JWT)"]
        DEP_RBAC["Role-Based Access Control (require_admin, get_current_user)"]
        DEP_Audit["Immutable Audit Logging Middleware (log_audit)"]
    end

    subgraph Services ["Application Business Logic & Engine Layer"]
        SRV_Risk["Risk Scoring Engine (4-Factor Weighted Model)"]
        SRV_Phish["Phishing Campaign Orchestrator & Telemetry Collector"]
        SRV_Vish["Vishing Scenario Decision Tree & Vulnerability Calculator"]
        SRV_Train["Adaptive Knowledge Assessment & Progression Engine"]
        SRV_Seed["Deterministic Database Seed Service"]
    end

    subgraph DataStore ["Persistence Layer: SQLite (awareness.db) / SQLAlchemy ORM"]
        DB_Users["users (9 seeded accounts)"]
        DB_Depts["departments (5 business units)"]
        DB_Templates["email_templates (5 educational templates)"]
        DB_Campaigns["campaigns (simulation runs)"]
        DB_Events["simulation_events (telemetry tracking)"]
        DB_Vishing["vishing_scenarios (6 voice scenarios)"]
        DB_Pretexting["pretexting_assessments (behavioral decisions)"]
        DB_Modules["training_modules (4 curriculum guides)"]
        DB_Questions["quiz_questions (5 assessment questions)"]
        DB_Results["quiz_results (pre/post benchmark scores)"]
        DB_Risk["risk_assessments (longitudinal snapshots)"]
        DB_Audit["audit_logs (immutable compliance trail)"]
    end

    Client -->|REST JSON + Bearer JWT| Gateway
    Gateway --> DEP_Auth --> DEP_RBAC
    Gateway --> Services
    Services -->|SQLAlchemy 2.0 ORM Session| DataStore
```

---

## 2. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Administrator
    participant Client as React Frontend
    participant API as FastAPI Gateway
    participant Security as Security / Bcrypt
    participant DB as SQLite (awareness.db)

    User->>Client: Enters Email & Password
    Client->>API: POST /api/v1/auth/login {email, password}
    API->>DB: Query User by email
    DB-->>API: User record (with hashed_password)
    API->>Security: verify_password(plain, hashed_password)
    alt Credentials Valid & User Active
        Security-->>API: True
        API->>Security: create_access_token(sub, role, exp)
        Security-->>API: Signed JWT Token
        API->>DB: log_audit("USER_LOGIN")
        API-->>Client: 200 OK {access_token, token_type, user_profile}
        Client->>Client: Store token in memory / localStorage
    else Credentials Invalid
        Security-->>API: False
        API-->>Client: 401 Unauthorized "Invalid email or password"
    end
```

---

## 3. Database Relational Schema (12 Tables)

```mermaid
erDiagram
    DEPARTMENTS ||--o{ USERS : employs
    USERS ||--o{ SIMULATION_EVENTS : targeted_in
    USERS ||--o{ PRETEXTING_ASSESSMENTS : submits
    USERS ||--o{ QUIZ_RESULTS : completes
    USERS ||--o{ AUDIT_LOGS : generates
    USERS ||--o{ RISK_ASSESSMENTS : evaluated_in

    DEPARTMENTS ||--o{ CAMPAIGNS : targets
    EMAIL_TEMPLATES ||--o{ CAMPAIGNS : utilizes
    CAMPAIGNS ||--o{ SIMULATION_EVENTS : logs

    VISHING_SCENARIOS ||--o{ PRETEXTING_ASSESSMENTS : records
    TRAINING_MODULES ||--o{ QUIZ_QUESTIONS : covers

    USERS {
        int id PK
        string email UK
        string hashed_password
        string full_name
        string role
        int department_id FK
        string job_title
        boolean is_active
        boolean training_completed
        datetime created_at
    }

    DEPARTMENTS {
        int id PK
        string name UK
        string code
        string description
        float risk_score
        datetime created_at
        datetime updated_at
    }

    EMAIL_TEMPLATES {
        int id PK
        string title
        string attack_vector
        string difficulty
        string sender_name
        string sender_email
        string subject
        string body_html
        string indicators_of_compromise
        string landing_page_title
        datetime created_at
    }

    CAMPAIGNS {
        int id PK
        string name
        string description
        int template_id FK
        int target_department_id FK
        string status
        datetime scheduled_start
        datetime completed_at
        int total_targets
        int delivered_count
        int opened_count
        int clicked_count
        int reported_count
    }

    SIMULATION_EVENTS {
        int id PK
        int campaign_id FK
        int user_id FK
        string event_type
        string target_email
        string ip_address
        string user_agent
        datetime created_at
    }

    VISHING_SCENARIOS {
        int id PK
        string title
        string category
        string description
        string caller_name
        string caller_phone
        string caller_organization
        string audio_script
        string decision_tree_json
        string evaluation_dimension
        string correct_choice
        datetime created_at
    }

    PRETEXTING_ASSESSMENTS {
        int id PK
        int scenario_id FK
        int user_id FK
        string selected_choice
        string user_choice_letter
        string evaluation_dimension
        boolean detected_suspicion
        float vulnerability_score
        string feedback_notes
        datetime completed_at
    }

    TRAINING_MODULES {
        int id PK
        string title
        string topic
        string description
        string content_markdown
        int estimated_minutes
        int order_index
        datetime created_at
    }

    QUIZ_QUESTIONS {
        int id PK
        int module_id FK
        string question_text
        string options_json
        int correct_index
        string explanation
        datetime created_at
    }

    QUIZ_RESULTS {
        int id PK
        int user_id FK
        string assessment_type
        int score
        int total_questions
        float percentage
        boolean passed
        string answers_json
        datetime completed_at
    }

    RISK_ASSESSMENTS {
        int id PK
        int user_id FK
        int department_id FK
        float phishing_susceptibility
        float vishing_susceptibility
        float pretexting_susceptibility
        float knowledge_score
        float composite_risk_score
        string risk_level
        datetime evaluated_at
    }

    AUDIT_LOGS {
        int id PK
        int user_id FK
        string action
        string entity_type
        int entity_id
        string details
        string ip_address
        datetime created_at
    }
```

---

## 4. Mathematical Risk Scoring Engine

The platform implements a transparent, weighted formula correlating simulated employee behavior with empirical organizational risk:

$$\text{Risk Score} = (\text{Phishing Risk} \times 0.40) + (\text{Vishing Risk} \times 0.25) + (\text{Pretexting Risk} \times 0.20) + (\text{Knowledge Weakness} \times 0.15)$$

### Variable Definitions & Normalization
1. **Phishing Risk ($40\%$)**: Calculated as $\frac{\text{Clicked Events}}{\text{Delivered Events}} \times 100$, adjusted downwards by verified suspicious email reports ($\text{Resilience Delta}$).
2. **Vishing Risk ($25\%$)**: Mean vulnerability score ($0 - 100$) evaluated during voice pretexting scenarios based on employee choice ($A, B, C, D$).
3. **Pretexting Risk ($20\%$)**: Behavioral assessment evaluating unsafe information disclosure, urgency yields, and MFA approval compliance.
4. **Knowledge Weakness ($15\%$)**: Computed directly from the 5-question adaptive assessment:
   $$\text{Knowledge Weakness} = 100 - \text{Knowledge Assessment Percentage}$$

### Classification Bands
- 🟢 **Low Risk**: $0.0 - 39.9$ (Resilient security posture)
- 🟡 **Medium Risk**: $40.0 - 69.9$ (Elevated vulnerability; training recommended)
- 🔴 **High Risk**: $70.0 - 100.0$ (Critical exposure; requires immediate administrative intervention)

---

## 5. Security & Ethical Guardrails

1. **Zero Credential Harvesting**: Educational landing pages feature permanently disabled form inputs with bold warning overlays explaining that entering credentials into untrusted domains causes real-world compromise. Passwords, OTPs, or authentication tokens are never saved or transmitted.
2. **Consent-Based Internal Scope**: Only internal test employees assigned to configured business units receive simulations.
3. **Synthetic Speech Synthesis**: Voice simulations execute natively in the browser via Web Speech API (`SpeechSynthesisUtterance`) with visible real-time transcripts.
4. **Immutable Audit Trail**: All administrative and employee actions are logged with timestamps, user IDs, and client IP addresses in `audit_logs`.
5. **Data Protection & Scoped Privacy**: Standard employees can only view their own profile and assessments. Cross-employee record querying is blocked by HTTP 403 Forbidden.

---

## 6. Complete REST API Endpoint Catalog

| Method | Endpoint Path | Summary | Access Control | Request Schema | Response Schema |
|:---|:---|:---|:---:|:---:|:---:|
| `POST` | `/api/v1/auth/register` | Register new user | Public / Admin | `UserCreate` | `UserOut` |
| `POST` | `/api/v1/auth/login` | Authenticate & obtain token | Public | `UserLogin` | `Token` |
| `GET` | `/api/v1/auth/me` | Current user profile | Authenticated | None | `UserOut` |
| `POST` | `/api/v1/auth/logout` | Terminate session | Authenticated | None | `{message}` |
| `GET` | `/api/v1/users/` | List users (scoped) | Authenticated | Query params | `List[UserOut]` |
| `POST` | `/api/v1/users/` | Enroll test employee | Admin Only | `UserCreate` | `UserOut` |
| `GET` | `/api/v1/users/{id}` | Get user by ID (scoped) | Authenticated | Path param | `UserOut` |
| `PUT` | `/api/v1/users/{id}` | Update user details | Admin Only | `UserUpdate` | `UserOut` |
| `DELETE` | `/api/v1/users/{id}` | Delete user record | Admin Only | Path param | `204 No Content` |
| `GET` | `/api/v1/departments/` | List departments | Authenticated | None | `List[DepartmentOut]` |
| `GET` | `/api/v1/campaigns/` | List phishing campaigns | Authenticated | None | `List[CampaignOut]` |
| `POST` | `/api/v1/campaigns/` | Create campaign | Admin Only | `CampaignCreate` | `CampaignOut` |
| `GET` | `/api/v1/campaigns/{id}` | Campaign report & details | Authenticated | Path param | `CampaignDetail` |
| `POST` | `/api/v1/campaigns/{id}/launch` | Launch internal simulation | Admin Only | Path param | `{message}` |
| `POST` | `/api/v1/campaigns/{id}/events` | Record telemetry event | Internal Telemetry | `SimulationEventCreate` | `SimulationEventOut` |
| `GET` | `/api/v1/scenarios/` | List vishing scenarios | Authenticated | None | `List[VishingScenarioOut]` |
| `POST` | `/api/v1/scenarios/{id}/attempt` | Submit scenario choice | Authenticated | `PretextingAssessmentCreate` | `PretextingAssessmentOut` |
| `GET` | `/api/v1/scenarios/metrics/calculator` | Department vulnerability calculator | Authenticated | None | `CalculatorMetrics` |
| `GET` | `/api/v1/training/modules` | List training modules | Authenticated | None | `List[TrainingModuleOut]` |
| `POST` | `/api/v1/training/modules/{id}/complete` | Mark module completed | Authenticated | Path param | `{message}` |
| `GET` | `/api/v1/training/quiz/questions` | 5-question assessment | Authenticated | None | `List[QuizQuestionOut]` |
| `POST` | `/api/v1/training/quiz/submit` | Submit quiz answers | Authenticated | `QuizResultCreate` | `QuizResultOut` |
| `GET` | `/api/v1/training/progress` | Learning progress metrics | Authenticated | None | `TrainingProgressOut` |
| `GET` | `/api/v1/training/comparison` | Pre vs. Post training comparison | Authenticated | None | `ComparisonAnalyticsOut` |
| `GET` | `/api/v1/analytics/risk-model` | 4-factor risk model summary | Authenticated | None | `RiskModelSummary` |
| `GET` | `/api/v1/analytics/overview` | Admin dashboard KPIs | Authenticated | None | `OverviewKPIs` |
| `GET` | `/api/v1/analytics/department-matrix` | Department vulnerability matrix | Authenticated | None | `List[DepartmentMatrixItem]` |
| `GET` | `/api/v1/reports/filtered` | Filtered event logs | Admin Only | Query filters | `FilteredReportsOut` |
| `GET` | `/api/v1/reports/export/csv` | Download RFC-4180 CSV report | Admin Only | Query filters | `text/csv` stream |
| `GET` | `/api/v1/reports/export/pdf-summary` | Executive PDF certification data | Admin Only | None | `PDFSummaryOut` |
| `GET` | `/api/v1/reports/audit-logs` | Immutable audit trails | Admin Only | Pagination | `List[AuditLogOut]` |
| `GET` | `/api/v1/health` | Health & system readiness | Public | None | `HealthOut` |
