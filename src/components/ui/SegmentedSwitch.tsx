"use client";

import { useRef, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";

type Option<K extends string> = { value: K; label: string; icon: "leaf" | "paw" };

type Props<K extends string> = {
  options: readonly Option<K>[];
  value: K;
  onChange: (value: K) => void;
  label: string;
};

/** The Plants / Animals pill switch: a radiogroup with arrow-key navigation (roving tabindex). */
export function SegmentedSwitch<K extends string>({ options, value, onChange, label }: Props<K>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent, index: number) {
    const last = options.length - 1;
    const target =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (index + 1) % options.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (index - 1 + options.length) % options.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (target === null) return;
    e.preventDefault();
    onChange(options[target].value);
    buttons.current[target]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} className="inline-flex w-fit gap-1 rounded-full bg-subtle p-1">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-heading font-semibold transition-colors ${
              on ? "bg-action text-on-dark" : "text-primary hover:bg-card/60"
            }`}
          >
            <Icon name={o.icon} size={18} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
