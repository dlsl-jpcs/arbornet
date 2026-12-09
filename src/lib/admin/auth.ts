import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Multi-admin auth, configured entirely by env vars (no database):
 *   ADMIN_USERS            comma-separated "email=scrypt:<salt hex>:<hash hex>" entries,
 *                          one per admin, each made by `npm run admin:create`
 *   ADMIN_SESSION_SECRET   random string used to sign the session cookie
 */
export const SESSION_COOKIE = "arbornet_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

const KEY_LEN = 64;

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")): string {
  return `scrypt:${salt}:${scryptSync(password, salt, KEY_LEN).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export type AdminUser = { email: string; hash: string };

export function parseAdminUsers(raw: string | undefined): AdminUser[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((entry) => {
      const i = entry.indexOf("=");
      return { email: entry.slice(0, i).trim().toLowerCase(), hash: entry.slice(i + 1).trim() };
    })
    .filter((u) => u.email && u.hash);
}

export function isAuthConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.ADMIN_SESSION_SECRET && parseAdminUsers(env.ADMIN_USERS).length > 0);
}

// Dummy hash so an unknown email costs the same scrypt run as a wrong password.
const DUMMY_HASH = hashPassword("dummy-password-for-timing");

export function checkCredentials(email: string, password: string, env: NodeJS.ProcessEnv = process.env): boolean {
  if (!isAuthConfigured(env)) return false;
  const wanted = email.trim().toLowerCase();
  const user = parseAdminUsers(env.ADMIN_USERS).find((u) => u.email === wanted);
  const passwordOk = verifyPassword(password, user?.hash ?? DUMMY_HASH);
  return Boolean(user) && passwordOk;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionToken(secret: string, now = Date.now()): string {
  const payload = String(now + SESSION_TTL_SECONDS * 1000);
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(token: string | undefined, secret: string | undefined, now = Date.now()): boolean {
  if (!token || !secret) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload, secret), "hex");
  const actual = Buffer.from(sig, "hex");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  return Number(payload) > now;
}
