import Image from "next/image";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import type { PostCover as Cover } from "@/data/types";

/** A post's header/thumbnail image: the real photo when `src` is set, else a placeholder. */
export function PostCover({ cover, className = "", sizes }: { cover: Cover; className?: string; sizes: string }) {
  if (!cover.src) return <PhotoPlaceholder kind={cover.kind} className={className} />;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={cover.src} alt={cover.alt ?? ""} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
