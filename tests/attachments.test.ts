import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_ATTACHMENT_BYTES,
  checklistProgress,
  classifyAttachment,
  validateAttachmentFile,
} from "../src/lib/attachments";

test("classifyAttachment distinguishes PNG, JPEG, and PDF files", () => {
  assert.deepEqual(classifyAttachment("mockup.PNG"), {
    kind: "image",
    ext: "PNG",
    label: "Gambar PNG",
  });
  assert.deepEqual(classifyAttachment("photo.jpeg"), {
    kind: "image",
    ext: "JPG",
    label: "Gambar JPEG",
  });
  assert.deepEqual(classifyAttachment("spec.pdf"), {
    kind: "pdf",
    ext: "PDF",
    label: "Dokumen PDF",
  });
  assert.equal(
    classifyAttachment("tanpa-ekstensi", "data:image/png;base64,abc").kind,
    "image",
  );
});

test("validateAttachmentFile accepts valid PNG, JPEG, and PDF within 2 MiB", () => {
  assert.deepEqual(
    validateAttachmentFile({
      name: "diagram.png",
      size: 1024,
      type: "image/png",
    }),
    { ok: true },
  );
  assert.deepEqual(
    validateAttachmentFile({
      name: "brief.pdf",
      size: MAX_ATTACHMENT_BYTES,
      type: "application/pdf",
    }),
    { ok: true },
  );
});

test("validateAttachmentFile rejects oversized, empty, or unsupported files", () => {
  const tooLarge = validateAttachmentFile({
    name: "big.png",
    size: MAX_ATTACHMENT_BYTES + 1,
    type: "image/png",
  });
  assert.equal(tooLarge.ok, false);

  const badMime = validateAttachmentFile({
    name: "script.svg",
    size: 100,
    type: "image/svg+xml",
  });
  assert.equal(badMime.ok, false);

  const emptyName = validateAttachmentFile({
    name: "   ",
    size: 100,
    type: "image/png",
  });
  assert.equal(emptyName.ok, false);

  const zeroBytes = validateAttachmentFile({
    name: "empty.pdf",
    size: 0,
    type: "application/pdf",
  });
  assert.equal(zeroBytes.ok, false);
});

test("checklistProgress computes done count and rounded percentage safely", () => {
  assert.deepEqual(checklistProgress([]), { done: 0, total: 0, percent: 0 });
  assert.deepEqual(
    checklistProgress([{ done: true }, { done: false }, { done: true }]),
    { done: 2, total: 3, percent: 67 },
  );
});
