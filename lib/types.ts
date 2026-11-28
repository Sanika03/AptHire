export type Outcome = { text: string; measure: string; timeframe: string };
export type Competency = { name: string; description: string };

export type SourceKit = { jobPost: string; referralMessage: string; channels: string[] };

export type Interview = {
  screening: string[];
  whoInterview: { topic: string; question: string }[];
  topline: string[];
};

export type Recommendation = "advance" | "hold" | "reject" | "insufficient_evidence";

export type Evaluation = {
  summary: string;
  strengths: string[];
  concerns: string[];
  evidenceByCompetency: { competency: string; evidence: string }[];
  recommendation: Recommendation;
};

export type Pitch = {
  talkingPoints: { category: string; point: string }[];
  pitchParagraph: string;
};

export type Comparison = {
  ranking: { candidate: string; rank: number; reason: string }[];
  rationale: string;
  riskFlags: string[];
};

export type Role = {
  id: string;
  title: string;
  category: "teaching" | "non-teaching";
  department: string;
  mission: string;
  outcomes: Outcome[];
  competencies: Competency[];
  approved: boolean;
  source: SourceKit | null;
  comparison: Comparison | null;
  createdAt: string;
};

export type Candidate = {
  id: string;
  roleId: string;
  name: string;
  email: string;
  motivations: string;
  interview: Interview | null;
  notes: string;
  /** keys: o0,o1.. for outcomes, c0,c1.. for competencies. Values 1-5 */
  ratings: Record<string, number>;
  referenceQs: string[] | null;
  referenceNotes: string;
  referenceDone: boolean;
  evaluation: Evaluation | null;
  pitch: Pitch | null;
  createdAt: string;
};

export type AuditEvent = {
  id: string;
  roleId: string | null;
  candidateId: string | null;
  type: string;
  detail: string;
  createdAt: string;
};

export type RoleStats = {
  candidates: number;
  rated: number;
  referenced: number;
  evaluated: number;
};

export type DashboardData = {
  roles: (Role & { stats: RoleStats })[];
  events: AuditEvent[];
};
