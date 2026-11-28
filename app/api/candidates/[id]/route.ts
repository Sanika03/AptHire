import { route, readJson } from "@/lib/errors";
import { getCandidate, updateCandidate, deleteCandidate } from "@/lib/services/candidates";
import { patchCandidateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req: Request, { params }: Ctx) => getCandidate((await params).id));

export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const patch = patchCandidateSchema.parse(await readJson(req));
  return updateCandidate((await params).id, patch);
});

export const DELETE = route(async (_req: Request, { params }: Ctx) => deleteCandidate((await params).id));
