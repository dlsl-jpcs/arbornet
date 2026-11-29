/** Loading shape for the map: one pulsing block with the map's proportions. */
export function MapSkeleton() {
  return (
    <div
      aria-label="Loading map"
      aria-busy="true"
      className="mx-auto aspect-[880/640] w-full max-w-[1100px] rounded-[24px] bg-subtle/70 motion-safe:animate-pulse"
    />
  );
}
