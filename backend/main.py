import logging
import uuid
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from jose import jwt, JWTError
from supabase import create_client, Client

from models import Settings, ScanRequest, ScanResponse
from gmail_service import build_gmail_service, fetch_emails, scrub_pii
from ai_service import configure_gemini, extract_deadlines_batch

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = Settings()
app = FastAPI(title="DeadlineRadar API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini on startup
configure_gemini(settings.gemini_api_key)


def get_supabase() -> Client:
    return create_client(settings.supabase_url, settings.supabase_service_key)


async def get_current_user_id(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing auth token")

    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "deadlineradar-backend"}


@app.post("/api/scan", response_model=ScanResponse)
async def scan_emails(
    request: ScanRequest,
    user_id: str = Depends(get_current_user_id),
):
    db = get_supabase()

    # Get email account
    result = db.table("email_accounts").select("*").eq("id", request.email_account_id).eq("user_id", user_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Email account not found")

    account = result.data
    if account["status"] != "active":
        raise HTTPException(status_code=400, detail="Email account is not active")

    # Create scan record
    scan_id = str(uuid.uuid4())
    db.table("scan_history").insert({
        "id": scan_id,
        "user_id": user_id,
        "email_account_id": request.email_account_id,
        "started_at": datetime.utcnow().isoformat(),
        "status": "running",
        "emails_scanned": 0,
        "deadlines_found": 0,
        "ai_tokens_used": 0,
    }).execute()

    try:
        # Build Gmail service
        # Decrypt refresh token (in production, use Supabase Vault)
        refresh_token = account.get("refresh_token", "")

        service = build_gmail_service(
            access_token="",  # Will be refreshed via refresh_token
            refresh_token=refresh_token,
            client_id=settings.google_client_id,
            client_secret=settings.google_client_secret,
        )

        # Fetch emails
        last_email_id = account.get("last_email_id")
        emails, _ = fetch_emails(
            service,
            max_results=100,
            last_email_id=last_email_id,
        )

        logger.info(f"Fetched {len(emails)} emails for user {user_id}")

        # Scrub PII from email bodies
        for email in emails:
            email.body_text = scrub_pii(email.body_text)

        # Process with AI in batches
        total_deadlines = 0
        batch_size = 10

        for i in range(0, len(emails), batch_size):
            batch = emails[i : i + batch_size]
            results = await extract_deadlines_batch(batch)

            for email, extraction in results:
                # Check for duplicates
                existing = db.table("deadlines").select("id").eq("user_id", user_id).eq("source_email_id", email.id).execute()
                if existing.data:
                    continue

                # Insert deadline
                db.table("deadlines").insert({
                    "id": str(uuid.uuid4()),
                    "user_id": user_id,
                    "email_account_id": request.email_account_id,
                    "category": extraction.category,
                    "title": extraction.title,
                    "description": extraction.description or "",
                    "action_required": extraction.action_required or "",
                    "deadline_date": extraction.deadline_date,
                    "urgency": extraction.urgency or "medium",
                    "status": "pending",
                    "is_recurring": extraction.is_recurring or False,
                    "recurrence_pattern": extraction.recurrence_pattern,
                    "source_email_id": email.id,
                    "source_email_date": email.date,
                    "source_email_subject": email.subject,
                    "source_email_from": email.sender,
                    "raw_ai_response": extraction.model_dump(),
                    "created_at": datetime.utcnow().isoformat(),
                }).execute()

                total_deadlines += 1

        # Update scan record
        db.table("scan_history").update({
            "completed_at": datetime.utcnow().isoformat(),
            "status": "completed",
            "emails_scanned": len(emails),
            "deadlines_found": total_deadlines,
        }).eq("id", scan_id).execute()

        # Update last scanned email
        if emails:
            db.table("email_accounts").update({
                "last_scan_at": datetime.utcnow().isoformat(),
                "last_email_id": emails[0].id,
            }).eq("id", request.email_account_id).execute()

        return ScanResponse(
            scan_id=scan_id,
            status="completed",
            emails_scanned=len(emails),
            deadlines_found=total_deadlines,
        )

    except Exception as e:
        logger.error(f"Scan failed: {e}")
        db.table("scan_history").update({
            "completed_at": datetime.utcnow().isoformat(),
            "status": "failed",
            "error_message": str(e),
        }).eq("id", scan_id).execute()

        raise HTTPException(status_code=500, detail=f"Scan failed: {str(e)}")


@app.get("/api/scan/{scan_id}")
async def get_scan_status(
    scan_id: str,
    user_id: str = Depends(get_current_user_id),
):
    db = get_supabase()
    result = db.table("scan_history").select("*").eq("id", scan_id).eq("user_id", user_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Scan not found")
    return result.data
