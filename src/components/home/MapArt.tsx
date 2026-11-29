import { MAIN_PATH, QUADRANT_ORDER, QUADRANT_PATHS, RIVER_PATH, TRAIL_PATH, VIEWBOX } from "@/components/map/geometry";

/** Placeholder map illustration (same art as the Figma mockup). Decorative. */
function Pin({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0C-3 -7 -11 -13 -11 -21A11 11 0 1 1 11 -21C11 -13 3 -7 0 0Z" fill={color} />
      <circle cx="0" cy="-21" r="4" fill="var(--color-bg-page)" />
    </g>
  );
}

export function MapArt({ className = "" }: { className?: string }) {
  const sage = "var(--color-bg-subtle)";
  const blue = "var(--color-accent-blue)";
  const moss = "var(--color-accent-moss)";
  return (
    <svg viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`} fill="none" aria-hidden="true" className={className}>
      {QUADRANT_ORDER.map((id) => (
        <path key={id} d={QUADRANT_PATHS[id]} fill={sage} />
      ))}
      <path d={RIVER_PATH} stroke={blue} strokeOpacity="0.35" strokeWidth="14" strokeLinecap="round" />
      <path d={MAIN_PATH} stroke="var(--color-bg-page)" strokeWidth="10" strokeLinecap="round" />
      <path d={TRAIL_PATH} stroke={blue} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="9 7" />
      <circle cx="600" cy="270" r="40" fill={moss} fillOpacity="0.14" />
      <circle cx="600" cy="270" r="24" fill={moss} fillOpacity="0.26" />
      <Pin x={150} y={230} color={blue} />
      <Pin x={380} y={250} color={blue} />
      <Pin x={650} y={460} color={blue} />
      <Pin x={210} y={450} color={blue} />
      <Pin x={600} y={270} color={moss} />
    </svg>
  );
}
