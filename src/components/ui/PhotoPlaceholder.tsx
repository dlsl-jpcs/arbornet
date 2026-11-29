import { Icon } from "./Icon";

type Props = {
  kind: "plant" | "animal";
  label?: string;
  hideContent?: boolean;
  className?: string;
};

/** Stand-in for species photos until real images exist. */
export function PhotoPlaceholder({ kind, label, hideContent, className = "" }: Props) {
  const name = kind === "plant" ? "Plant photo placeholder" : "Animal photo placeholder";
  return (
    <div
      role="img"
      aria-label={name}
      className={`flex flex-col items-center justify-center gap-3 ${
        kind === "plant" ? "bg-ph-plant" : "bg-ph-animal"
      } ${className}`}
    >
      {!hideContent && (
        <>
          <Icon name={kind === "plant" ? "leaf" : "paw"} size={56} className="text-primary opacity-45" />
          <span className="text-sm text-muted">{label ?? (kind === "plant" ? "Plant photo" : "Animal photo")}</span>
        </>
      )}
    </div>
  );
}
