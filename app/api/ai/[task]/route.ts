import { z } from "zod";
import { ApiError, route, readJson } from "@/lib/errors";
import { runTask } from "@/lib/services/ai";
import { TASKS, type TaskName } from "@/lib/tasks";

export const maxDuration = 60;

const bodySchema = z.object({ roleId: z.string().optional(), candidateId: z.string().optional() });

// POST /api/ai/{scorecard|source|interview|reference|evaluate|compare|sell}
// Body: { roleId } or { candidateId }. Loads from Postgres, calls the LLM, saves, returns the updated entity.
export const POST = route(async (req: Request, { params }: { params: Promise<{ task: string }> }) => {
  const { task } = await params;
  if (!(task in TASKS)) throw new ApiError(404, `Unknown AI task: ${task}`);
  const ids = bodySchema.parse(await readJson(req));
  return runTask(task as TaskName, ids);
});
