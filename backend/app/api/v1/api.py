from fastapi import APIRouter
from app.api.v1.endpoints import (
    health,
    auth,
    users,
    departments,
    campaigns,
    scenarios,
    training,
    analytics,
    reports
)

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health & System"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication & Access"])
api_router.include_router(users.router, prefix="/users", tags=["Users & Employee Management"])
api_router.include_router(departments.router, prefix="/departments", tags=["Departments"])
api_router.include_router(campaigns.router, prefix="/campaigns", tags=["Phishing Campaigns"])
api_router.include_router(scenarios.router, prefix="/scenarios", tags=["Vishing & Pretexting"])
api_router.include_router(training.router, prefix="/training", tags=["Awareness Training"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Risk Analytics"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports & Audit"])
