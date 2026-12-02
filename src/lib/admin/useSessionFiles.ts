"use client";

import { useEffect, useRef } from "react";
import { deleteFile } from "./files";

/**
 * Tracks files uploaded while a form is open. If the form is abandoned they're deleted; after a
 * save, `markSaved(keptIds)` deletes the ones the saved record no longer references.
 */
export function useSessionFiles() {
  const files = useRef(new Set<string>());
  const saved = useRef(false);

  useEffect(() => {
    const set = files.current;
    return () => {
      if (!saved.current) set.forEach((id) => void deleteFile(id));
    };
  }, []);

  return {
    track: (id: string) => void files.current.add(id),
    markSaved: (kept: (string | undefined)[]) => {
      saved.current = true;
      const keep = new Set(kept.filter(Boolean));
      files.current.forEach((id) => !keep.has(id) && void deleteFile(id));
    },
  };
}
