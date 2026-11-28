import { db, fail } from "../supabase";
import { ApiError } from "../errors";
import { logEvent } from "./events";
import type { Candidate } from "../types";

type CandidateRow = {
  id: string;
  role_id: string;
  name: string;
  email: string;
  motivations: string;
  interview: Candidate["interview"];
  notes: string;
  ratings: Candidate["ratings"];
  reference_qs: string[] | null;
  reference_notes: string;
  reference_done: boolean;
  evaluation: Candidate["evaluation"];
  pitch: Candidate["pitch"];
  created_at: string;
};

export const toCandidate = (r: CandidateRow): Candidate => ({
  id: r.id,
  roleId: r.role_id,
  name: r.name,
  email: r.email,
  motivations: r.motivations,
  interview: r.interview ?? null,
  notes: r.notes,
  ratings: r.ratings ?? {},
  referenceQs: r.reference_qs ?? null,
  referenceNotes: r.reference_notes,
  referenceDone: r.reference_done,
  evaluation: r.evaluation ?? null,
  pitch: r.pitch ?? null,
  createdAt: r.created_at,
});

const COLUMN: Record<string, string> = {
  name: "name",
  email: "email",
  motivations: "motivations",
  interview: "interview",
  notes: "notes",
  ratings: "ratings",
  referenceQs: "reference_qs",
  referenceNotes: "reference_notes",
  referenceDone: "reference_done",
  evaluation: "evaluation",
  pitch: "pitch",
};

function toRow(p: Partial<Candidate>) {
  const row: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(COLUMN)) {
    const v = (p as Record<string, unknown>)[k];
    if (v !== undefined) row[col] = v;
  }
  return row;
}

export async function listCandidates(roleId: string): Promise<Candidate[]> {
  const { data, error } = await db().from("candidates").select("*").eq("role_id", roleId).order("created_at");
  if (error) fail(error);
  return (data as CandidateRow[]).map(toCandidate);
}

export async function listAllCandidates(): Promise<Candidate[]> {
  const { data, error } = await db().from("candidates").select("*");
  if (error) fail(error);
  return (data as CandidateRow[]).map(toCandidate);
}

export async function getCandidate(id: string): Promise<Candidate> {
  const { data, error } = await db().from("candidates").select("*").eq("id", id).maybeSingle();
  if (error) fail(error);
  if (!data) throw new ApiError(404, "Candidate not found");
  return toCandidate(data as CandidateRow);
}

export async function createCandidate(
  roleId: string,
  input: Partial<Candidate> & Pick<Candidate, "name">
): Promise<Candidate> {
  const { data, error } = await db()
    .from("candidates")
    .insert({ ...toRow(input), role_id: roleId })
    .select("*")
    .single();
  if (error) fail(error);
  const c = toCandidate(data as CandidateRow);
  await logEvent(roleId, c.id, "candidate_added", `Candidate added: ${c.name}`);
  return c;
}

export async function updateCandidate(id: string, patch: Partial<Candidate>): Promise<Candidate> {
  const row = toRow(patch);
  if (Object.keys(row).length === 0) return getCandidate(id);
  const { data, error } = await db().from("candidates").update(row).eq("id", id).select("*").maybeSingle();
  if (error) fail(error);
  if (!data) throw new ApiError(404, "Candidate not found");
  const c = toCandidate(data as CandidateRow);
  if (patch.referenceDone === true) await logEvent(c.roleId, c.id, "reference_completed", `Reference check completed for ${c.name}`);
  return c;
}

export async function deleteCandidate(id: string) {
  const { error } = await db().from("candidates").delete().eq("id", id);
  if (error) fail(error);
  return { ok: true };
}
