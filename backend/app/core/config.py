import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent
ROOT_DIR = BASE_DIR.parent


def _normalize_database_url(url: str) -> str:
    url = url.strip().strip("'\"")
    # Render and Heroku sometimes provide postgres:// which SQLAlchemy 2.0 requires as postgresql://
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


class Settings(BaseSettings):
    PROJECT_NAME: str = "AWARENESS.IO"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "awareness-io-super-secret-jwt-key-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    CORS_ORIGINS: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000,http://localhost:4173,http://127.0.0.1:4173",
    )

    # Supports Neon PostgreSQL (.env.local / .env) or SQLite fallback
    DATABASE_URL: str = _normalize_database_url(
        os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR.as_posix()}/awareness.db")
    )
    DATABASE_URL_UNPOOLED: str = _normalize_database_url(
        os.getenv("DATABASE_URL_UNPOOLED", "")
    )

    model_config = SettingsConfigDict(
        env_file=[
            str(ROOT_DIR / ".env.local"),
            str(ROOT_DIR / ".env"),
            str(BASE_DIR / ".env"),
        ],
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
settings.DATABASE_URL = _normalize_database_url(settings.DATABASE_URL)
if settings.DATABASE_URL_UNPOOLED:
    settings.DATABASE_URL_UNPOOLED = _normalize_database_url(settings.DATABASE_URL_UNPOOLED)
