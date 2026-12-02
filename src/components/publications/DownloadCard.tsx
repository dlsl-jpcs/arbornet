import { Icon } from "@/components/ui/Icon";

/** "Download" block on a publication page. Shows a disabled state until the publication has a PDF. */
export function DownloadCard({ pdf, title }: { pdf?: string; title: string }) {
  const filename = pdf?.split("/").pop();
  return (
    <section
      aria-labelledby="download-heading"
      className="flex flex-col gap-4 rounded-[20px] border border-line bg-card p-5 sm:flex-row sm:items-center sm:justify-between md:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="download-heading" className="eyebrow text-accent">
          Download
        </h2>
        <p className="font-heading text-lg font-semibold leading-[1.3] text-primary">Full text (PDF)</p>
        <p className="text-sm text-muted">{pdf ? filename : "The full text isn't available for download yet."}</p>
      </div>
      {pdf ? (
        <a
          href={pdf}
          download
          aria-label={`Download ${title} as PDF`}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-action px-7 py-3.5 font-heading text-base font-semibold leading-none tracking-[0.01em] text-on-dark transition-colors hover:bg-[#3d5430]"
        >
          <Icon name="download" size={20} />
          Download PDF
        </a>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-12 shrink-0 cursor-not-allowed items-center justify-center gap-2.5 whitespace-nowrap rounded-full border-[1.5px] border-line px-7 py-3.5 font-heading text-base font-semibold leading-none text-muted"
        >
          <Icon name="download" size={20} />
          Not available yet
        </span>
      )}
    </section>
  );
}
