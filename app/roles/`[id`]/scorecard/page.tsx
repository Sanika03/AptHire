"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, runAI } from "@/lib/client";
import type { Role } from "@/lib/types";
import { useRole } from "@/components/RoleContext";
import { Badge, Btn, Card, ErrorBox, inputCls } from "@/components/ui";

export default function Scorecard() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: role, patch, save, flush, setData, error } = useRole();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  if (!role) return null;

  // Any edit sends the scorecard back to "draft" until it is approved again.
  const setOutcome = (i: number, k: string, v: string) =>
    patch({ approved: false, outcomes: role.outcomes.map((o, j) => (j === i ? { ...o, [k]: v } : o)) });
  const setComp = (i: number, k: string, v: string) =>
    patch({ approved: false, competencies: role.competencies.map((c, j) => (j === i ? { ...c, [k]: v } : c)) });

  async function regenerate() {
    setLoading(true);
    setErr("");
    try {
      await flush();
      setData(await runAI<Role>("scorecard", { roleId: id }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "AI failed");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this role and all its candidates?")) return;
    await api(`/api/roles/${id}`, { method: "DELETE" });
    router.push("/");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={role.approved ? "green" : "amber"}>{role.approved ? "Approved" : "Draft: review and approve"}</Badge>
          <span className="text-sm text-slate-500">This scorecard is the standard used in every later step.</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="danger" onClick={remove}>
            Delete role
          </Btn>
          <Btn variant="ghost" loading={loading} onClick={regenerate}>
            Regenerate with AI
          </Btn>
          <Btn
            onClick={async () => {
              await save({ approved: true });
              router.push(`/roles/${id}/source`);
            }}
          >
            Approve & continue →
          </Btn>
        </div>
      </div>
      <ErrorBox msg={err || error} />

      <Card title="Mission">
        <textarea rows={2} className={inputCls} value={role.mission} onChange={(e) => patch({ mission: e.target.value, approved: false })} />
      </Card>

      <Card title="Outcomes (what must be achieved)">
        <div className="space-y-3">
          <div className="hidden grid-cols-[2fr_1fr_1fr] gap-2 text-xs font-medium text-slate-500 sm:grid">
            <span>Outcome</span>
            <span>How it is measured</span>
            <span>By when</span>
          </div>
          {role.outcomes.map((o, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
              <input className={inputCls} value={o.text} onChange={(e) => setOutcome(i, "text", e.target.value)} />
              <input className={inputCls} value={o.measure} onChange={(e) => setOutcome(i, "measure", e.target.value)} />
              <input className={inputCls} value={o.timeframe} onChange={(e) => setOutcome(i, "timeframe", e.target.value)} />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Competencies (how they work)">
        <div className="space-y-3">
          {role.competencies.map((c, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr]">
              <input className={inputCls} value={c.name} onChange={(e) => setComp(i, "name", e.target.value)} />
              <input className={inputCls} value={c.description} onChange={(e) => setComp(i, "description", e.target.value)} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
