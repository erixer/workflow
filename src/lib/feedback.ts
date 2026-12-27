import type { Action } from "./domain";

export type NoticeTone = "success" | "error" | "info";

export type Notice = {
  tone: NoticeTone;
  message: string;
};

/**
 * Mengembalikan pesan sukses yang konsisten berdasarkan jenis aksi mutasi.
 */
export function successMessageForAction(op: Action): string | null {
  switch (op.type) {
    case "save":
      return op.task
        ? "Tugas berhasil diperbarui"
        : "Tugas berhasil ditambahkan";
    case "delete":
      return "Tugas berhasil dihapus";
    case "file":
      return "Lampiran berhasil ditambahkan";
    case "project":
      return "Proyek berhasil ditambahkan";
    case "column":
      return "Kolom berhasil ditambahkan";
    case "deleteColumn":
      return "Kolom berhasil dihapus";
    case "move":
    case "order":
      return "Urutan berhasil diperbarui";
    case "invite":
      return "Undangan berhasil dibuat";
    case "join":
      return "Berhasil bergabung ke workspace";
    case "read":
      return "Semua notifikasi ditandai dibaca";
    default:
      return null;
  }
}

export function createNotice(tone: NoticeTone, message: string): Notice {
  return { tone, message };
}

export function errorNoticeFromUnknown(
  err: unknown,
  fallback = "Gagal menyimpan perubahan. Periksa data atau koneksi Anda.",
): Notice {
  const message =
    err instanceof Error && err.message.trim() ? err.message : fallback;
  return { tone: "error", message };
}
