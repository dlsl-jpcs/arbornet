type Props = {
  size: "display" | "small";
  surface?: "light" | "dark";
  className?: string;
};

/*
 * "ArborNet" with a leaf growing from the stem of the last r (Figma option B).
 * Geometry comes from Raleway Bold metrics measured in Figma, in em units:
 * the leaf base sits 0.191em into the r, 0.487em above the baseline.
 * A zero-size inline-block at the baseline anchors it, so it doesn't depend
 * on line-height or font ascent.
 */
const LEAF = "M-2.19 -1.07C-8.70 -12.44 2.50 -27.85 14.67 -30.12C18.61 -20.00 14.17 -1.30 2.19 1.07Z";
const VEIN = "M1.76 -3.61Q6.88 -17.15 11.83 -24.80";

export function Wordmark({ size, surface = "light", className = "" }: Props) {
  const small = size === "small";
  const k = small ? 1.25 : 1; // fuller leaf at small sizes
  const arbor = surface === "light" ? "text-primary" : "text-on-dark";
  const net = surface === "light" ? "text-accent" : "text-on-dark-accent";
  return (
    <span
      role="img"
      aria-label="ArborNet"
      className={`inline-block whitespace-nowrap font-heading font-bold leading-none tracking-[-0.01em] ${
        small ? "text-2xl" : "text-[clamp(3.4rem,2.2rem+5vw,7.5rem)]"
      } ${className}`}
    >
      <span aria-hidden="true" className={arbor}>
        Arbo
        <span className="relative inline-block h-0 w-0 align-baseline">
          <svg
            viewBox="-10 -32 30 34"
            className="absolute"
            style={{
              left: `${0.191 - 0.1 * k}em`,
              bottom: `${0.487 - 0.02 * k}em`,
              width: `${0.3 * k}em`,
              height: `${0.34 * k}em`,
            }}
          >
            <path d={LEAF} fill="var(--color-accent-moss)" />
            {!small && (
              <path d={VEIN} stroke="var(--color-bg-page)" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.85" />
            )}
          </svg>
        </span>
        r
      </span>
      <span aria-hidden="true" className={net}>
        Net
      </span>
    </span>
  );
}
