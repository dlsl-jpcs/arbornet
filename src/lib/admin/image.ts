/** Client-side checks and downscaling for photo uploads, so stored images stay small. */
import { fail, ok, type Result } from "./store";

export const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 1600;

/** Validates an image file and returns a JPEG blob no larger than 1600px on its long edge. */
export async function prepareImage(file: File): Promise<Result<Blob>> {
  if (!file.type.startsWith("image/")) return fail("That file isn't an image. Use a JPG, PNG or WebP.");
  if (file.size > MAX_INPUT_BYTES) return fail("That image is over 15 MB. Choose a smaller one.");
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return fail("This browser can't process images.");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ? ok(blob) : fail("Couldn't process that image.");
  } catch {
    return fail("Couldn't read that image. Try another file.");
  }
}

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export function checkPdf(file: File): Result<File> {
  if (file.type !== "application/pdf") return fail("That file isn't a PDF.");
  if (file.size > MAX_PDF_BYTES) return fail("That PDF is over 10 MB.");
  return ok(file);
}
