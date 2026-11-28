"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Role } from "@/lib/types";
import { Btn, Card, ErrorBox, Field, inputCls } from "@/components/ui";

const TEMPLATES = [
  { title: "Math Teacher (Grades 8-10)", category: "teaching", department: "Mathematics" },
  { title: "Primary Class Teacher", category: "teaching", department: "Primary" },
  { title: "School Administrator", category: "non-teaching", department: "Administration" },
  { title: "Bus Driver", category: "non-teaching", department: "Transport" },
] as const;

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export default function NewRole() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"teaching" | "non-teaching">("teaching");
  const [department, setDepartment] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [competencies, setCompetencies] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const role = await api<Role>("/api/roles", {
        method: "POST",
        body: { title, category, department, outcomes: lines(outcomes), competencies: lines(competencies) },
      });
      router.push(`/roles/${role.id}/scorecard`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold">Create a role</h1>
      <p className="text-sm text-slate-600">
        <b>Step 1 of the A Method: Scorecard.</b> Define what a great hire looks like before you look at anyone. Add what you
        already know; the AI drafts the rest and you edit it.
      </p>

      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <Btn
            key={t.title}
            variant="ghost"
            className="!px-3 !py-1"
            onClick={() => {
              setTitle(t.title);
              setCategory(t.category);
              setDepartment(t.department);
            }}
          >
            {t.title}
          </Btn>
        ))}
      </div>

      <form onSubmit={submit}>
        <Card>
          <div className="space-y-4">
            <Field label="Role title">
              <input required className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Science Teacher, Grades 6-8" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as "teaching" | "non-teaching")}>
                  <option value="teaching">Teaching</option>
                  <option value="non-teaching">Non-teaching</option>
                </select>
              </Field>
              <Field label="Department / section">
                <input required className={inputCls} value={department} onChange={(e) => setDepartment(e.target.value)} />
              </Field>
            </div>
            <Field label="Outcomes you already have in mind (optional, one per line)">
              <textarea rows={3} className={inputCls} value={outcomes} onChange={(e) => setOutcomes(e.target.value)} />
            </Field>
            <Field label="Competencies you already have in mind (optional, one per line)">
              <textarea rows={3} className={inputCls} value={competencies} onChange={(e) => setCompetencies(e.target.value)} />
            </Field>
            <ErrorBox msg={err} />
            <Btn type="submit" loading={loading}>
              {loading ? "Drafting scorecard…" : "Generate scorecard"}
            </Btn>
          </div>
        </Card>
      </form>
    </div>
  );
}
