"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { runAI } from "@/lib/client";
import type { Role } from "@/lib/types";
import { useRole } from "@/components/RoleContext";
import { Btn, Card, CopyBtn, ErrorBox, inputCls } from "@/components/ui";

export default function Source() {
  const { id } = useParams<{ id: string }>();
  const { data: role, patch, flush, setData } = useRole();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  if (!role) return null;
  const kit = role.source;

  async function generate() {
    setLoading(true);
    setErr("");
    try {
      await flush();
      setData(await runAI<Role>("source", { roleId: id }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "AI failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <p className="text-sm text-slate-600">
          <b>Step 2 of the A Method: Source.</b> The app doesn&apos;t search for candidates. It writes the materials you use to
          attract them, built from your approved scorecard. You post and send them yourself, then add applicants under{" "}
          <b>Select</b>.
        </p>
        {!role.approved && <p className="mt-2 text-sm text-amber-700">Tip: approve the scorecard first so these match it.</p>}
        <div className="mt-3">
          <Btn loading={loading} onClick={generate}>
            {kit ? "Regenerate source kit" : "Generate source kit"}
          </Btn>
        </div>
      </Card>
      <ErrorBox msg={err} />

      {kit && (
        <>
          <Card title="Job post (paste on your website, LinkedIn, job boards)" action={<CopyBtn text={kit.jobPost} />}>
            <textarea rows={14} className={inputCls} value={kit.jobPost} onChange={(e) => patch({ source: { ...kit, jobPost: e.target.value } })} />
          </Card>
          <Card title="Referral message (send to colleagues, parents, networks)" action={<CopyBtn text={kit.referralMessage} />}>
            <textarea rows={4} className={inputCls} value={kit.referralMessage} onChange={(e) => patch({ source: { ...kit, referralMessage: e.target.value } })} />
          </Card>
          <Card title="Where to look">
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              {kit.channels.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
