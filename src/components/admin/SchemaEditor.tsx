"use client";

import { useMemo, useRef, useState } from "react";
import { TraitForm } from "@/components/describe/TraitForm";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import type { Kind } from "@/data/types";
import { saveSchema, useAdminData } from "@/lib/admin/api";
import {
  buildSchema,
  computeImpact,
  toDraft,
  uid,
  validateDraft,
  type DraftField,
  type DraftGroup,
  type DraftOption,
  type Impact,
} from "@/lib/admin/schema-edit";
import { useUnsavedGuard } from "@/lib/admin/useUnsavedGuard";
import { ConfirmDialog } from "./ConfirmDialog";
import { LoadingState, inputClass } from "./fields";
import { useToast } from "./Toaster";

const KIND_OPTIONS = [
  { value: "plants", label: "Plants", icon: "leaf" },
  { value: "animals", label: "Animals", icon: "paw" },
] as const;

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function IconButton({ icon, label, onClick, disabled, danger }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-10 shrink-0 place-items-center rounded-full hover:bg-subtle disabled:opacity-30 disabled:hover:bg-transparent ${danger ? "text-[#9a3b2a]" : "text-primary"}`}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

export function SchemaEditor() {
  const { ready, data } = useAdminData();
  if (!ready || !data) return <LoadingState label="Loading the trait form" />;
  return <Editor />;
}

function Editor() {
  const { data } = useAdminData();
  const toast = useToast();
  const [kind, setKind] = useState<Kind>("plants");
  const [draft, setDraft] = useState(() => toDraft(data!.schema));
  const [attempted, setAttempted] = useState(false);
  const [pending, setPending] = useState<Impact | null>(null);
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
  const [lastAdded, setLastAdded] = useState<string>();
  const summary = useRef<HTMLDivElement>(null);

  const saved = data!.schema;
  const built = useMemo(() => buildSchema(draft), [draft]);
  const dirty = JSON.stringify(built) !== JSON.stringify(saved);
  const guard = useUnsavedGuard(dirty);
  const problems = useMemo(() => validateDraft(draft), [draft]);

  const groups = draft[kind];
  const setGroups = (fn: (g: DraftGroup[]) => DraftGroup[]) => setDraft((d) => ({ ...d, [kind]: fn(d[kind]) }));
  const setGroup = (gi: number, fn: (g: DraftGroup) => DraftGroup) => setGroups((gs) => gs.map((g, i) => (i === gi ? fn(g) : g)));
  const setField = (gi: number, fi: number, fn: (f: DraftField) => DraftField) =>
    setGroup(gi, (g) => ({ ...g, fields: g.fields.map((f, i) => (i === fi ? fn(f) : f)) }));

  function addGroup() {
    const group: DraftGroup = { uid: uid(), id: null, label: "", presence: false, fields: [] };
    setLastAdded(group.uid);
    setGroups((gs) => [...gs, group]);
  }
  function addField(gi: number) {
    const field: DraftField = { uid: uid(), id: null, label: "", options: [] };
    setLastAdded(field.uid);
    setGroup(gi, (g) => ({ ...g, fields: [...g.fields, field] }));
  }
  function addOption(gi: number, fi: number) {
    const option: DraftOption = { uid: uid(), orig: null, value: "" };
    setLastAdded(option.uid);
    setField(gi, fi, (f) => ({ ...f, options: [...f.options, option] }));
  }

  function commit(impact: Impact) {
    const changed = new Map(impact.species.map((s) => [s.slug, s]));
    const species = data!.species.map((s) => changed.get(s.slug) ?? s);
    const result = saveSchema(built, species);
    setPending(null);
    if (!result.ok) {
      toast(result.error, "error");
      return;
    }
    setDraft(toDraft(built));
    setAttempted(false);
    toast(impact.species.length ? `Trait form saved. ${impact.species.length} species updated.` : "Trait form saved.");
  }

  function onSave() {
    if (problems.length > 0) {
      setAttempted(true);
      setTimeout(() => summary.current?.focus(), 0);
      return;
    }
    const impact = computeImpact(data!.species, draft);
    if (impact.species.length > 0) setPending(impact);
    else commit(impact);
  }

  return (
    <div className="flex flex-col gap-6">
      <SegmentedSwitch label="Edit the plant or the animal form" options={KIND_OPTIONS} value={kind} onChange={setKind} />

      {attempted && problems.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-[20px] border-[1.5px] border-[#9a3b2a] bg-card p-5 outline-none">
          <p className="font-heading font-bold text-[#9a3b2a]">
            Fix {problems.length} {problems.length === 1 ? "thing" : "things"} before saving:
          </p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {problems.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-5">
          {groups.length === 0 && (
            <p className="rounded-[20px] border border-line bg-card p-6 text-muted">
              This form has no groups yet. Add one (for example &ldquo;Leaf&rdquo;) to start.
            </p>
          )}

          {groups.map((g, gi) => (
            <section key={g.uid} aria-label={`Group ${g.label || gi + 1}`} className="flex flex-col gap-4 rounded-[20px] border border-line bg-card p-4 md:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  aria-label="Group name"
                  placeholder="Group name, e.g. Leaf"
                  autoFocus={g.uid === lastAdded}
                  className={`${inputClass} min-w-[200px] flex-1 font-bold`}
                  value={g.label}
                  onChange={(e) => setGroup(gi, (x) => ({ ...x, label: e.target.value }))}
                />
                <IconButton icon="arrow-up" label="Move group up" disabled={gi === 0} onClick={() => setGroups((gs) => move(gs, gi, -1))} />
                <IconButton icon="arrow-down" label="Move group down" disabled={gi === groups.length - 1} onClick={() => setGroups((gs) => move(gs, gi, 1))} />
                <IconButton icon="trash" label={`Delete group ${g.label || gi + 1}`} danger onClick={() => setGroups((gs) => gs.filter((_, i) => i !== gi))} />
              </div>
              <label className="flex min-h-10 w-fit cursor-pointer items-center gap-2.5 font-heading text-[0.9375rem] font-semibold">
                <input
                  type="checkbox"
                  className="size-5 cursor-pointer accent-[var(--color-action)]"
                  checked={g.presence}
                  onChange={(e) => setGroup(gi, (x) => ({ ...x, presence: e.target.checked }))}
                />
                Ask &ldquo;Present? Yes / No&rdquo; first
              </label>

              <div className="flex flex-col gap-3">
                {g.fields.map((f, fi) => (
                  <div key={f.uid} className="flex flex-col gap-3 rounded-xl border border-line bg-page p-3 md:p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Dropdown name"
                        placeholder="Dropdown name, e.g. Shape"
                        autoFocus={f.uid === lastAdded}
                        className={`${inputClass} min-w-[180px] flex-1`}
                        value={f.label}
                        onChange={(e) => setField(gi, fi, (x) => ({ ...x, label: e.target.value }))}
                      />
                      <IconButton icon="arrow-up" label="Move dropdown up" disabled={fi === 0} onClick={() => setGroup(gi, (x) => ({ ...x, fields: move(x.fields, fi, -1) }))} />
                      <IconButton icon="arrow-down" label="Move dropdown down" disabled={fi === g.fields.length - 1} onClick={() => setGroup(gi, (x) => ({ ...x, fields: move(x.fields, fi, 1) }))} />
                      <IconButton
                        icon="trash"
                        label={`Delete dropdown ${f.label || fi + 1}`}
                        danger
                        onClick={() => setGroup(gi, (x) => ({ ...x, fields: x.fields.filter((_, i) => i !== fi) }))}
                      />
                    </div>

                    <ul aria-label={`Options for ${f.label || "this dropdown"}`} className="flex flex-col gap-2 pl-1 md:pl-4">
                      {f.options.map((o, oi) => (
                        <li key={o.uid} className="flex items-center gap-1.5">
                          <input
                            aria-label={`Option ${oi + 1}`}
                            autoFocus={o.uid === lastAdded}
                            className={`${inputClass} min-h-10 flex-1`}
                            value={o.value}
                            onChange={(e) => setField(gi, fi, (x) => ({ ...x, options: x.options.map((y) => (y.uid === o.uid ? { ...y, value: e.target.value } : y)) }))}
                          />
                          <IconButton icon="arrow-up" label="Move option up" disabled={oi === 0} onClick={() => setField(gi, fi, (x) => ({ ...x, options: move(x.options, oi, -1) }))} />
                          <IconButton icon="arrow-down" label="Move option down" disabled={oi === f.options.length - 1} onClick={() => setField(gi, fi, (x) => ({ ...x, options: move(x.options, oi, 1) }))} />
                          <IconButton icon="close" label={`Delete option ${o.value || oi + 1}`} danger onClick={() => setField(gi, fi, (x) => ({ ...x, options: x.options.filter((y) => y.uid !== o.uid) }))} />
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => addOption(gi, fi)}
                      className="inline-flex min-h-10 w-fit items-center gap-2 self-start rounded-full px-3 font-heading text-[0.9375rem] font-semibold text-link hover:bg-subtle md:ml-4"
                    >
                      <Icon name="plus" size={16} />
                      Add option
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addField(gi)}
                className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border-[1.5px] border-action px-4 font-heading text-[0.9375rem] font-semibold text-accent hover:bg-action/10"
              >
                <Icon name="plus" size={16} />
                Add dropdown
              </button>
            </section>
          ))}

          <button
            type="button"
            onClick={addGroup}
            className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full border-[1.5px] border-action px-5 font-heading font-semibold text-accent hover:bg-action/10"
          >
            <Icon name="plus" size={18} />
            Add group
          </button>
        </div>

        <aside aria-label="Preview" className="flex flex-col gap-3 xl:sticky xl:top-6">
          <h2 className="eyebrow text-accent">Live preview</h2>
          <div className="rounded-[20px] border border-line bg-page p-5">
            {built[kind].length === 0 ? (
              <p className="text-sm text-muted">Nothing to preview yet.</p>
            ) : (
              <TraitForm compact groups={built[kind]} values={previewValues} onChange={(k, v) => setPreviewValues((p) => ({ ...p, [k]: v }))} />
            )}
          </div>
          <p className="text-sm text-muted">This is how the &ldquo;search by description&rdquo; form will look. Try the dropdowns; nothing here is saved.</p>
        </aside>
      </div>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-page/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
          {dirty ? "Unsaved changes" : "All changes saved"}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={!dirty}
            onClick={() => {
              setDraft(toDraft(saved));
              setAttempted(false);
            }}
            className="inline-flex min-h-12 items-center rounded-full px-5 font-heading font-semibold text-link hover:bg-subtle disabled:opacity-40"
          >
            Discard changes
          </button>
          <Button type="button" arrow={false} disabled={!dirty} onClick={onSave}>
            Save trait form
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={pending !== null}
        title="This changes existing species"
        confirmLabel="Save and update species"
        onConfirm={() => pending && commit(pending)}
        onCancel={() => setPending(null)}
      >
        <p>
          {pending?.species.length} {pending?.species.length === 1 ? "species uses" : "species use"} options you renamed or removed.{" "}
          {pending?.renamed ? `${pending.renamed} recorded ${pending.renamed === 1 ? "value is" : "values are"} renamed to match. ` : ""}
          {pending?.cleared ? `${pending.cleared} recorded ${pending.cleared === 1 ? "value is" : "values are"} cleared because its option no longer exists.` : ""}
        </p>
      </ConfirmDialog>

      <ConfirmDialog open={guard.pendingLeave} title="Leave without saving?" confirmLabel="Leave" destructive onConfirm={guard.leave} onCancel={guard.stay}>
        Your edits to the trait form haven&rsquo;t been saved and will be lost.
      </ConfirmDialog>
    </div>
  );
}
