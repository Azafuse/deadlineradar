import { CONFIG } from '../constants/config';
import { supabase } from './supabase';
import { Deadline, ScanHistory } from '../types';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function triggerScan(emailAccountId: string): Promise<ScanHistory> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${CONFIG.BACKEND_URL}/api/scan`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email_account_id: emailAccountId }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Scan failed' }));
    throw new Error(error.detail || 'Scan failed');
  }
  return res.json();
}

export async function fetchDeadlines(): Promise<Deadline[]> {
  const { data, error } = await supabase
    .from('deadlines')
    .select('*')
    .order('deadline_date', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function updateDeadlineStatus(
  id: string,
  status: Deadline['status']
): Promise<void> {
  const updates: Record<string, unknown> = { status };
  if (status === 'completed') {
    updates.completed_at = new Date().toISOString();
  }
  const { error } = await supabase.from('deadlines').update(updates).eq('id', id);
  if (error) throw error;
}

export async function snoozeDeadline(id: string, until: string): Promise<void> {
  const { error } = await supabase
    .from('deadlines')
    .update({ status: 'snoozed', snoozed_until: until })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteDeadline(id: string): Promise<void> {
  const { error } = await supabase.from('deadlines').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchEmailAccounts() {
  const { data, error } = await supabase.from('email_accounts').select('*');
  if (error) throw error;
  return data || [];
}

export async function fetchScanHistory(): Promise<ScanHistory[]> {
  const { data, error } = await supabase
    .from('scan_history')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data || [];
}
