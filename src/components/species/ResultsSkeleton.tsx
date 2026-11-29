/** Loading shape for the results grid: pulsing blocks of one size, never an empty state. */
const COUNT = 8;

export function ResultsSkeleton() {
  return (
    <div
      aria-label="Loading species"
      aria-busy="true"
      className="container-site grid grid-cols-2 gap-4 py-10 md:grid-cols-3 md:gap-6 lg:grid-cols-4"
    >
      {Array.from({ length: COUNT }, (_, i) => (
        <div key={i} className="aspect-[4/5] rounded-[20px] bg-subtle/70 motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
