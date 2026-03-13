import base64
import re
from datetime import datetime, timedelta
from typing import Optional

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

from models import EmailMessage


# Labels to skip (non-deadline content)
SKIP_LABELS = {"SPAM", "TRASH", "CATEGORY_PROMOTIONS", "CATEGORY_SOCIAL"}


def build_gmail_service(access_token: str, refresh_token: str, client_id: str, client_secret: str):
    creds = Credentials(
        token=access_token,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=client_id,
        client_secret=client_secret,
        scopes=["https://www.googleapis.com/auth/gmail.readonly"],
    )
    return build("gmail", "v1", credentials=creds)


def fetch_emails(
    service,
    max_results: int = 100,
    after_date: Optional[datetime] = None,
    page_token: Optional[str] = None,
    last_email_id: Optional[str] = None,
) -> tuple[list[EmailMessage], Optional[str]]:
    """Fetch emails from Gmail, returns (messages, next_page_token)."""
    query_parts = []

    if after_date:
        query_parts.append(f"after:{after_date.strftime('%Y/%m/%d')}")
    else:
        # Default: last 90 days
        ninety_days_ago = datetime.now() - timedelta(days=90)
        query_parts.append(f"after:{ninety_days_ago.strftime('%Y/%m/%d')}")

    query = " ".join(query_parts) if query_parts else None

    result = (
        service.users()
        .messages()
        .list(
            userId="me",
            q=query,
            maxResults=max_results,
            pageToken=page_token,
        )
        .execute()
    )

    message_refs = result.get("messages", [])
    next_page_token = result.get("nextPageToken")

    emails: list[EmailMessage] = []

    for ref in message_refs:
        # If we've seen this email before (incremental sync), stop
        if last_email_id and ref["id"] == last_email_id:
            return emails, None

        msg = (
            service.users()
            .messages()
            .get(userId="me", id=ref["id"], format="full")
            .execute()
        )

        label_ids = set(msg.get("labelIds", []))
        # Skip spam, trash, promotions, social
        if label_ids & SKIP_LABELS:
            continue

        email = parse_email_message(msg)
        if email:
            emails.append(email)

    return emails, next_page_token


def parse_email_message(msg: dict) -> Optional[EmailMessage]:
    """Parse a Gmail API message into our EmailMessage model."""
    headers = {h["name"].lower(): h["value"] for h in msg.get("payload", {}).get("headers", [])}

    subject = headers.get("subject", "")
    sender = headers.get("from", "")
    date = headers.get("date", "")

    body_text = extract_body(msg.get("payload", {}))

    # Limit body to 4000 chars for AI processing
    if len(body_text) > 4000:
        body_text = body_text[:4000]

    return EmailMessage(
        id=msg["id"],
        thread_id=msg.get("threadId", ""),
        subject=subject,
        sender=sender,
        date=date,
        body_text=body_text,
        label_ids=msg.get("labelIds", []),
    )


def extract_body(payload: dict) -> str:
    """Extract plain text body from Gmail message payload."""
    if payload.get("mimeType") == "text/plain":
        data = payload.get("body", {}).get("data", "")
        if data:
            return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")

    parts = payload.get("parts", [])
    for part in parts:
        if part.get("mimeType") == "text/plain":
            data = part.get("body", {}).get("data", "")
            if data:
                return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
        # Recurse into nested parts
        if part.get("parts"):
            result = extract_body(part)
            if result:
                return result

    # Fallback: try HTML and strip tags
    for part in parts:
        if part.get("mimeType") == "text/html":
            data = part.get("body", {}).get("data", "")
            if data:
                html = base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
                return strip_html(html)

    return ""


def strip_html(html: str) -> str:
    """Basic HTML tag stripping."""
    clean = re.sub(r"<[^>]+>", " ", html)
    clean = re.sub(r"\s+", " ", clean)
    return clean.strip()


def scrub_pii(text: str) -> str:
    """Remove common PII patterns before sending to AI."""
    # Remove credit card numbers
    text = re.sub(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b", "[CARD]", text)
    # Remove SSN-like patterns
    text = re.sub(r"\b\d{3}-\d{2}-\d{4}\b", "[SSN]", text)
    # Remove phone numbers (Turkish and international)
    text = re.sub(r"\b\+?\d{1,3}[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b", "[PHONE]", text)
    return text
