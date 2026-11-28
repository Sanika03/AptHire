"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { runAI, useFetch } from "@/lib/client";
import type { Candidate, Role } from "@/lib/types";
import { avgRating } from "@/lib/utils";
import { useRole } from "@/components/RoleContext";
import { Badge, Btn, Card, ErrorBox, Spinner } from "@/components/ui";

const cellTone = (v?: number) =>
  v === undefined
    ? "bg-slate-50 text-slate-400"
    : v >= 4
      ? "bg-emerald-100 text-emerald-800"
      : v === 3
        ? "bg-amber-100 text-amber-800"
        : "bg-red-100 text-red-800";

export default function Compare() {
  const { id } = useParams<{ id: string }>();
  const { data: role, setData } = useRole();
  const { data: cands, loading, error } = useFetch<Candidate[]>(`/api/roles/${id}/candidates`);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (loading) return <Spinner />;
  if (error) return <ErrorBox msg={error} />;
  if (!role || !cands) return null;

  if (cands.length < 2)
    return (
      <Card>
        <p className="text-sm text-slate-600">
          <b>Step 4 of the A Method: Sell.</b> First add and rate at least two candidates under{" "}
          <Link href={`/roles/${id}/candidates`} className="text-indigo-600 underline">
            Select
          </Link>{" "}
          to compare them. Once you pick a favorite, open their page and use the <b>Sell</b> section for talking points.
        </p>
      </Card>
    );

  const rows = [
    ...role.outcomes.map((o, i) => ({ key: `o${i}`, label: o.text, kind: "Outcome" })),
    ...role.competencies.map((x, i) => ({ key: `c${i}`, label: x.name, kind: "Competency" })),
  ];
  const cmp = role.comparison;

  async function run() {
    setBusy(true);
    setErr("");
    try {
      setData(await runAI<Role>("compare", { roleId: id }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "AI failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card title="Side-by-side on the same scorecard">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-2 pr-3">Criterion</th>
                {cands.map((c) => (
                  <th key={c.id} className="px-2 py-2 text-center">
                    <Link href={`/roles/${id}/candidates/${c.id}`} className="text-indigo-600 hover:underline">
                      {c.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-slate-100">
                  <td className="py-2 pr-3">
                    <span className="text-xs text-slate-400">{r.kind}</span>
                    <br />
                    {r.label}
                  </td>
                  {cands.map((c) => (
                    <td key={c.id} className="px-2 py-2 text-center">
                      <span className={`inline-block h-8 w-8 rounded-md pt-1.5 font-medium ${cellTone(c.ratings[r.key])}`}>
                        {c.ratings[r.key] ?? "–"}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t-2 border-slate-200 font-semibold">
                <td className="py-2">Average</td>
                {cands.map((c) => (
                  <td key={c.id} className="px-2 py-2 text-center">
                    {avgRating(role, c)?.toFixed(1) ?? "–"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2">Reference check</td>
                {cands.map((c) => (
                  <td key={c.id} className="px-2 py-2 text-center">
                    <Badge tone={c.referenceDone ? "green" : "red"}>{c.referenceDone ? "Done" : "Missing"}</Badge>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="AI comparison (explains the ranking; you decide)"
        action={
          <Btn loading={busy} onClick={run}>
            {cmp ? "Re-run" : "Compare with AI"}
          </Btn>
        }
      >
        <ErrorBox msg={err} />
        {cmp && (
          <div className="space-y-3 text-sm">
            <ol className="space-y-2">
              {[...cmp.ranking]
                .sort((a, b) => a.rank - b.rank)
                .map((r) => (
                  <li key={r.candidate} className="rounded-lg bg-slate-50 p-3">
                    <b>
                      #{r.rank} {r.candidate}
                    </b>
                    <p>{r.reason}</p>
                  </li>
                ))}
            </ol>
            <p>{cmp.rationale}</p>
            {cmp.riskFlags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {cmp.riskFlags.map((f, i) => (
                  <Badge key={i} tone="red">
                    ⚠ {f}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      <Card>
        <p className="text-sm text-slate-600">
          <b>Step 4: Sell.</b> Pick your favorite, open their page and use the <b>Sell</b> section to get talking points and a pitch for the offer conversation.
        </p>
      </Card>
    </div>
  );
}
