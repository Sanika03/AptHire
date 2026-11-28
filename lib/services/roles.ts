import { db, fail } from "../supabase";
import { ApiError } from "../errors";
import { logEvent } from "./events";
import type { Role } from "../types";

type RoleRow = {
  id: string;
  title: string;
  category: Role["category"];
  department: string;
  mission: string;
  outcomes: Role["outcomes"];
  competencies: Role["competencies"];
  approved: boolean;
  source: Role["source"];
  comparison: Role["comparison"];
  created_at: string;
};

export const toRole = (r: RoleRow): Role => ({
  id: r.id,
  title: r.title,
  category: r.category,
  department: r.department,
  mission: r.mission,
  outcomes: r.outcomes ?? [],
  competencies: r.competencies ?? [],
  approved: r.approved,
  source: r.source ?? null,
  comparison: r.comparison ?? null,
  createdAt: r.created_at,
});

/** camelCase patch -> snake_case columns (only keys present). */
function toRow(p: Partial<Role>) {
  const row: Record<string, unknown> = {};
  for (const k of ["title", "category", "department", "mission", "outcomes", "competencies", "approved", "source", "comparison"] as const) {
    if (p[k] !== undefined) row[k] = p[k];
  }
  return row;
}

export async function listRoles(): Promise<Role[]> {
  const { data, error } = await db().from("roles").select("*").order("created_at", { ascending: false });
  if (error) fail(error);
  return (data as RoleRow[]).map(toRole);
}

export async function getRole(id: string): Promise<Role> {
  const { data, error } = await db().from("roles").select("*").eq("id", id).maybeSingle();
  if (error) fail(error);
  if (!data) throw new ApiError(404, "Role not found");
  return toRole(data as RoleRow);
}

export async function createRole(
  input: Pick<Role, "title" | "category" | "department" | "mission" | "outcomes" | "competencies"> & { approved?: boolean }
): Promise<Role> {
  const { data, error } = await db().from("roles").insert(toRow(input)).select("*").single();
  if (error) fail(error);
  const role = toRole(data as RoleRow);
  await logEvent(role.id, null, "role_created", `Role created: ${role.title}`);
  return role;
}

export async function updateRole(id: string, patch: Partial<Role>): Promise<Role> {
  const row = toRow(patch);
  if (Object.keys(row).length === 0) return getRole(id);
  const { data, error } = await db().from("roles").update(row).eq("id", id).select("*").maybeSingle();
  if (error) fail(error);
  if (!data) throw new ApiError(404, "Role not found");
  const role = toRole(data as RoleRow);
  if (patch.approved === true) await logEvent(id, null, "scorecard_approved", `Scorecard approved for ${role.title}`);
  return role;
}

export async function deleteRole(id: string) {
  const { error } = await db().from("roles").delete().eq("id", id);
  if (error) fail(error);
  return { ok: true };
}
