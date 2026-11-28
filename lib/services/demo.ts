import { createRole } from "./roles";
import { createCandidate } from "./candidates";

/** Seeds one filled example so reviewers see a complete flow in seconds. No LLM call needed. */
export async function seedDemo() {
  const role = await createRole({
    title: "Math Teacher (Grades 8-10)",
    category: "teaching",
    department: "Mathematics",
    mission:
      "Deliver engaging, rigorous mathematics instruction that builds strong fundamentals and confidence in every student in Grades 8-10.",
    outcomes: [
      { text: "Raise average class score in board-aligned assessments", measure: "+10% vs. baseline", timeframe: "12 months" },
      { text: "Reduce the number of students scoring below 40%", measure: "Cut by half", timeframe: "12 months" },
      { text: "Run math enrichment activities", measure: "At least one per term", timeframe: "12 months" },
    ],
    competencies: [
      { name: "Classroom management", description: "Maintains order and engagement without constant intervention." },
      { name: "Subject mastery", description: "Explains concepts several ways and handles unexpected questions." },
      { name: "Parent communication", description: "Gives clear, timely, respectful updates." },
      { name: "Data-driven teaching", description: "Uses assessment results to adapt lessons." },
      { name: "Collaboration", description: "Shares resources and works with department colleagues." },
    ],
    approved: true,
  });

  await createCandidate(role.id, {
    name: "Asha Patil",
    email: "asha@example.com",
    motivations: "Wants growth into a department coordinator role; values mentoring.",
    notes: "Strong subject depth. Described raising class average from 58 to 71 at her previous school. Uses unit-test data to regroup students.",
    ratings: { o0: 4, o1: 4, o2: 3, c0: 5, c1: 4, c2: 4, c3: 4, c4: 3 },
    referenceNotes: "Former principal: reliable, strong results, would rehire (9/10).",
    referenceDone: true,
  });
  await createCandidate(role.id, {
    name: "Rahul Deshmukh",
    email: "rahul@example.com",
    motivations: "Looking for better work-life balance and a shorter commute.",
    notes: "Good content knowledge. Vague on measurable results. Reference check still pending.",
    ratings: { o0: 3, o1: 2, o2: 3, c0: 3, c1: 4, c2: 3, c3: 2, c4: 4 },
  });
  return role;
}
