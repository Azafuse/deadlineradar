import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

interface Deadline {
  id: string;
  user_id: string;
  title: string;
  deadline_date: string;
  urgency: "high" | "medium" | "low";
  notified_at: string[];
}

interface User {
  id: string;
  push_token: string | null;
  notification_prefs: {
    enabled: boolean;
    high_urgency: boolean;
    medium_urgency: boolean;
    low_urgency: boolean;
  };
}

serve(async (_req) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    const now = new Date();

    // Fetch pending deadlines coming up
    const { data: deadlines, error } = await supabase
      .from("deadlines")
      .select("*")
      .eq("status", "pending")
      .gte("deadline_date", now.toISOString())
      .order("deadline_date", { ascending: true });

    if (error) throw error;

    const notifications: { to: string; title: string; body: string }[] = [];

    for (const deadline of (deadlines || []) as Deadline[]) {
      const deadlineTime = new Date(deadline.deadline_date).getTime();
      const diff = deadlineTime - now.getTime();
      const hoursUntil = diff / (1000 * 60 * 60);

      // Determine if we should notify
      let shouldNotify = false;
      let notifMessage = "";

      if (deadline.urgency === "high") {
        if (hoursUntil <= 0.5 && hoursUntil > 0) {
          shouldNotify = true;
          notifMessage = "30 minutes left!";
        } else if (hoursUntil <= 3 && hoursUntil > 2.5) {
          shouldNotify = true;
          notifMessage = "3 hours left";
        } else if (hoursUntil <= 24 && hoursUntil > 23) {
          shouldNotify = true;
          notifMessage = "1 day left";
        }
      } else if (deadline.urgency === "medium") {
        if (hoursUntil <= 3 && hoursUntil > 2.5) {
          shouldNotify = true;
          notifMessage = "3 hours left";
        } else if (hoursUntil <= 24 && hoursUntil > 23) {
          shouldNotify = true;
          notifMessage = "1 day left";
        }
      } else {
        if (hoursUntil <= 24 && hoursUntil > 23) {
          shouldNotify = true;
          notifMessage = "1 day left";
        }
      }

      if (!shouldNotify) continue;

      // Check if already notified at this interval
      const notifiedKey = `${Math.round(hoursUntil)}h`;
      if (deadline.notified_at?.some((n: string) => n.includes(notifiedKey))) {
        continue;
      }

      // Get user push token
      const { data: user } = await supabase
        .from("users")
        .select("push_token, notification_prefs")
        .eq("id", deadline.user_id)
        .single();

      if (!user?.push_token || !user.notification_prefs?.enabled) continue;

      // Check urgency preference
      const prefs = user.notification_prefs;
      if (deadline.urgency === "high" && !prefs.high_urgency) continue;
      if (deadline.urgency === "medium" && !prefs.medium_urgency) continue;
      if (deadline.urgency === "low" && !prefs.low_urgency) continue;

      notifications.push({
        to: user.push_token,
        title: `⏰ ${deadline.title}`,
        body: `${notifMessage} — ${deadline.title}`,
      });

      // Mark as notified
      await supabase
        .from("deadlines")
        .update({
          notified_at: [...(deadline.notified_at || []), `${now.toISOString()}_${notifiedKey}`],
        })
        .eq("id", deadline.id);
    }

    // Send push notifications via Expo
    if (notifications.length > 0) {
      await fetch(EXPO_PUSH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notifications),
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        notifications_sent: notifications.length,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
