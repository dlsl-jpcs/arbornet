"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { sendContactMessage } from "@/data/contact";
import type { ContactInput } from "@/data/types";

type Errors = Partial<Record<keyof ContactInput, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v: ContactInput): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Enter your name";
  if (!v.email.trim()) e.email = "Enter your email";
  else if (!EMAIL.test(v.email.trim())) e.email = "Enter a valid email";
  if (!v.message.trim()) e.message = "Write a message";
  return e;
}

const FIELDS: { key: keyof ContactInput; label: string; type?: string; autoComplete?: string }[] = [
  { key: "name", label: "Name", autoComplete: "name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "message", label: "Message" },
];

export function ContactForm({ send = sendContactMessage }: { send?: (v: ContactInput) => Promise<{ ok: true }> }) {
  const [values, setValues] = useState<ContactInput>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setStatus("idle");
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await send({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
      setStatus("sent");
      setValues({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  const fieldClass =
    "w-full border-0 border-b-[1.5px] border-field-line bg-transparent px-0 py-2.5 text-base text-on-dark outline-none focus:border-on-dark aria-[invalid=true]:border-[#F2B8A6]";

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-7">
      {FIELDS.map((f) => {
        const id = `contact-${f.key}`;
        const err = errors[f.key];
        const common = {
          id,
          name: f.key,
          value: values[f.key],
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `${id}-error` : undefined,
          onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
          className: fieldClass,
        };
        return (
          <div key={f.key} className="flex flex-col gap-2.5">
            <label htmlFor={id} className="font-heading text-[0.8125rem] font-semibold uppercase tracking-[0.04em]">
              {f.label}
            </label>
            {f.key === "message" ? (
              <textarea {...common} rows={4} className={`${fieldClass} min-h-[104px] resize-y`} />
            ) : (
              <input {...common} type={f.type ?? "text"} autoComplete={f.autoComplete} />
            )}
            {err && (
              <p id={`${id}-error`} className="text-sm text-[#F2B8A6]">
                {err}
              </p>
            )}
          </div>
        );
      })}
      <div className="flex flex-col gap-4 pt-2">
        <Button type="submit" variant="on-dark" disabled={status === "sending"} className="w-full sm:w-auto sm:self-start">
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>
        <p role="status" className="min-h-6 text-sm">
          {status === "sent" && "Message sent — we'll reply by email."}
          {status === "error" && "Something went wrong. Please try again."}
        </p>
      </div>
    </form>
  );
}
