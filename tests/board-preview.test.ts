import { test } from "node:test";
import assert from "node:assert/strict";
import { sample } from "../src/lib/demo";
import {
  previewColumnOrder,
  previewTaskMove,
  resolveCardDropTarget,
  resolveColumnDropTarget,
} from "../src/lib/board-preview";

function boardFixture() {
  const s = sample();
  const p = s.projects[0];
  return { columns: p.columns, tasks: p.tasks };
}

test("resolveCardDropTarget resolves card anchor and column append targets", () => {
  const { columns, tasks } = boardFixture();
  const dragged = tasks[0];
  const anchor = tasks.find((t) => t.column === columns[2].id)!;

  assert.deepEqual(
    resolveCardDropTarget(columns, tasks, dragged.id, anchor.id),
    { column: columns[2].id, before: anchor.id },
  );
  assert.deepEqual(
    resolveCardDropTarget(columns, tasks, dragged.id, columns[3].id),
    { column: columns[3].id, before: null },
  );
});

test("resolveCardDropTarget returns null on self or unknown target", () => {
  const { columns, tasks } = boardFixture();
  const dragged = tasks[0];

  assert.equal(resolveCardDropTarget(columns, tasks, dragged.id, dragged.id), null);
  assert.equal(resolveCardDropTarget(columns, tasks, dragged.id, "missing"), null);
  assert.equal(resolveCardDropTarget(columns, tasks, "", columns[0].id), null);
});

test("previewTaskMove shifts card before anchor across columns without mutating snapshot", () => {
  const { columns, tasks } = boardFixture();
  const snapshot = structuredClone(tasks);
  const dragged = tasks[0];
  const targetCol = columns[2].id;
  const anchor = tasks.find((t) => t.column === targetCol)!;

  const next = previewTaskMove(tasks, dragged.id, {
    column: targetCol,
    before: anchor.id,
  });

  assert.deepEqual(tasks, snapshot);
  assert.equal(next.length, tasks.length);
  const colIds = next.filter((t) => t.column === targetCol).map((t) => t.id);
  assert.equal(colIds[0], dragged.id);
  assert.equal(colIds[1], anchor.id);
});

test("previewTaskMove appends card to end of destination column when before is null", () => {
  const { columns, tasks } = boardFixture();
  const dragged = tasks[0];
  const emptyColId = "empty-col";

  const next = previewTaskMove(tasks, dragged.id, {
    column: emptyColId,
    before: null,
  });

  const moved = next.at(-1);
  assert.equal(moved?.id, dragged.id);
  assert.equal(moved?.column, emptyColId);
  assert.equal(tasks[0].column, columns[0].id);
});

test("previewTaskMove keeps order unchanged when anchor belongs to another column or task is missing", () => {
  const { columns, tasks } = boardFixture();
  const dragged = tasks[0];
  const anchorInCol2 = tasks.find((t) => t.column === columns[2].id)!;

  const invalidAnchor = previewTaskMove(tasks, dragged.id, {
    column: columns[1].id,
    before: anchorInCol2.id,
  });
  assert.deepEqual(
    invalidAnchor.map((t) => t.id),
    tasks.map((t) => t.id),
  );

  const missingTask = previewTaskMove(tasks, "unknown-id", {
    column: columns[1].id,
    before: null,
  });
  assert.deepEqual(
    missingTask.map((t) => t.id),
    tasks.map((t) => t.id),
  );
});

test("resolveColumnDropTarget and previewColumnOrder shift columns cleanly without mutation", () => {
  const { columns, tasks } = boardFixture();
  const snapshot = structuredClone(columns);

  const targetRight = resolveColumnDropTarget(
    columns,
    tasks,
    columns[0].id,
    columns[2].id,
  );
  assert.deepEqual(targetRight, { before: columns[3].id });

  const shifted = previewColumnOrder(columns, columns[0].id, targetRight);
  assert.deepEqual(columns, snapshot);
  assert.deepEqual(
    shifted.map((c) => c.id),
    [columns[1].id, columns[2].id, columns[0].id, columns[3].id],
  );

  assert.equal(
    resolveColumnDropTarget(columns, tasks, columns[0].id, columns[0].id),
    null,
  );
});
