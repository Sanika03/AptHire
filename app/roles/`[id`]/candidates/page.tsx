"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { api, useFetch } from "@/lib/client";
import type { Candidate } from "@/lib/types";
import { avgRating } from "@/lib/utils";
import { useRole } from "@/components/RoleContext";
import { Badge, Btn, Card, ErrorBox, Field, Spinner, inputCls } from "@/components/ui";

export default function Candidates() {
  const { id } = useParams<{ id: string }>();
  const { data: role } = useRole();
  const { data: cands, loading, error, reload } = useFetch<Candidate[]>(`/api/roles/${id}/candidates`);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [motivations, setMotivations] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!role) return null;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api(`/api/roles/${id}/candidates`, { method: "POST", body: { name, email, motivations } });
      setName("");
      setEmail("");
      setMotivations("");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to add");
    } finally {
      setBusy(false);
    }
  }

  async function remove(cid: string) {
    if (!confirm("Remove this candidate?")) return;
    await api(`/api/candidates/${cid}`, { method: "DELETE" });
    await reload();
  }

  return (
    <div className="space-y-5">
      <Card>
        <p className="text-sm text-slate-600">
          <b>Step 3 of the A Method: Select.</b> Add each applicant or referral you receive. Then interview and rate everyone
          against the same scorecard.
        </p>
      </Card>

      <Card title="Add a candidate">
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={add}>
          <Field label="Name">
            <input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <input className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="What do they care about? (optional, used in the Sell step)">
              <input className={inputCls} value={motivations} onChange={(e) => setMotivations(e.target.value)} placeholder="e.g. career growth, shorter commute" />
            </Field>
          </div>
          <div>
            <Btn type="submit" loading={busy}>
              Add candidate
            </Btn>
          </div>
        </form>
        <div className="mt-3">
          <ErrorBox msg={err} />
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorBox msg={error} />
      ) : !cands || cands.length === 0 ? (
        <p className="text-sm text-slate-500">No candidates yet.</p>
      ) : (
        <div className="space-y-3">
          {cands.map((c) => {
            const avg = avgRating(role, c);
            return (
              <Card key={c.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-slate-500">{c.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={avg ? "indigo" : "slate"}>{avg ? `Avg ${avg.toFixed(1)}/5` : "Not rated"}</Badge>
                    <Badge tone={c.referenceDone ? "green" : "amber"}>{c.referenceDone ? "References done" : "References pending"}</Badge>
                    {c.evaluation && <Badge tone="green">Evaluated</Badge>}
                    <Link href={`/roles/${id}/candidates/${c.id}`}>
                      <Btn variant="ghost" className="!py-1">
                        Open
                      </Btn>
                    </Link>
                    <Btn variant="danger" className="!py-1" onClick={() => remove(c.id)}>
                      Remove
                    </Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
