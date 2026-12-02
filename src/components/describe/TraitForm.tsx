"use client";

import { useId } from "react";
import { Icon } from "@/components/ui/Icon";
import { fieldKey } from "@/data/describe-query";
import type { TraitGroup } from "@/data/types";

type Props = {
  groups: TraitGroup[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
};

/** The dropdown form: one block per group (Leaf, Flowers, ...), a labelled select per field. */
export function TraitForm({ groups, values, onChange }: Props) {
  return (
    <div className="flex flex-col gap-8">
      {groups.map((g) => (
        <TraitGroupBlock key={g.id} group={g} values={values} onChange={onChange} />
      ))}
    </div>
  );
}

function TraitGroupBlock({ group, values, onChange }: { group: TraitGroup; values: Record<string, string>; onChange: Props["onChange"] }) {
  const id = useId();
  const presence = values[group.id];
  const hidden = group.presence && presence === "no";

  return (
    <section aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 id={`${id}-h`} className="font-heading text-h2 font-bold leading-none text-primary">
          {group.label}
        </h2>
        {group.presence && (
          <div role="group" aria-label={`${group.label} present?`} className="flex items-center gap-5">
            <span className="text-lead">Present?</span>
            {(["yes", "no"] as const).map((v) => (
              <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2.5 font-heading text-lg font-bold">
                <input
                  type="checkbox"
                  checked={presence === v}
                  onChange={() => onChange(group.id, presence === v ? "" : v)}
                  className="size-6 cursor-pointer accent-[var(--color-action)]"
                />
                {v === "yes" ? "Yes" : "No"}
              </label>
            ))}
          </div>
        )}
      </div>

      {!hidden && (
        <div className="flex flex-col gap-3">
          {group.fields.map((f) => {
            const key = fieldKey(group, f.id);
            const chosen = values[key] ?? "";
            return (
              <div key={key} className="grid items-center gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6">
                <label htmlFor={`${id}-${f.id}`} className="text-lead">
                  {f.label}
                </label>
                <div className="relative">
                  <select
                    id={`${id}-${f.id}`}
                    value={chosen}
                    onChange={(e) => onChange(key, e.target.value)}
                    className={`min-h-12 w-full appearance-none rounded-xl border bg-card py-2 pl-4 pr-11 font-heading text-base font-semibold ${
                      chosen ? "border-[1.5px] border-action text-primary" : "border-field-line text-muted"
                    }`}
                  >
                    <option value="">Choose…</option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <Icon
                    name="chevron-right"
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-primary"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
