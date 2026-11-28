"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEntity } from "@/lib/client";
import type { Role } from "@/lib/types";
import { RoleProvider } from "@/components/RoleContext";
import { ErrorBox, Spinner } from "@/components/ui";

const STEPS = [
  { slug: "scorecard", label: "1 · Scorecard" },
  { slug: "source", label: "2 · Source" },
  { slug: "candidates", label: "3 · Select" },
  { slug: "compare", label: "4 · Compare & Sell" },
];

export default function RoleLayout({ children }: { children: React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const path = usePathname();
  const entity = useEntity<Role>(`/api/roles/${id}`);
  const { data: role, loading, error } = entity;

  if (loading) return <Spinner />;
  if (!role)
    return (
      <div className="space-y-3">
        <ErrorBox msg={error || "Role not found"} />
        <Link href="/" className="text-sm text-indigo-600 underline">
          Back to overview
        </Link>
      </div>
    );

  return (
    <RoleProvider value={entity}>
      <div className="space-y-6">
        <div>
          <Link href="/" className="text-sm text-indigo-600">
            ← All roles
          </Link>
          <h1 className="text-2xl font-bold">{role.title}</h1>
          <p className="text-sm text-slate-500">
            {role.department} · {role.category}
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
          {STEPS.map((s) => {
            const active = path.includes(`/${s.slug}`);
            return (
              <Link
                key={s.slug}
                href={`/roles/${id}/${s.slug}`}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${
                  active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </RoleProvider>
  );
}
