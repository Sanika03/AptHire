"use client";
import Link from "next/link";
import { useState } from "react";
import { api, useFetch } from "@/lib/client";
import type { DashboardData } from "@/lib/types";
import { Badge, Btn, Card, ErrorBox, Spinner } from "@/components/ui";

const EVENT_LABEL: Record<string, string> = {
  role_created: "Role created",
  scorecard_approved: "Scorecard approved",
  scorecard_regenerated: "Scorecard regenerated",
  source_generated: "Source kit generated",
  candidate_added: "Candidate added",
  interview_generated: "Interview guide",
  reference_questions_generated: "Reference questions",
  reference_completed: "Reference check done",
  evaluation_generated: "AI evaluation",
  comparison_generated: "Comparison",
  pitch_generated: "Sell pitch",
};

export default function Dashboard() {
  const { data, error, loading, reload } = useFetch<DashboardData>("/api/dashboard");
  const [seeding, setSeeding] = useState(false);
  const [err, setErr] = useState("");

  if (loading) return <Spinner />;
  if (error) return <ErrorBox msg={error} />;
  if (!data) return null;

  const { roles, events } = data;
  const sum = (f: (r: (typeof roles)[number]) => number) => roles.reduce((a, r) => a + f(r), 0);
  const missingRefs = sum((r) => r.stats.candidates - r.stats.referenced);
  const draftScorecards = roles.filter((r) => !r.approved).length;

  async function seed() {
    setSeeding(true);
    setErr("");
    try {
      await api("/api/demo", { method: "POST" });
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hiring overview</h1>
          <p className="text-sm text-slate-600">Every role follows the same four steps. Gaps are flagged so nothing slips through.</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" loading={seeding} onClick={seed}>
            Load demo role
          </Btn>
          <Link href="/roles/new">
            <Btn>+ New role</Btn>
          </Link>
        </div>
      </div>
      <ErrorBox msg={err} />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        {(
          [
            ["Open roles", roles.length],
            ["Candidates", sum((r) => r.stats.candidates)],
            ["Missing reference check", missingRefs],
            ["Scorecards in draft", draftScorecards],
          ] as const
        ).map(([label, value]) => (
          <Card key={label}>
            <p className="text-3xl font-bold text-indigo-700">{value}</p>
            <p className="text-sm text-slate-600">{label}</p>
          </Card>
        ))}
      </div>

      {roles.length === 0 ? (
        <Card>
          <p className="text-slate-600">No roles yet. Create one, or load the demo role to see a completed example.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {roles.map((r) => {
            const s = r.stats;
            const flags: string[] = [];
            if (!r.approved) flags.push("Scorecard not approved");
            if (!r.source) flags.push("No source kit");
            if (s.candidates > 0 && s.referenced < s.candidates) flags.push("Reference checks pending");
            if (s.candidates > 0 && s.rated < s.candidates) flags.push("Unrated candidates");
            return (
              <Link key={r.id} href={`/roles/${r.id}/scorecard`} className="block">
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{r.title}</p>
                      <p className="text-sm text-slate-500">
                        {r.department} · {r.category}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={r.approved ? "green" : "amber"}>Scorecard {r.approved ? "approved" : "draft"}</Badge>
                      <Badge tone={r.source ? "green" : "slate"}>Source {r.source ? "ready" : "pending"}</Badge>
                      <Badge tone="indigo">
                        {s.candidates} candidates · {s.rated} rated · {s.referenced} referenced
                      </Badge>
                    </div>
                  </div>
                  {flags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {flags.map((f) => (
                        <Badge key={f} tone="red">
                          ⚠ {f}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {events.length > 0 && (
        <Card title="Audit trail (latest activity)">
          <ul className="divide-y divide-slate-100 text-sm">
            {events.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <Badge tone="slate">{EVENT_LABEL[e.type] ?? e.type}</Badge> <span className="ml-1 text-slate-700">{e.detail}</span>
                </span>
                <time className="text-xs text-slate-400">{new Date(e.createdAt).toLocaleString()}</time>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
