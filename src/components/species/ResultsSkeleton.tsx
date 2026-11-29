/** Loading shape for the results grid: pulsing blocks of mixed heights, never an empty state. */
const HEIGHTS = ["h-72", "h-56", "h-80", "h-64", "h-60", "h-72", "h-52", "h-64"];

export function ResultsSkeleton() {
  return (
    <div
      aria-label="Loading species"
      aria-busy="true"
      className="container-site grid grid-cols-2 items-start gap-4 py-10 md:grid-cols-3 md:gap-6 lg:grid-cols-4"
    >
      {HEIGHTS.map((h, i) => (
        <div key={i} className={`${h} rounded-[20px] bg-subtle/70 motion-safe:animate-pulse`} />
      ))}
    </div>
  );
}
