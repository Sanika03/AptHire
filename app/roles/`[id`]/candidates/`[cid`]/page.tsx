"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { runAI, useEntity } from "@/lib/client";
import type { Candidate, Recommendation } from "@/lib/types";
import { useRole } from "@/components/RoleContext";
import { Badge, Btn, Card, CopyBtn, ErrorBox, RatingGrid, Spinner, inputCls } from "@/components/ui";

const TONE: Record<Recommendation, "green" | "amber" | "red" | "slate"> = {
  advance: "green",
  hold: "amber",
  reject: "red",
  insufficient_evidence: "slate",
};

export default function CandidatePage() {
  const { id, cid } = useParams<{ id: string; cid: string }>();
  const { data: role } = useRole();
  const cand = useEntity<Candidate>(`/api/candidates/${cid}`);
  const { data: c, patch, flush, setData, loading, error } = cand;
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");

  if (loading) return <Spinner />;
  if (!c || !role) return <ErrorBox msg={error || "Candidate not found"} />;

  /** Save pending edits first, so the server-side AI sees your latest notes, then run the task. */
  async function run(key: string, task: string) {
    setBusy(key);
    setErr("");
    try {
      await flush();
      setData(await runAI<Candidate>(task, { candidateId: cid }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "AI failed");
    } finally {
      setBusy(null);
    }
  }

  const items = [
    ...role.outcomes.map((o, i) => ({ key: `o${i}`, label: o.text, hint: `Outcome · ${o.measure}, ${o.timeframe}` })),
    ...role.competencies.map((x, i) => ({ key: `c${i}`, label: x.name, hint: `Competency · ${x.description}` })),
  ];
  const ev = c.evaluation;

  return (
    <div className="space-y-5">
      <div>
        <Link href={`/roles/${id}/candidates`} className="text-sm text-indigo-600">
          ← Candidates
        </Link>
        <h2 className="text-xl font-bold">{c.name}</h2>
        <p className="text-sm text-slate-500">{c.email}</p>
      </div>
      <ErrorBox msg={err || error} />

      <Card
        title="1 · Interview questions (you ask these)"
        action={
          <Btn variant="ghost" loading={busy === "iv"} onClick={() => run("iv", "interview")}>
            {c.interview ? "Regenerate" : "Generate"}
          </Btn>
        }
      >
        {!c.interview ? (
          <p className="text-sm text-slate-500">Questions come from the scorecard, so every candidate is held to the same standard.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <p className="mb-1 font-semibold">Screening (short phone call)</p>
              <ol className="list-decimal space-y-1 pl-5">
                {c.interview.screening.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </div>
            <div>
              <p className="mb-1 font-semibold">Who interview (ask for each of their last jobs)</p>
              <ul className="space-y-1">
                {c.interview.whoInterview.map((q, i) => (
                  <li key={i}>
                    <Badge tone="indigo">{q.topic}</Badge> <span className="ml-1">{q.question}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1 font-semibold">Topline (competency deep-dive)</p>
              <ol className="list-decimal space-y-1 pl-5">
                {c.interview.topline.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Card>

      <Card title="2 · Your notes and ratings (1 = poor, 5 = excellent)">
        <textarea
          rows={5}
          className={`${inputCls} mb-4`}
          placeholder="Type what the candidate said. Be specific: results, examples, numbers."
          value={c.notes}
          onChange={(e) => patch({ notes: e.target.value })}
        />
        <RatingGrid items={items} ratings={c.ratings} onChange={(k, v) => patch({ ratings: { ...c.ratings, [k]: v } })} />
      </Card>

      <Card
        title="3 · Reference check (you call a former manager)"
        action={
          <Btn variant="ghost" loading={busy === "rf"} onClick={() => run("rf", "reference")}>
            {c.referenceQs ? "Regenerate" : "Generate questions"}
          </Btn>
        }
      >
        {c.referenceQs && (
          <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm">
            {c.referenceQs.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        )}
        <textarea
          rows={4}
          className={inputCls}
          placeholder="Type what the reference told you."
          value={c.referenceNotes}
          onChange={(e) => patch({ referenceNotes: e.target.value })}
        />
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={c.referenceDone} onChange={(e) => patch({ referenceDone: e.target.checked })} />
          Reference check completed
        </label>
      </Card>

      <Card
        title="4 · AI evaluation (based only on your notes)"
        action={
          <Btn loading={busy === "ev"} onClick={() => run("ev", "evaluate")}>
            {ev ? "Re-evaluate" : "Evaluate"}
          </Btn>
        }
      >
        {!ev ? (
          <p className="text-sm text-slate-500">Add notes and ratings first. The AI summarizes and cites evidence; you make the decision.</p>
        ) : (
          <div className="space-y-3 text-sm">
            <Badge tone={TONE[ev.recommendation]}>AI suggests: {ev.recommendation.replace("_", " ")}</Badge>
            <p>{ev.summary}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="font-semibold text-emerald-700">Strengths</p>
                <ul className="list-disc pl-5">
                  {ev.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-red-700">Concerns</p>
                <ul className="list-disc pl-5">
                  {ev.concerns.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <p className="font-semibold">Evidence by competency</p>
              <ul className="space-y-1">
                {ev.evidenceByCompetency.map((e, i) => (
                  <li key={i}>
                    <b>{e.competency}:</b> {e.evidence}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>

      <Card
        title="5 · Sell: talking points for your offer conversation"
        action={
          <Btn variant="ghost" loading={busy === "sl"} onClick={() => run("sl", "sell")}>
            {c.pitch ? "Regenerate" : "Generate"}
          </Btn>
        }
      >
        <input
          className={`${inputCls} mb-3`}
          placeholder="What does this candidate care about?"
          value={c.motivations}
          onChange={(e) => patch({ motivations: e.target.value })}
        />
        {c.pitch && (
          <div className="space-y-3 text-sm">
            <ul className="space-y-1">
              {c.pitch.talkingPoints.map((p, i) => (
                <li key={i}>
                  <Badge tone="indigo">{p.category}</Badge> <span className="ml-1">{p.point}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="mb-1 flex items-center justify-between">
                <b>Pitch you can adapt</b>
                <CopyBtn text={c.pitch.pitchParagraph} />
              </div>
              <p>{c.pitch.pitchParagraph}</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
