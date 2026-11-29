import type { ContactInput } from "./types";

/**
 * Placeholder sender, safe to import from client components.
 * Backend swap: replace with a Server Action ("use server") so no secrets reach the browser.
 */
export async function sendContactMessage(input: ContactInput): Promise<{ ok: true }> {
  void input;
  await new Promise((r) => setTimeout(r, 800));
  return { ok: true };
}
