"use client";

import { useEffect, type ReactNode } from "react";
import type { AdminSeed } from "@/data/types";
import { initStore } from "@/lib/admin/store";

/** Loads the demo store (saved edits, or the seed on first visit). Screens read it with `useAdminData()`. */
export function AdminDataProvider({ seed, children }: { seed: AdminSeed; children: ReactNode }) {
  useEffect(() => initStore(seed), [seed]);
  return <>{children}</>;
}
