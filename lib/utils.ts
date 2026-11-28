import type { Candidate, Role } from "./types";

export function ratingKeys(role: Pick<Role, "outcomes" | "competencies">) {
  return [
    ...role.outcomes.map((_, i) => `o${i}`),
    ...role.competencies.map((_, i) => `c${i}`),
  ];
}

export function avgRating(role: Pick<Role, "outcomes" | "competencies">, c: Pick<Candidate, "ratings">) {
  const vals = ratingKeys(role)
    .map((k) => c.ratings?.[k])
    .filter((v): v is number => typeof v === "number");
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

export function isRated(role: Pick<Role, "outcomes" | "competencies">, c: Pick<Candidate, "ratings">) {
  return avgRating(role, c) !== null;
}

/** Ratings with human-readable labels, for sending to the LLM. */
export function labeledRatings(role: Pick<Role, "outcomes" | "competencies">, c: Pick<Candidate, "ratings">) {
  return [
    ...role.outcomes.map((o, i) => ({ type: "outcome", item: o.text, rating: c.ratings?.[`o${i}`] ?? null })),
    ...role.competencies.map((x, i) => ({ type: "competency", item: x.name, rating: c.ratings?.[`c${i}`] ?? null })),
  ];
}

/** Scorecard fields only, which is what every AI prompt needs from a role. */
export function scorecardOf(role: Role) {
  const { title, category, department, mission, outcomes, competencies } = role;
  return { title, category, department, mission, outcomes, competencies };
}
