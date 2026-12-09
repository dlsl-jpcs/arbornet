"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkCredentials,
  createSessionToken,
  isAuthConfigured,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from "@/lib/admin/auth";

export type LoginState = { error?: string };

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");

  if (!isAuthConfigured()) {
    // No account set up: dev stays open (demo), anywhere else is locked out.
    if (process.env.NODE_ENV === "production") return { error: "Admin sign-in isn't set up on this deployment." };
    redirect("/admin/species");
  }
  if (!checkCredentials(email, password)) return { error: "Wrong email or password." };

  (await cookies()).set(SESSION_COOKIE, createSessionToken(process.env.ADMIN_SESSION_SECRET!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/admin/species");
}

export async function signOut() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login");
}
