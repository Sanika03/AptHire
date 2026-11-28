"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Thin fetch wrapper: JSON in/out, throws Error(message) on failure. */
export async function api<T = unknown>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: opts.method ?? "GET",
    headers: opts.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

/** Run an AI task on the server. Returns the updated role/candidate. */
export const runAI = <T>(task: string, body: { roleId?: string; candidateId?: string }) =>
  api<T>(`/api/ai/${task}`, { method: "POST", body });

/** Simple GET hook with reload. */
export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setData(await api<T>(url));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    setLoading(true);
    reload();
  }, [reload]);

  return { data, setData, error, loading, reload };
}

export type Entity<T> = {
  data: T | null;
  setData: (d: T) => void;
  error: string;
  loading: boolean;
  /** Update locally right away; saves to the server after a short pause (for typing). */
  patch: (p: Partial<T>) => void;
  /** Save any pending edits now. */
  flush: () => Promise<void>;
  /** Patch and save immediately. */
  save: (p: Partial<T>) => Promise<void>;
};

/** Load one entity, edit it locally, and autosave edits to the API (debounced PATCH). */
export function useEntity<T>(url: string): Entity<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const pending = useRef<Record<string, unknown>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlRef = useRef(url);
  urlRef.current = url;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api<T>(url)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [url]);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    const p = pending.current;
    if (Object.keys(p).length === 0) return;
    pending.current = {};
    try {
      await api(urlRef.current, { method: "PATCH", body: p });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  }, []);

  const patch = useCallback(
    (p: Partial<T>) => {
      setData((d) => (d ? { ...d, ...p } : d));
      pending.current = { ...pending.current, ...p };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 600);
    },
    [flush]
  );

  const save = useCallback(
    async (p: Partial<T>) => {
      patch(p);
      await flush();
    },
    [patch, flush]
  );

  // Save pending edits when leaving the page.
  useEffect(() => () => void flush(), [flush]);

  return { data, setData, error, loading, patch, flush, save };
}
