import json
import logging
from typing import Optional

import google.generativeai as genai

from models import DeadlineExtraction, EmailMessage

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Analyze this email. Does it contain ANY deadline, due date, expiration date, last date, or time-sensitive action? This could be anything: bill payment, subscription renewal, appointment, application deadline, contract expiry, return window, ticket purchase, insurance renewal, etc.

If yes, extract:
- category: finance|application|health|legal|subscription|education|shopping|travel|other
- title: short descriptive title
- description: brief description
- action_required: what the user needs to do
- deadline_date: ISO 8601 format
- urgency: high|medium|low
- is_recurring: boolean
- recurrence_pattern: monthly|quarterly|yearly (if recurring)

Respond in JSON only. If no deadline found, return {"found": false}.
Important: deadline_date MUST be in ISO 8601 format (e.g. 2026-03-15T23:59:00+03:00). If only a date is given without time, assume end of day (23:59).
"""


def configure_gemini(api_key: str):
    genai.configure(api_key=api_key)


def extract_deadline_from_email(email: EmailMessage) -> Optional[DeadlineExtraction]:
    """Send a single email to Gemini Flash for deadline extraction."""
    try:
        model = genai.GenerativeModel("gemini-2.0-flash")

        prompt = f"""
Subject: {email.subject}
From: {email.sender}
Date: {email.date}

Body:
{email.body_text}
"""
        response = model.generate_content(
            [
                {"role": "user", "parts": [{"text": SYSTEM_PROMPT}]},
                {"role": "model", "parts": [{"text": "I understand. Send me the email and I'll analyze it for deadlines, responding only in JSON."}]},
                {"role": "user", "parts": [{"text": prompt}]},
            ],
            generation_config=genai.GenerationConfig(
                temperature=0.1,
                max_output_tokens=512,
                response_mime_type="application/json",
            ),
        )

        text = response.text.strip()
        data = json.loads(text)

        extraction = DeadlineExtraction(**data)
        return extraction if extraction.found else None

    except json.JSONDecodeError as e:
        logger.warning(f"Failed to parse AI response for email {email.id}: {e}")
        return None
    except Exception as e:
        logger.error(f"AI extraction error for email {email.id}: {e}")
        return None


async def extract_deadlines_batch(
    emails: list[EmailMessage],
) -> list[tuple[EmailMessage, DeadlineExtraction]]:
    """Process a batch of emails and return those with deadlines."""
    results: list[tuple[EmailMessage, DeadlineExtraction]] = []

    for email in emails:
        extraction = extract_deadline_from_email(email)
        if extraction and extraction.found:
            results.append((email, extraction))

    return results
