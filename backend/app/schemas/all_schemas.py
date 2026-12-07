from typing import Optional, List, Any, Dict
from datetime import datetime
from pydantic import BaseModel, EmailStr

# --- Auth & User Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "employee"  # 'admin', 'employee', 'analyst'
    department_id: Optional[int] = None
    job_title: Optional[str] = "Staff Member"
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    department_id: Optional[int] = None
    job_title: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

class UserOut(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class SystemSettingsPayload(BaseModel):
    zero_credential_harvesting: bool = True
    authorized_domains_only: bool = True
    voice_synthesis_rate: str = "0.95"
    audit_retention_days: str = "90"


# --- Department Schemas ---
class DepartmentBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    risk_score: Optional[float] = 25.0

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    risk_score: Optional[float] = None

class DepartmentOut(DepartmentBase):
    id: int
    created_at: datetime
    updated_at: datetime
    employee_count: Optional[int] = 0

    class Config:
        from_attributes = True


# --- Email Template & Campaign Schemas ---
class EmailTemplateBase(BaseModel):
    title: str
    attack_vector: Optional[str] = "Credential Harvesting"
    difficulty: Optional[str] = "Medium"
    sender_name: str
    sender_email: str
    subject: str
    body_html: str
    indicators_of_compromise: Optional[str] = None
    landing_page_title: Optional[str] = "Security Verification Portal"

class EmailTemplateCreate(EmailTemplateBase):
    pass

class EmailTemplateOut(EmailTemplateBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class CampaignBase(BaseModel):
    name: str
    description: Optional[str] = None
    template_id: int
    target_department_id: Optional[int] = None
    status: Optional[str] = "active"

class CampaignCreate(CampaignBase):
    selected_employee_ids: Optional[List[int]] = None

class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    target_department_id: Optional[int] = None
    template_id: Optional[int] = None

class CampaignOut(CampaignBase):
    id: int
    scheduled_start: datetime
    completed_at: Optional[datetime] = None
    total_targets: int
    delivered_count: int
    opened_count: int = 0
    clicked_count: int
    reported_count: int
    created_at: datetime
    template_title: Optional[str] = None
    target_department_name: Optional[str] = None

    class Config:
        from_attributes = True

class SimulationEventCreate(BaseModel):
    campaign_id: int
    target_email: str
    event_type: str  # 'delivered', 'opened', 'clicked', 'reported'
    details: Optional[str] = None

class SimulationEventOut(BaseModel):
    id: int
    campaign_id: int
    user_id: Optional[int] = None
    target_email: str
    event_type: str
    ip_address: str
    user_agent: str
    details: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- Vishing & Pretexting Schemas ---
class VishingScenarioBase(BaseModel):
    title: str
    category: str
    caller_identity: str
    spoofed_number: Optional[str] = "+1 (800) 555-0199"
    difficulty: Optional[str] = "Medium"
    base_vulnerability_weight: Optional[int] = 25
    description: Optional[str] = None
    script_content: str
    audio_text: str
    correct_choice: Optional[str] = "C"
    evaluation_dimension: Optional[str] = "Impersonation Awareness"
    decision_tree_json: Optional[str] = None
    suspicious_cues_json: Optional[str] = None
    safe_countermeasures_json: Optional[str] = None

class VishingScenarioCreate(VishingScenarioBase):
    pass

class VishingScenarioOut(VishingScenarioBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class PretextingAssessmentCreate(BaseModel):
    scenario_id: Optional[int] = None
    selected_choice: str  # 'A', 'B', 'C', 'D' or 'defend', 'hesitate', 'yield'
    user_choice_letter: Optional[str] = None
    evaluation_dimension: Optional[str] = None
    detected_suspicion: Optional[bool] = False
    vulnerability_score: Optional[float] = 0.0
    feedback_notes: Optional[str] = None

class PretextingAssessmentOut(BaseModel):
    id: int
    scenario_id: int
    user_id: int
    selected_choice: str
    user_choice_letter: Optional[str] = None
    evaluation_dimension: Optional[str] = None
    detected_suspicion: bool
    vulnerability_score: float
    feedback_notes: Optional[str] = None
    completed_at: datetime
    scenario_title: Optional[str] = None
    scenario_category: Optional[str] = None
    user_full_name: Optional[str] = None
    department_name: Optional[str] = None

    class Config:
        from_attributes = True


# --- Training & Quiz Schemas ---
class TrainingModuleBase(BaseModel):
    title: str
    topic: str
    description: str
    content_markdown: str
    estimated_minutes: Optional[int] = 10
    order_index: Optional[int] = 1

class TrainingModuleCreate(TrainingModuleBase):
    pass

class TrainingModuleOut(TrainingModuleBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class QuizQuestionBase(BaseModel):
    module_id: Optional[int] = None
    question_text: str
    options_json: str
    correct_index: int
    explanation: str

class QuizQuestionCreate(QuizQuestionBase):
    pass

class QuizQuestionOut(QuizQuestionBase):
    id: int

    class Config:
        from_attributes = True

class QuizResultCreate(BaseModel):
    assessment_type: Optional[str] = "post_training"
    score: int
    total_questions: int
    answers_json: Optional[str] = None

class QuizResultOut(BaseModel):
    id: int
    user_id: int
    assessment_type: str
    score: int
    total_questions: int
    percentage: float
    passed: bool
    answers_json: Optional[str] = None
    completed_at: datetime
    user_full_name: Optional[str] = None
    department_name: Optional[str] = None

    class Config:
        from_attributes = True


class TrainingProgressOut(BaseModel):
    total_modules: int
    completed_modules_count: int
    progress_percentage: float
    completed_module_ids: List[int]
    latest_quiz_score: Optional[float] = None
    total_quizzes_taken: int
    areas_for_improvement: List[str]
    recommended_materials: List[Dict[str, Any]]


class DepartmentComparisonItem(BaseModel):
    department_name: str
    department_code: str
    pre_avg_score: float
    post_avg_score: float
    improvement_pct: float
    participants: int


class EmployeeProgressionItem(BaseModel):
    user_id: int
    full_name: str
    department: str
    pre_score: Optional[float] = None
    post_score: Optional[float] = None
    improvement_delta: Optional[float] = None
    modules_completed: int
    status: str


class ComparisonAnalyticsOut(BaseModel):
    pre_training_avg: float
    post_training_avg: float
    improvement_delta: float
    pre_pass_rate: float
    post_pass_rate: float
    total_pre_assessments: int
    total_post_assessments: int
    department_comparison: List[DepartmentComparisonItem]
    employee_progression: List[EmployeeProgressionItem]


# --- Analytics & Audit Schemas ---
class RiskAssessmentOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    department_id: Optional[int] = None
    phishing_risk: float
    vishing_risk: float
    knowledge_gap_risk: float
    overall_risk_score: float
    risk_tier: str
    assessment_date: datetime

    class Config:
        from_attributes = True

class AuditLogOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    details: Optional[str] = None
    ip_address: str
    created_at: datetime
    user_email: Optional[str] = None

    class Config:
        from_attributes = True
