export type DeadlineCategory =
  | 'finance'
  | 'application'
  | 'health'
  | 'legal'
  | 'subscription'
  | 'education'
  | 'shopping'
  | 'travel'
  | 'other';

export type DeadlineUrgency = 'high' | 'medium' | 'low';

export type DeadlineStatus = 'pending' | 'completed' | 'expired' | 'snoozed';

export type UserPlan = 'free' | 'pro';

export type EmailProvider = 'gmail' | 'outlook';

export type EmailAccountStatus = 'active' | 'expired' | 'error';

export type ScanStatus = 'running' | 'completed' | 'failed';

export interface User {
  id: string;
  email: string;
  plan: UserPlan;
  notification_prefs: NotificationPrefs;
  push_token: string | null;
  timezone: string;
  created_at: string;
}

export interface NotificationPrefs {
  enabled: boolean;
  daily_digest: boolean;
  digest_time: string; // "08:00"
  high_urgency: boolean;
  medium_urgency: boolean;
  low_urgency: boolean;
}

export interface EmailAccount {
  id: string;
  user_id: string;
  provider: EmailProvider;
  email_address: string;
  last_scan_at: string | null;
  last_email_id: string | null;
  status: EmailAccountStatus;
}

export interface Deadline {
  id: string;
  user_id: string;
  email_account_id: string;
  category: DeadlineCategory;
  title: string;
  description: string;
  action_required: string;
  deadline_date: string;
  urgency: DeadlineUrgency;
  status: DeadlineStatus;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  source_email_id: string;
  source_email_date: string;
  source_email_subject: string;
  source_email_from: string;
  snoozed_until: string | null;
  completed_at: string | null;
  notified_at: string[];
  raw_ai_response: Record<string, unknown>;
  created_at: string;
}

export interface ScanHistory {
  id: string;
  user_id: string;
  email_account_id: string;
  started_at: string;
  completed_at: string | null;
  emails_scanned: number;
  deadlines_found: number;
  ai_tokens_used: number;
  status: ScanStatus;
  error_message: string | null;
}

export interface AIDeadlineResponse {
  found: boolean;
  category?: DeadlineCategory;
  title?: string;
  description?: string;
  action_required?: string;
  deadline_date?: string;
  urgency?: DeadlineUrgency;
  is_recurring?: boolean;
  recurrence_pattern?: string;
}
