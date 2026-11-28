"use client";
import { createContext, useContext } from "react";
import type { Entity } from "@/lib/client";
import type { Role } from "@/lib/types";

const Ctx = createContext<Entity<Role> | null>(null);

export const RoleProvider = Ctx.Provider;

/** Access the current role (loaded once by the role layout) plus autosaving patch helpers. */
export function useRole() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRole must be used inside a role layout");
  return v;
}
