"use client";
import React from "react";

export function Btn({
  loading,
  variant = "primary",
  className = "",
  children,
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  variant?: "primary" | "ghost" | "danger";
}) {
  const styles = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    ghost: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "border border-red-300 bg-white text-red-600 hover:bg-red-50",
  }[variant];
  return (
    <button
      type="button"
      {...p}
      disabled={loading || p.disabled}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {loading && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

export function Card({ title, action, children }: { title?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

type Tone = "slate" | "green" | "amber" | "red" | "indigo";
export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: Tone }) {
  const t: Record<Tone, string> = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-700",
    indigo: "bg-indigo-100 text-indigo-700",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${t[tone]}`}>{children}</span>;
}

export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = React.useState(false);
  return (
    <Btn
      variant="ghost"
      className="!px-3 !py-1"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? "Copied" : "Copy"}
    </Btn>
  );
}

export function ErrorBox({ msg }: { msg: string }) {
  if (!msg) return null;
  return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg}</p>;
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return <p className="py-10 text-center text-sm text-slate-500">{label}</p>;
}

export function RatingGrid({
  items,
  ratings,
  onChange,
}: {
  items: { key: string; label: string; hint?: string }[];
  ratings: Record<string, number>;
  onChange: (key: string, v: number) => void;
}) {
  return (
    <div className="divide-y divide-slate-100">
      {items.map((it) => (
        <div key={it.key} className="flex items-center justify-between gap-4 py-2.5">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-800">{it.label}</p>
            {it.hint && <p className="truncate text-xs text-slate-500">{it.hint}</p>}
          </div>
          <div className="flex shrink-0 gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(it.key, n)}
                className={`h-8 w-8 rounded-md text-sm font-medium transition ${
                  ratings[it.key] === n ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
