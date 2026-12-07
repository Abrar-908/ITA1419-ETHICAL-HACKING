from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, Float, Text, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from app.core.database import Base

# 1. Users Table
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="employee", nullable=False)  # 'admin', 'employee', 'analyst'
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    job_title = Column(String(100), default="Staff Member")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    department = relationship("Department", back_populates="users")
    simulation_events = relationship("SimulationEvent", back_populates="user")
    pretexting_assessments = relationship("PretextingAssessment", back_populates="user")
    quiz_results = relationship("QuizResult", back_populates="user")
    risk_assessments = relationship("RiskAssessment", back_populates="user")
    audit_logs = relationship("AuditLog", back_populates="user")


# 2. Departments Table
class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    code = Column(String(20), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    risk_score = Column(Float, default=25.0)  # 0 to 100
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    users = relationship("User", back_populates="department")
    campaigns = relationship("Campaign", back_populates="target_department")
    risk_assessments = relationship("RiskAssessment", back_populates="department")


# 3. Email Templates Table
class EmailTemplate(Base):
    __tablename__ = "email_templates"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    attack_vector = Column(String(100), default="Credential Harvesting")
    difficulty = Column(String(20), default="Medium")  # Easy, Medium, Hard
    sender_name = Column(String(100), nullable=False)
    sender_email = Column(String(255), nullable=False)
    subject = Column(String(255), nullable=False)
    body_html = Column(Text, nullable=False)
    indicators_of_compromise = Column(Text, nullable=True)
    landing_page_title = Column(String(200), default="Security Verification Portal")
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    campaigns = relationship("Campaign", back_populates="template")


# 4. Campaigns Table
class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    template_id = Column(Integer, ForeignKey("email_templates.id"), nullable=False)
    target_department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)  # Null = All departments
    status = Column(String(50), default="draft")  # draft, scheduled, active, completed
    scheduled_start = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    total_targets = Column(Integer, default=0)
    delivered_count = Column(Integer, default=0)
    opened_count = Column(Integer, default=0)
    clicked_count = Column(Integer, default=0)
    reported_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    template = relationship("EmailTemplate", back_populates="campaigns")
    target_department = relationship("Department", back_populates="campaigns")
    events = relationship("SimulationEvent", back_populates="campaign", cascade="all, delete-orphan")


# 5. Simulation Events Table
class SimulationEvent(Base):
    __tablename__ = "simulation_events"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    target_email = Column(String(255), nullable=False)
    event_type = Column(String(50), nullable=False)  # 'delivered', 'opened', 'clicked', 'reported'
    ip_address = Column(String(50), default="10.0.4.12")
    user_agent = Column(String(255), default="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AwarenessSimulation/1.0")
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    campaign = relationship("Campaign", back_populates="events")
    user = relationship("User", back_populates="simulation_events")


# 6. Vishing Scenarios Table
class VishingScenario(Base):
    __tablename__ = "vishing_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False)  # IT Support MFA Verification, Bank Account Verification, etc.
    caller_identity = Column(String(100), nullable=False)
    spoofed_number = Column(String(50), default="+1 (800) 555-0199")
    difficulty = Column(String(20), default="Medium")
    base_vulnerability_weight = Column(Integer, default=25)
    description = Column(Text, nullable=True)
    script_content = Column(Text, nullable=False)
    audio_text = Column(Text, nullable=False)
    correct_choice = Column(String(10), default="C")
    evaluation_dimension = Column(String(100), default="Impersonation Awareness")
    decision_tree_json = Column(Text, nullable=True)  # JSON holding 4 choices A, B, C, D with text, score, is_correct, explanation
    suspicious_cues_json = Column(Text, nullable=True)
    safe_countermeasures_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    assessments = relationship("PretextingAssessment", back_populates="scenario")


# 7. Pretexting Assessments Table
class PretextingAssessment(Base):
    __tablename__ = "pretexting_assessments"

    id = Column(Integer, primary_key=True, index=True)
    scenario_id = Column(Integer, ForeignKey("vishing_scenarios.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    selected_choice = Column(String(50), nullable=False)  # 'A', 'B', 'C', 'D' or 'defend', 'hesitate', 'yield'
    user_choice_letter = Column(String(10), nullable=True)  # 'A', 'B', 'C', 'D'
    evaluation_dimension = Column(String(100), nullable=True)
    detected_suspicion = Column(Boolean, default=False)
    vulnerability_score = Column(Float, default=0.0)  # 0 to 100
    feedback_notes = Column(Text, nullable=True)
    completed_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    scenario = relationship("VishingScenario", back_populates="assessments")
    user = relationship("User", back_populates="pretexting_assessments")


# 8. Training Modules Table
class TrainingModule(Base):
    __tablename__ = "training_modules"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    topic = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    content_markdown = Column(Text, nullable=False)
    estimated_minutes = Column(Integer, default=10)
    order_index = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    questions = relationship("QuizQuestion", back_populates="module")


# 9. Quiz Questions Table
class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("training_modules.id"), nullable=True)
    question_text = Column(Text, nullable=False)
    options_json = Column(Text, nullable=False)  # JSON array of strings
    correct_index = Column(Integer, nullable=False)
    explanation = Column(Text, nullable=False)

    # Relationships
    module = relationship("TrainingModule", back_populates="questions")


# 10. Quiz Results Table
class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assessment_type = Column(String(50), default="post_training")  # 'pre_training', 'post_training', 'quarterly'
    score = Column(Integer, nullable=False)
    total_questions = Column(Integer, default=5)
    percentage = Column(Float, default=0.0)
    passed = Column(Boolean, default=True)
    answers_json = Column(Text, nullable=True)
    completed_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="quiz_results")


# 11. Risk Assessments Table
class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    phishing_risk = Column(Float, default=20.0)
    vishing_risk = Column(Float, default=20.0)
    knowledge_gap_risk = Column(Float, default=20.0)
    overall_risk_score = Column(Float, default=20.0)  # 0 to 100
    risk_tier = Column(String(20), default="low")  # 'low', 'medium', 'high', 'critical'
    notes = Column(Text, nullable=True)
    assessment_date = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="risk_assessments")
    department = relationship("Department", back_populates="risk_assessments")


# 12. Audit Logs Table
class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(100), nullable=False)
    entity_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String(50), default="127.0.0.1")
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="audit_logs")


# 13. Platform Settings Table
class SystemSetting(Base):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True, nullable=False)
    value = Column(String(255), nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
