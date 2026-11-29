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
    <svg viewBox="0 0 880 640" fill="none" aria-hidden="true" className={className}>
      <path d="M60 120C120 40 300 30 380 90C450 140 430 240 340 270C250 300 90 280 60 210C40 170 40 150 60 120Z" fill={sage} />
      <path d="M470 60C560 20 720 40 800 110C860 170 840 270 760 300C680 330 560 300 500 240C440 180 420 90 470 60Z" fill={sage} />
      <path d="M120 360C200 320 360 330 420 400C480 470 430 580 320 600C210 620 90 580 70 500C55 440 70 390 120 360Z" fill={sage} />
      <path d="M520 380C600 340 760 350 820 420C870 480 840 580 740 600C640 620 540 590 500 520C470 470 470 410 520 380Z" fill={sage} />
      <path d="M0 330C120 300 220 340 330 320C450 300 520 330 640 320C740 312 820 330 880 320" stroke={blue} strokeOpacity="0.35" strokeWidth="14" strokeLinecap="round" />
      <path d="M440 0C430 120 470 220 455 330C440 440 470 540 460 640" stroke="var(--color-bg-page)" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M150 230C230 260 300 200 380 250C460 300 520 240 600 270C680 300 720 400 650 460C590 510 470 470 400 500C330 530 260 500 210 450"
        stroke={blue}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="9 7"
      />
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
