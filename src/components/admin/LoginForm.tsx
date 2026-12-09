"use client";

import { useActionState, useState, type FormEvent } from "react";
import { signIn, type LoginState } from "@/app/admin/login/actions";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "./fields";

const EMAIL = /^\S+@\S+\.\S+$/;

/** Invite-only sign-in; credentials are checked server-side in `signIn`. */
export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const next = {
      email: EMAIL.test(email) ? undefined : "Enter your email address.",
      password: password ? undefined : "Enter your password.",
    };
    setErrors(next);
    if (next.email || next.password) e.preventDefault();
  }

  return (
    <form noValidate action={action} onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-6 rounded-[20px] border border-line bg-card p-6 md:p-8">
      <div className="flex flex-col gap-2">
        <Wordmark size="small" />
        <h1 className="font-heading text-h3 font-bold leading-tight">Admin sign in</h1>
        <p className="text-sm text-muted">Accounts are invite-only. Ask an admin if you need access.</p>
      </div>
      <Field label="Email" error={errors.email} required>
        {(c) => <input {...c} name="email" type="email" autoComplete="username" className={inputClass} />}
      </Field>
      <Field label="Password" error={errors.password} required>
        {(c) => <input {...c} name="password" type="password" autoComplete="current-password" className={inputClass} />}
      </Field>
      {state.error && (
        <p role="alert" className="rounded-xl bg-subtle px-4 py-3 font-heading text-sm font-semibold text-[#9a3b2a]">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
