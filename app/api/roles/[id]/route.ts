import { route, readJson } from "@/lib/errors";
import { getRole, updateRole, deleteRole } from "@/lib/services/roles";
import { patchRoleSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req: Request, { params }: Ctx) => getRole((await params).id));

export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const patch = patchRoleSchema.parse(await readJson(req));
  return updateRole((await params).id, patch);
});

export const DELETE = route(async (_req: Request, { params }: Ctx) => deleteRole((await params).id));
