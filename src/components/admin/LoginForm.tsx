"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "./fields";

const EMAIL = /^\S+@\S+\.\S+$/;

/** Invite-only sign-in. Demo: any well-formed email and a password gets in; real auth replaces `signIn`. */
export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const next = {
      email: EMAIL.test(email) ? undefined : "Enter your email address.",
      password: password ? undefined : "Enter your password.",
    };
    setErrors(next);
    if (!next.email && !next.password) router.push("/admin/species");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-6 rounded-[20px] border border-line bg-card p-6 md:p-8">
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
      <Button type="submit" className="w-full">
        Sign in
      </Button>
      <p className="rounded-xl bg-subtle px-4 py-3 text-sm text-muted">
        Demo mode: there&rsquo;s no real login yet, so any email and password will do.
      </p>
    </form>
  );
}
