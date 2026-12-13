/** Validate an optional complaint evidence attachment before any database write. */
const MAX_EVIDENCE_BYTES = 25 * 1024 * 1024;
const ALLOWED_EVIDENCE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export function validateEvidence(file: { size: number; type: string } | null): string | null {
  if (file === null) return null;
  if (!Number.isFinite(file.size) || file.size <= 0) return "Evidence file must not be empty.";
  if (file.size > MAX_EVIDENCE_BYTES) return "Evidence file must be 25 MB or smaller.";
  if (!ALLOWED_EVIDENCE_TYPES.has(file.type)) {
    return "Use JPG, PNG, WEBP, MP4, WEBM or MOV evidence.";
  }
  return null;
}
