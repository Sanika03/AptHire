import { db } from "../supabase";
import type { AuditEvent } from "../types";

type EventRow = {
  id: string;
  role_id: string | null;
  candidate_id: string | null;
  type: string;
  detail: string;
  created_at: string;
};

const toEvent = (r: EventRow): AuditEvent => ({
  id: r.id,
  roleId: r.role_id,
  candidateId: r.candidate_id,
  type: r.type,
  detail: r.detail,
  createdAt: r.created_at,
});

/** Audit log write. Never throws: logging must not break the main action. */
export async function logEvent(roleId: string | null, candidateId: string | null, type: string, detail = "") {
  try {
    await db().from("events").insert({ role_id: roleId, candidate_id: candidateId, type, detail });
  } catch (e) {
    console.error("event log failed", e);
  }
}

export async function recentEvents(limit = 10): Promise<AuditEvent[]> {
  const { data } = await db().from("events").select("*").order("created_at", { ascending: false }).limit(limit);
  return (data ?? []).map(toEvent);
}
