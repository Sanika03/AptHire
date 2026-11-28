import { ApiError } from "../errors";
import { callLLM } from "../llm";
import { TASKS, buildUserPrompt, type TaskName } from "../tasks";
import { labeledRatings, avgRating, scorecardOf } from "../utils";
import { getRole, updateRole, createRole } from "./roles";
import { getCandidate, listCandidates, updateCandidate } from "./candidates";
import { logEvent } from "./events";
import type { Candidate, Evaluation, Role } from "../types";

async function generate<T>(task: TaskName, input: unknown) {
  return (await callLLM(buildUserPrompt(task, input), TASKS[task].schema)) as T;
}

type Scorecard = Pick<Role, "mission" | "outcomes" | "competencies">;

/** Create a new role; the LLM drafts the scorecard from the user's partial input. */
export async function createRoleWithScorecard(input: {
  title: string;
  category: Role["category"];
  department: string;
  outcomes: string[];
  competencies: string[];
}) {
  const sc = await generate<Scorecard>("scorecard", input);
  return createRole({
    title: input.title,
    category: input.category,
    department: input.department,
    mission: sc.mission,
    outcomes: sc.outcomes,
    competencies: sc.competencies,
  });
}

function requireApproved(role: Role) {
  if (!role.outcomes.length || !role.competencies.length) {
    throw new ApiError(400, "Define the scorecard (outcomes and competencies) first.");
  }
}

/** Run one AI task. Loads data from Postgres, calls the LLM, saves the result, returns the updated entity. */
export async function runTask(task: TaskName, ids: { roleId?: string; candidateId?: string }) {
  switch (task) {
    case "scorecard": {
      const role = await getRole(need(ids.roleId, "roleId"));
      const sc = await generate<Scorecard>("scorecard", {
        ...scorecardOf(role),
        note: "Improve and refine this existing scorecard. Keep what is good.",
      });
      const updated = await updateRole(role.id, { ...sc, approved: false });
      await logEvent(role.id, null, "scorecard_regenerated", "Scorecard regenerated with AI");
      return updated;
    }

    case "source": {
      const role = await getRole(need(ids.roleId, "roleId"));
      requireApproved(role);
      const source = await generate<NonNullable<Role["source"]>>("source", { role: scorecardOf(role) });
      const updated = await updateRole(role.id, { source });
      await logEvent(role.id, null, "source_generated", "Job post and referral message generated");
      return updated;
    }

    case "compare": {
      const role = await getRole(need(ids.roleId, "roleId"));
      const cands = await listCandidates(role.id);
      if (cands.length < 2) throw new ApiError(400, "Add at least two candidates to compare.");
      const comparison = await generate<NonNullable<Role["comparison"]>>("compare", {
        role: scorecardOf(role),
        candidates: cands.map((c) => ({
          name: c.name,
          ratings: labeledRatings(role, c),
          averageRating: avgRating(role, c),
          referenceCheckCompleted: c.referenceDone,
          evaluation: c.evaluation,
        })),
      });
      const updated = await updateRole(role.id, { comparison });
      await logEvent(role.id, null, "comparison_generated", `Compared ${cands.length} candidates`);
      return updated;
    }

    case "interview":
    case "reference":
    case "evaluate":
    case "sell":
      return runCandidateTask(task, await getCandidate(need(ids.candidateId, "candidateId")));
  }
}

async function runCandidateTask(task: "interview" | "reference" | "evaluate" | "sell", c: Candidate) {
  const role = await getRole(c.roleId);
  requireApproved(role);
  const sc = scorecardOf(role);

  switch (task) {
    case "interview": {
      const interview = await generate<NonNullable<Candidate["interview"]>>("interview", { role: sc });
      const updated = await updateCandidate(c.id, { interview });
      await logEvent(role.id, c.id, "interview_generated", `Interview guide generated for ${c.name}`);
      return updated;
    }
    case "reference": {
      const r = await generate<{ questions: string[] }>("reference", { role: sc, candidate: { name: c.name } });
      const updated = await updateCandidate(c.id, { referenceQs: r.questions });
      await logEvent(role.id, c.id, "reference_questions_generated", `Reference questions generated for ${c.name}`);
      return updated;
    }
    case "evaluate": {
      const rated = labeledRatings(role, c).some((r) => r.rating !== null);
      if (!c.notes.trim() && !rated) throw new ApiError(400, "Add interview notes or ratings first.");
      const evaluation = await generate<Evaluation>("evaluate", {
        role: sc,
        candidate: { name: c.name },
        interviewNotes: c.notes,
        ratings: labeledRatings(role, c),
        referenceNotes: c.referenceNotes,
        referenceCheckCompleted: c.referenceDone,
      });
      const updated = await updateCandidate(c.id, { evaluation });
      await logEvent(role.id, c.id, "evaluation_generated", `${c.name}: AI suggests "${evaluation.recommendation}"`);
      return updated;
    }
    case "sell": {
      const pitch = await generate<NonNullable<Candidate["pitch"]>>("sell", {
        role: sc,
        candidate: { name: c.name },
        motivations: c.motivations || "not provided",
      });
      const updated = await updateCandidate(c.id, { pitch });
      await logEvent(role.id, c.id, "pitch_generated", `Sell pitch generated for ${c.name}`);
      return updated;
    }
  }
}

function need(v: string | undefined, name: string) {
  if (!v) throw new ApiError(400, `${name} is required`);
  return v;
}
