import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createNotice,
  errorNoticeFromUnknown,
  successMessageForAction,
} from "../src/lib/feedback";
import { blank } from "../src/lib/demo";
import { uuid } from "../src/lib/domain";

test("successMessageForAction distinguishes create vs update vs delete vs file", () => {
  const colId = uuid();
  const taskId = uuid();

  assert.equal(
    successMessageForAction({
      type: "save",
      column: colId,
      fields: { ...blank, title: "Baru" },
    }),
    "Tugas berhasil ditambahkan",
  );
  assert.equal(
    successMessageForAction({
      type: "save",
      task: taskId,
      column: colId,
      fields: { ...blank, title: "Diubah" },
    }),
    "Tugas berhasil diperbarui",
  );
  assert.equal(
    successMessageForAction({ type: "delete", task: taskId }),
    "Tugas berhasil dihapus",
  );
  assert.equal(
    successMessageForAction({
      type: "file",
      task: taskId,
      filename: "mockup.png",
    }),
    "Lampiran berhasil ditambahkan",
  );
  assert.equal(
    successMessageForAction({ type: "project", name: "Roadmap" }),
    "Proyek berhasil ditambahkan",
  );
  assert.equal(
    successMessageForAction({ type: "column", name: "QA" }),
    "Kolom berhasil ditambahkan",
  );
  assert.equal(
    successMessageForAction({ type: "deleteColumn", column: colId }),
    "Kolom berhasil dihapus",
  );
  assert.equal(
    successMessageForAction({ type: "message", text: "Halo" }),
    null,
  );
});

test("createNotice and errorNoticeFromUnknown build safe typed notices", () => {
  assert.deepEqual(createNotice("success", "OK"), {
    tone: "success",
    message: "OK",
  });
  assert.deepEqual(errorNoticeFromUnknown(new Error("Konflik versi")), {
    tone: "error",
    message: "Konflik versi",
  });
  assert.deepEqual(errorNoticeFromUnknown(new Error("   "), "Fallback"), {
    tone: "error",
    message: "Fallback",
  });
  assert.deepEqual(errorNoticeFromUnknown({ unknown: true }, "Gagal simpan"), {
    tone: "error",
    message: "Gagal simpan",
  });
});
