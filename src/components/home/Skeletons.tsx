/** Loading placeholders shown while a section's data streams in. Shapes, never "0". */
const block = "rounded-2xl bg-subtle/70 motion-safe:animate-pulse";

export function HeroSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="container-site grid gap-10 pb-12 pt-[76px] lg:grid-cols-[600px_1fr] lg:pt-28">
      <div className="flex flex-col gap-7">
        <div className={`${block} h-24 w-4/5`} />
        <div className={`${block} h-16`} />
        <div className={`${block} h-12 w-48 rounded-full`} />
        <div className="grid grid-cols-3 gap-6 border-t border-line pt-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${block} h-14`} />
          ))}
        </div>
      </div>
      <div className={`${block} aspect-[4/5] lg:aspect-[520/560]`} />
    </div>
  );
}

export function SplitSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid md:grid-cols-2">
      <div className="min-h-[75svh] bg-plants md:aspect-square md:min-h-0 lg:max-h-[720px]" />
      <div className="min-h-[75svh] bg-animals md:aspect-square md:min-h-0 lg:max-h-[720px]" />
    </div>
  );
}

export function PostsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="bg-subtle py-14 lg:py-28">
      <div className="container-site flex gap-6 overflow-hidden">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[400px] w-[300px] shrink-0 rounded-[20px] bg-card/70 motion-safe:animate-pulse md:w-[340px] lg:w-[368px]" />
        ))}
      </div>
    </div>
  );
}

export function ContactSkeleton() {
  return <div aria-busy="true" aria-label="Loading" className="min-h-[600px] bg-inverse" />;
}
