import type { Project, Task } from "./domain";

export type CardTarget = { column: string; before: string | null };
export type ColumnTarget = { before: string | null };

/**
 * Menentukan target drop kartu berdasarkan urutan proyek penuh (bukan indeks filter).
 * Mengembalikan null bila target tidak valid atau menunjuk kartu yang sedang diseret.
 */
export function resolveCardDropTarget(
  columns: readonly Project["columns"][number][],
  tasks: readonly Task[],
  dragTaskId: string,
  overId: string,
): CardTarget | null {
  if (!dragTaskId || !overId || overId === dragTaskId) return null;
  const overTask = tasks.find((t) => t.id === overId);
  if (overTask) return { column: overTask.column, before: overTask.id };
  const overColumn = columns.find((c) => c.id === overId);
  if (overColumn) return { column: overColumn.id, before: null };
  return null;
}

/**
 * Menghitung urutan preview kartu secara murni (tanpa mutasi) untuk animasi geser ala Trello.
 */
export function previewTaskMove(
  tasks: readonly Task[],
  dragTaskId: string,
  target: CardTarget | null,
): Task[] {
  if (!dragTaskId || !target || target.before === dragTaskId) return [...tasks];
  const sourceIndex = tasks.findIndex((t) => t.id === dragTaskId);
  if (sourceIndex < 0) return [...tasks];

  const remaining = tasks.filter((t) => t.id !== dragTaskId);
  const moved: Task = { ...tasks[sourceIndex], column: target.column };

  if (target.before === null) return [...remaining, moved];

  const anchorIndex = remaining.findIndex(
    (t) => t.id === target.before && t.column === target.column,
  );
  if (anchorIndex < 0) return [...tasks];

  const next = remaining.slice();
  next.splice(anchorIndex, 0, moved);
  return next;
}

/**
 * Menentukan anchor tujuan saat menyeret kolom secara horizontal.
 */
export function resolveColumnDropTarget(
  columns: readonly Project["columns"][number][],
  tasks: readonly Task[],
  dragColumnId: string,
  overId: string,
): ColumnTarget | null {
  if (!dragColumnId || !overId || overId === dragColumnId) return null;
  const targetColumnId = tasks.find((t) => t.id === overId)?.column || overId;
  const from = columns.findIndex((c) => c.id === dragColumnId);
  const to = columns.findIndex((c) => c.id === targetColumnId);
  if (from < 0 || to < 0 || from === to) return null;
  return { before: columns[to + (from < to ? 1 : 0)]?.id || null };
}

/**
 * Menghitung urutan preview kolom secara murni saat kolom diseret.
 */
export function previewColumnOrder(
  columns: readonly Project["columns"][number][],
  dragColumnId: string,
  target: ColumnTarget | null,
): Project["columns"] {
  if (!dragColumnId || !target || target.before === dragColumnId)
    return [...columns];
  const from = columns.findIndex((c) => c.id === dragColumnId);
  if (from < 0) return [...columns];

  const remaining = columns.filter((c) => c.id !== dragColumnId);
  const moved = columns[from];

  if (target.before === null) return [...remaining, moved];

  const anchorIndex = remaining.findIndex((c) => c.id === target.before);
  if (anchorIndex < 0) return [...columns];

  const next = remaining.slice();
  next.splice(anchorIndex, 0, moved);
  return next;
}
