import type { ReactNode } from "react";

export type IconName =
  | "menu"
  | "search"
  | "arrow-right"
  | "chevron-left"
  | "chevron-right"
  | "leaf"
  | "paw"
  | "map-pin"
  | "mail"
  | "clock"
  | "facebook"
  | "instagram"
  | "download"
  | "plus"
  | "trash"
  | "pencil"
  | "upload"
  | "arrow-up"
  | "arrow-down"
  | "external"
  | "check"
  | "close";

// Same 24px paths as the Figma icon components.
const PATHS: Record<IconName, ReactNode> = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  "arrow-right": <path d="M5 12h14M13 6l6 6-6 6" />,
  download: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />
    </>
  ),
  pencil: <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />,
  upload: <path d="M12 16V5M7 9l5-5 5 5M5 20h14" />,
  "arrow-up": <path d="M12 19V5M6 11l6-6 6 6" />,
  "arrow-down": <path d="M12 5v14M6 13l6 6 6-6" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  check: <path d="M5 12l5 5L20 7" />,
  "chevron-left": <path d="M15 18l-6-6 6-6" />,
  "chevron-right": <path d="M9 18l6-6-6-6" />,
  leaf: (
    <>
      <path d="M5 19C5 10 11 5 20 4c0 9-5.5 15-15 15z" />
      <path d="M5 19l8-8" />
    </>
  ),
  paw: (
    <g fill="currentColor" stroke="none">
      <ellipse cx="12" cy="16" rx="4.2" ry="3.6" />
      <circle cx="6.2" cy="10.4" r="1.9" />
      <circle cx="9.8" cy="6.6" r="1.9" />
      <circle cx="14.2" cy="6.6" r="1.9" />
      <circle cx="17.8" cy="10.4" r="1.9" />
    </g>
  ),
  "map-pin": (
    <>
      <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 1 1 13 0c0 5.2-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

type IconProps = { name: IconName; size?: number; className?: string };

export function Icon({ name, size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
