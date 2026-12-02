/**
 * The demo admin store: everything the admin panel edits, kept in this browser's localStorage and
 * seeded from the placeholder data. Client-only. This module and `api.ts` are the seam the real
 * backend replaces; nothing else in the admin touches storage.
 */
import type { AdminSeed } from "@/data/types";

const KEY = "arbornet-admin-v1";

export type Result<T = void> = { ok: true; value: T } | { ok: false; error: string };
export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = (error: string): Result<never> => ({ ok: false, error });

let data: AdminSeed | null = null;
let seed: AdminSeed | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): AdminSeed | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSeed>;
    // Anything that doesn't look like our shape (old/corrupt data) is ignored in favour of the seed.
    return Array.isArray(parsed.species) && Array.isArray(parsed.posts) && Array.isArray(parsed.publications) && parsed.schema
      ? (parsed as AdminSeed)
      : null;
  } catch {
    return null;
  }
}

function write(next: AdminSeed): Result {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    return ok(undefined);
  } catch {
    return fail("Couldn't save: this browser's storage is full or blocked.");
  }
}

/** Loads saved data (or the seed on first visit). Safe to call more than once. */
export function initStore(initial: AdminSeed) {
  if (data) return;
  seed = initial;
  const saved = read();
  data = saved ?? initial;
  if (!saved) write(data);
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    const next = read();
    if (next) {
      data = next;
      emit();
    }
  });
  emit();
}

export const getData = () => data;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Applies a change and saves it. Memory only changes if the save succeeded, so the UI never shows unsaved state as saved. */
export function mutate(change: (current: AdminSeed) => AdminSeed): Result {
  if (!data) return fail("The admin data hasn't loaded yet.");
  const next = change(data);
  const saved = write(next);
  if (saved.ok) {
    data = next;
    emit();
  }
  return saved;
}

export function resetStore(): Result {
  if (!seed) return fail("The admin data hasn't loaded yet.");
  const saved = write(seed);
  if (saved.ok) {
    data = seed;
    emit();
  }
  return saved;
}
