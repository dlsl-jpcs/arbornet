"use client";

import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";

type Props = { value: string; onChange: (value: string) => void; onClear: () => void };

export function SearchField({ value, onChange, onClear }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-full border-[1.5px] border-field-line bg-card pl-5 pr-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary lg:min-h-[60px]">
      <Icon name="search" size={22} className="shrink-0 text-primary" />
      <input
        ref={input}
        type="search"
        aria-label="Search species"
        placeholder="Search by common or scientific name"
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onClear();
          }
        }}
        className="min-w-0 flex-1 bg-transparent py-3 text-[0.9375rem] text-primary outline-none sm:text-base placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onClear();
            input.current?.focus(); // this button disappears once the field is empty
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-subtle"
        >
          <Icon name="close" size={20} />
        </button>
      )}
    </div>
  );
}
