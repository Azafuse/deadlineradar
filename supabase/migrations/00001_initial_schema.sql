-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE user_plan AS ENUM ('free', 'pro');
CREATE TYPE email_provider AS ENUM ('gmail', 'outlook');
CREATE TYPE email_account_status AS ENUM ('active', 'expired', 'error');
CREATE TYPE deadline_category AS ENUM (
  'finance', 'application', 'health', 'legal',
  'subscription', 'education', 'shopping', 'travel', 'other'
);
CREATE TYPE deadline_urgency AS ENUM ('high', 'medium', 'low');
CREATE TYPE deadline_status AS ENUM ('pending', 'completed', 'expired', 'snoozed');
CREATE TYPE scan_status AS ENUM ('running', 'completed', 'failed');

-- Users table
CREATE TABLE users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  plan user_plan NOT NULL DEFAULT 'free',
  notification_prefs jsonb NOT NULL DEFAULT '{"enabled": true, "daily_digest": true, "digest_time": "08:00", "high_urgency": true, "medium_urgency": true, "low_urgency": true}',
  push_token text,
  timezone text NOT NULL DEFAULT 'Europe/Istanbul',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Email accounts
CREATE TABLE email_accounts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider email_provider NOT NULL DEFAULT 'gmail',
  email_address text NOT NULL,
  refresh_token text,
  last_scan_at timestamptz,
  last_email_id text,
  status email_account_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Deadlines
CREATE TABLE deadlines (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_account_id uuid NOT NULL REFERENCES email_accounts(id) ON DELETE CASCADE,
  category deadline_category NOT NULL DEFAULT 'other',
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  action_required text NOT NULL DEFAULT '',
  deadline_date timestamptz NOT NULL,
  urgency deadline_urgency NOT NULL DEFAULT 'medium',
  status deadline_status NOT NULL DEFAULT 'pending',
  is_recurring boolean NOT NULL DEFAULT false,
  recurrence_pattern text,
  source_email_id text NOT NULL,
  source_email_date timestamptz,
  source_email_subject text NOT NULL DEFAULT '',
  source_email_from text NOT NULL DEFAULT '',
  snoozed_until timestamptz,
  completed_at timestamptz,
  notified_at timestamptz[] DEFAULT '{}',
  raw_ai_response jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Scan history
CREATE TABLE scan_history (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_account_id uuid NOT NULL REFERENCES email_accounts(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  emails_scanned int NOT NULL DEFAULT 0,
  deadlines_found int NOT NULL DEFAULT 0,
  ai_tokens_used int NOT NULL DEFAULT 0,
  status scan_status NOT NULL DEFAULT 'running',
  error_message text
);

-- Indexes
CREATE INDEX idx_deadlines_user_id ON deadlines(user_id);
CREATE INDEX idx_deadlines_status ON deadlines(status);
CREATE INDEX idx_deadlines_deadline_date ON deadlines(deadline_date);
CREATE INDEX idx_deadlines_category ON deadlines(category);
CREATE INDEX idx_deadlines_source_email ON deadlines(user_id, source_email_id);
CREATE INDEX idx_email_accounts_user ON email_accounts(user_id);
CREATE INDEX idx_scan_history_user ON scan_history(user_id);

-- RLS Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_history ENABLE ROW LEVEL SECURITY;

-- Users: can only read/update own row
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Email accounts: own accounts only
CREATE POLICY "Users can view own email accounts" ON email_accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own email accounts" ON email_accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own email accounts" ON email_accounts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own email accounts" ON email_accounts FOR DELETE USING (auth.uid() = user_id);

-- Deadlines: own deadlines only
CREATE POLICY "Users can view own deadlines" ON deadlines FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own deadlines" ON deadlines FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own deadlines" ON deadlines FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own deadlines" ON deadlines FOR DELETE USING (auth.uid() = user_id);

-- Scan history: own scans only
CREATE POLICY "Users can view own scans" ON scan_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scans" ON scan_history FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to auto-expire deadlines
CREATE OR REPLACE FUNCTION expire_past_deadlines()
RETURNS void AS $$
BEGIN
  UPDATE deadlines
  SET status = 'expired'
  WHERE status = 'pending'
    AND deadline_date < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- CRON: expire deadlines every hour
SELECT cron.schedule(
  'expire-deadlines',
  '0 * * * *',
  $$SELECT expire_past_deadlines()$$
);
