export const MAX_ATTACHMENT_BYTES = 2097152;
export const ALLOWED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export type AttachmentKind = "image" | "pdf";

export type AttachmentInfo = {
  kind: AttachmentKind;
  ext: string;
  label: string;
};

/**
 * Mengklasifikasikan lampiran berdasarkan nama file atau data URL demo.
 */
export function classifyAttachment(name: string, path = ""): AttachmentInfo {
  const lower = name.trim().toLowerCase();
  if (
    path.startsWith("data:image/png") ||
    lower.endsWith(".png")
  ) {
    return { kind: "image", ext: "PNG", label: "Gambar PNG" };
  }
  if (
    path.startsWith("data:image/jpeg") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg")
  ) {
    return { kind: "image", ext: "JPG", label: "Gambar JPEG" };
  }
  return { kind: "pdf", ext: "PDF", label: "Dokumen PDF" };
}

/**
 * Validasi sisi klien untuk ukuran dan MIME lampiran sebelum diunggah.
 */
export function validateAttachmentFile(file: {
  name: string;
  size: number;
  type: string;
}): { ok: true } | { ok: false; error: string } {
  if (!file.name.trim()) {
    return { ok: false, error: "Nama file tidak valid" };
  }
  if (
    !(ALLOWED_ATTACHMENT_TYPES as readonly string[]).includes(file.type) ||
    file.size <= 0 ||
    file.size > MAX_ATTACHMENT_BYTES
  ) {
    return { ok: false, error: "Gunakan PNG, JPEG atau PDF hingga 2 MB" };
  }
  return { ok: true };
}

/**
 * Menghitung progres checklist secara murni.
 */
export function checklistProgress(checks: readonly { done: boolean }[]): {
  done: number;
  total: number;
  percent: number;
} {
  const total = checks.length;
  if (!total) return { done: 0, total: 0, percent: 0 };
  const done = checks.filter((c) => c.done).length;
  return { done, total, percent: Math.round((done / total) * 100) };
}
