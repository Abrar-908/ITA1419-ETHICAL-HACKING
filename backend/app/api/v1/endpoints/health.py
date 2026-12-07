from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
from app.core.config import settings
from app.models.all_models import SystemSetting, User
from app.schemas.all_schemas import SystemSettingsPayload
from app.api.deps import get_current_active_user, require_admin, log_audit

router = APIRouter()

DEFAULT_SETTINGS = {
    "zero_credential_harvesting": "true",
    "authorized_domains_only": "true",
    "voice_synthesis_rate": "0.95",
    "audit_retention_days": "90",
}


@router.get("/health", summary="Service Health Check")
def health_check(db: Session = Depends(get_db)):
    """
    Verifies that the API server is operational and database connection is responsive.
    """
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    db_engine = "SQLite" if settings.DATABASE_URL.startswith("sqlite") else "PostgreSQL"

    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": db_status,
        "database_engine": db_engine,
        "mode": "production_simulation_environment"
    }


@router.get("/system/status", summary="System Module Status")
def system_status():
    """
    Returns the operational status of all three simulation and training modules.
    """
    return {
        "platform": settings.PROJECT_NAME,
        "modules": {
            "module_1_phishing": {
                "name": "Phishing Campaign Simulation",
                "status": "ready",
                "capabilities": ["Campaign Orchestration", "Department Targeting", "Click & Report Telemetry"]
            },
            "module_2_vishing_pretexting": {
                "name": "Pretexting & Vishing Scenario Engine",
                "status": "ready",
                "capabilities": ["Branching Dialog", "Voice Synthesis Playback", "Behavioral Scoring"]
            },
            "module_3_awareness_training": {
                "name": "Awareness Training & Countermeasures",
                "status": "ready",
                "capabilities": ["5-Question Assessment", "URL Inspector", "SPF/DKIM Visualizer", "Safe Login Demo"]
            }
        },
        "compliance": {
            "zero_credential_harvesting": True,
            "authorized_testing_only": True,
            "immutable_audit_logging": True
        }
    }


@router.get("/system/settings", response_model=SystemSettingsPayload, summary="Get Platform Governance Settings")
def get_system_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    rows = {r.key: r.value for r in db.query(SystemSetting).all()}
    return SystemSettingsPayload(
        zero_credential_harvesting=(rows.get("zero_credential_harvesting", DEFAULT_SETTINGS["zero_credential_harvesting"]).lower() == "true"),
        authorized_domains_only=(rows.get("authorized_domains_only", DEFAULT_SETTINGS["authorized_domains_only"]).lower() == "true"),
        voice_synthesis_rate=rows.get("voice_synthesis_rate", DEFAULT_SETTINGS["voice_synthesis_rate"]),
        audit_retention_days=rows.get("audit_retention_days", DEFAULT_SETTINGS["audit_retention_days"]),
    )


@router.put("/system/settings", response_model=SystemSettingsPayload, summary="Update Platform Governance Settings")
def update_system_settings(
    payload: SystemSettingsPayload,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    updates = {
        "zero_credential_harvesting": "true" if payload.zero_credential_harvesting else "false",
        "authorized_domains_only": "true" if payload.authorized_domains_only else "false",
        "voice_synthesis_rate": str(payload.voice_synthesis_rate),
        "audit_retention_days": str(payload.audit_retention_days),
    }
    for k, v in updates.items():
        row = db.query(SystemSetting).filter(SystemSetting.key == k).first()
        if row:
            row.value = v
        else:
            db.add(SystemSetting(key=k, value=v))
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="SETTINGS_UPDATED",
        entity_type="SystemSetting",
        details=f"Updated platform governance settings (voice_rate={payload.voice_synthesis_rate}, retention={payload.audit_retention_days}d)"
    )
    return payload
