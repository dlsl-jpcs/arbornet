"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { PostRow } from "@/components/posts/PostRow";
import { Button } from "@/components/ui/Button";
import type { AdminSeed, Post } from "@/data/types";
import { savePost, useAdminData } from "@/lib/admin/api";
import { useFileUrl } from "@/lib/admin/useFileUrl";
import { useSessionFiles } from "@/lib/admin/useSessionFiles";
import { useUnsavedGuard } from "@/lib/admin/useUnsavedGuard";
import { slugify, validatePost, type Errors } from "@/lib/admin/validate";
import { EditorFrame } from "./EditorFrame";
import { Field, FormSection, LoadingState, inputClass } from "./fields";
import { ImageDrop } from "./ImageDrop";
import { useToast } from "./Toaster";

type Draft = {
  title: string;
  slug: string;
  tag: string;
  date: string;
  excerpt: string;
  bodyText: string;
  hasCover: boolean;
  coverKind: "plant" | "animal";
  coverFile?: string;
  coverAlt: string;
};

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function toDraft(p?: Post): Draft {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    tag: p?.tag ?? "",
    date: p?.date ?? today(),
    excerpt: p?.excerpt ?? "",
    bodyText: p?.body.join("\n\n") ?? "",
    hasCover: Boolean(p?.cover),
    coverKind: p?.cover?.kind ?? "plant",
    coverFile: p?.cover?.fileId,
    coverAlt: p?.cover?.alt ?? "",
  };
}

function toPost(d: Draft): Post {
  return {
    slug: d.slug.trim(),
    title: d.title.trim(),
    tag: d.tag.trim(),
    date: d.date,
    excerpt: d.excerpt.trim(),
    body: paragraphs(d.bodyText),
    cover: d.hasCover ? { kind: d.coverKind, fileId: d.coverFile, alt: d.coverAlt.trim() || undefined } : undefined,
  };
}

export function PostEditor({ slug }: { slug?: string }) {
  const { ready, data } = useAdminData();
  if (!ready || !data) return <LoadingState label="Loading post" />;
  const existing = slug ? data.posts.find((p) => p.slug === slug) : undefined;
  if (slug && !existing) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
        <p className="font-heading text-h3 font-semibold">Post not found</p>
        <p className="text-muted">There&rsquo;s no post with the address &ldquo;{slug}&rdquo;. It may have been deleted.</p>
        <Button href="/admin/posts" variant="secondary" arrow={false}>
          Back to posts
        </Button>
      </div>
    );
  }
  return <Form key={slug ?? "new"} original={existing} data={data} />;
}

function Form({ original, data }: { original?: Post; data: AdminSeed }) {
  const router = useRouter();
  const toast = useToast();
  const files = useSessionFiles();
  const initial = useMemo(() => toDraft(original), [original]);
  const [draft, setDraft] = useState<Draft>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(original));
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);

  const dirty = !saved && JSON.stringify(draft) !== JSON.stringify(initial);
  const guard = useUnsavedGuard(dirty);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const err = (k: string) => errors[k];
  const tags = useMemo(() => [...new Set(data.posts.map((p) => p.tag))].sort(), [data.posts]);
  const coverUrl = useFileUrl(draft.coverFile);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const post = toPost(draft);
    const errs = validatePost(post, data.posts.filter((p) => p.slug !== original?.slug));
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setTab("edit");
      setAttempt((n) => n + 1);
      return;
    }
    const result = savePost(post, original?.slug);
    if (!result.ok) {
      setFormError(result.error);
      setAttempt((n) => n + 1);
      return;
    }
    files.markSaved([post.cover?.fileId]);
    setSaved(true);
    toast(`“${post.title}” saved.`);
    router.push("/admin/posts");
  }

  const preview = toPost(draft);
  if (preview.cover) preview.cover = { ...preview.cover, src: coverUrl };

  return (
    <EditorFrame
      tab={tab}
      onTab={setTab}
      errors={Object.values(errors)}
      formError={formError}
      attempt={attempt}
      dirty={dirty}
      isNew={!original}
      newLabel="New post"
      backHref="/admin/posts"
      submitLabel={original ? "Save changes" : "Publish post"}
      guard={guard}
      leaveName={draft.title.trim() || "this post"}
      onSubmit={onSubmit}
      edit={
        <>
          <FormSection title="Post">
            <Field label="Title" required error={err("title")}>
              {(c) => (
                <input
                  {...c}
                  className={inputClass}
                  value={draft.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setDraft((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }));
                  }}
                />
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Tag" required error={err("tag")} hint="Pick one or type a new one, e.g. Announcement.">
                {(c) => (
                  <>
                    <input {...c} list={`${c.id}-tags`} className={inputClass} value={draft.tag} onChange={(e) => set("tag", e.target.value)} />
                    <datalist id={`${c.id}-tags`}>
                      {tags.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </>
                )}
              </Field>
              <Field label="Date" required error={err("date")}>
                {(c) => <input {...c} type="date" className={inputClass} value={draft.date} onChange={(e) => set("date", e.target.value)} />}
              </Field>
            </div>
            <Field label="Web address name (slug)" required error={err("slug")} hint={`Page address: /posts/${draft.slug || "…"}`}>
              {(c) => (
                <input
                  {...c}
                  className={inputClass}
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value);
                  }}
                />
              )}
            </Field>
            <Field label="Summary" required error={err("excerpt")} hint="Shown on cards and in the post list.">
              {(c) => <textarea {...c} rows={3} className={`${inputClass} py-3`} value={draft.excerpt} onChange={(e) => set("excerpt", e.target.value)} />}
            </Field>
            <Field label="Full text" required error={err("body")} hint="Leave a blank line between paragraphs.">
              {(c) => <textarea {...c} rows={10} className={`${inputClass} py-3`} value={draft.bodyText} onChange={(e) => set("bodyText", e.target.value)} />}
            </Field>
          </FormSection>

          <FormSection title="Header image" description="Optional. Posts without one appear as text-only cards.">
            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 font-heading font-semibold">
              <input type="checkbox" className="size-5 cursor-pointer accent-[var(--color-action)]" checked={draft.hasCover} onChange={(e) => set("hasCover", e.target.checked)} />
              This post has a header image
            </label>
            {draft.hasCover && (
              <div className="grid gap-5 sm:grid-cols-2">
                <ImageDrop label="Image" shape="aspect-[16/9]" fileId={draft.coverFile} onUploaded={files.track} onChange={(id) => set("coverFile", id)} />
                <div className="flex flex-col gap-5">
                  <Field label="Image description" hint="Read aloud by screen readers. Leave empty if the image is decorative.">
                    {(c) => <input {...c} className={inputClass} value={draft.coverAlt} onChange={(e) => set("coverAlt", e.target.value)} />}
                  </Field>
                  <Field label="Placeholder style" hint="Shown until a photo is uploaded.">
                    {(c) => (
                      <select {...c} className={inputClass} value={draft.coverKind} onChange={(e) => set("coverKind", e.target.value as "plant" | "animal")}>
                        <option value="plant">Plant</option>
                        <option value="animal">Animal</option>
                      </select>
                    )}
                  </Field>
                </div>
              </div>
            )}
          </FormSection>
        </>
      }
      preview={
        <>
          <p className="eyebrow text-accent">In the post list</p>
          <div inert>
            <PostRow post={preview} />
          </div>
          <p className="eyebrow pt-2 text-accent">Full post</p>
          <article className="flex flex-col gap-4 rounded-[20px] border border-line bg-page p-5 md:p-8">
            <h2 className="font-heading text-h2 font-bold leading-[1.15]">{preview.title || "Untitled post"}</h2>
            <p className="text-sm text-muted">
              {preview.tag || "Tag"} · {preview.date}
            </p>
            {preview.body.map((para, i) => (
              <p key={i} className="text-lead leading-[1.7]">
                {para}
              </p>
            ))}
          </article>
        </>
      }
    />
  );
}
