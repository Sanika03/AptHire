import { route, readJson } from "@/lib/errors";
import { getRole } from "@/lib/services/roles";
import { listCandidates, createCandidate } from "@/lib/services/candidates";
import { createCandidateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req: Request, { params }: Ctx) => listCandidates((await params).id));

export const POST = route(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  await getRole(id); // 404 if the role doesn't exist
  const input = createCandidateSchema.parse(await readJson(req));
  return createCandidate(id, input);
});
