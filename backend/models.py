from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings
from typing import Optional, Literal
from datetime import datetime


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_service_key: str = ""
    google_client_id: str = ""
    google_client_secret: str = ""
    gemini_api_key: str = ""
    jwt_secret: str = ""

    class Config:
        env_file = ".env"


class ScanRequest(BaseModel):
    email_account_id: str


class ScanResponse(BaseModel):
    scan_id: str
    status: str
    emails_scanned: int = 0
    deadlines_found: int = 0


class DeadlineExtraction(BaseModel):
    found: bool
    category: Optional[
        Literal[
            "finance", "application", "health", "legal",
            "subscription", "education", "shopping", "travel", "other"
        ]
    ] = None
    title: Optional[str] = None
    description: Optional[str] = None
    action_required: Optional[str] = None
    deadline_date: Optional[str] = None
    urgency: Optional[Literal["high", "medium", "low"]] = None
    is_recurring: Optional[bool] = None
    recurrence_pattern: Optional[str] = None


class EmailMessage(BaseModel):
    id: str
    thread_id: str
    subject: str = ""
    sender: str = ""
    date: str = ""
    body_text: str = ""
    label_ids: list[str] = []
