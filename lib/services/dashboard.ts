import { listRoles } from "./roles";
import { listAllCandidates } from "./candidates";
import { recentEvents } from "./events";
import { isRated } from "../utils";
import type { DashboardData } from "../types";

/** Chairman view: every role, its progress, and the audit trail. */
export async function getDashboard(): Promise<DashboardData> {
  const [roles, candidates, events] = await Promise.all([listRoles(), listAllCandidates(), recentEvents(12)]);
  return {
    events,
    roles: roles.map((role) => {
      const cands = candidates.filter((c) => c.roleId === role.id);
      return {
        ...role,
        stats: {
          candidates: cands.length,
          rated: cands.filter((c) => isRated(role, c)).length,
          referenced: cands.filter((c) => c.referenceDone).length,
          evaluated: cands.filter((c) => c.evaluation).length,
        },
      };
    }),
  };
}
