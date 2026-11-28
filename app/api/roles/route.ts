import { route, readJson } from "@/lib/errors";
import { listRoles } from "@/lib/services/roles";
import { createRoleWithScorecard } from "@/lib/services/ai";
import { createRoleSchema } from "@/lib/validation";

export const maxDuration = 60;

// GET /api/roles -> all roles
export const GET = route(async () => listRoles());

// POST /api/roles -> create a role; AI drafts the scorecard
export const POST = route(async (req: Request) => {
  const input = createRoleSchema.parse(await readJson(req));
  return createRoleWithScorecard(input);
});
