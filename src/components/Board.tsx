import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  DragOverlay,
  type DragEndEvent,
  pointerWithin,
} from "@dnd-kit/core";
import { useState } from "react";
import {
  Plus,
  GripVertical,
  CalendarDays,
  MessageSquare,
  SquareCheckBig,
  Flag,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Check,
} from "lucide-react";
import { today, late, type Task } from "@/lib/domain";
import { Avatars, dateLabel, type Shared } from "./common";
type Props = Shared & { tasks: Task[]; add: (id: string) => void };
function Drop({
  id,
  children,
  box = false,
}: {
  id: string;
  children: React.ReactNode;
  box?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={(box ? "lane" : "slot") + (isOver ? " over" : "")}
    >
      {children}
    </div>
  );
}
function Card({
  t,
  ctx,
  preview = false,
}: {
  t: Task;
  ctx: Props;
  preview?: boolean;
}) {
  const { s, p, user, open } = ctx;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: preview ? "preview" : t.id,
    disabled: preview || !p.roles[user],
  });
  return (
    <article
      ref={setNodeRef}
      className={"card " + (isDragging ? "ghost" : "")}
      {...attributes}
      {...listeners}
      onClick={() => open(t)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") open(t);
      }}
      aria-label={t.title}
    >
      {t.cover && (
        <div className={"art " + t.cover}>
          <i />
          <b />
          <em />
        </div>
      )}
      <div className="row between">
        {t.label ? (
          <span className={"tag tag" + (t.label.charCodeAt(0) % 5)}>
            {t.label}
          </span>
        ) : (
          <span />
        )}
        <span className={"priority " + t.priority} title={t.priority}>
          <Flag size={13} fill="currentColor" />
          {t.priority}
        </span>
      </div>
      <h3>{t.title}</h3>
      {!!t.checks.length && (
        <div className="progress">
          <i
            style={{
              width:
                (100 * t.checks.filter((c) => c.done).length) /
                  t.checks.length +
                "%",
            }}
          />
        </div>
      )}
      <div className="row between meta">
        <div className="row">
          {t.due && (
            <span className={late(p, t, today()) ? "red" : ""}>
              <CalendarDays />
              {dateLabel(t.due)}
            </span>
          )}
          {!!t.checks.length && (
            <span>
              <SquareCheckBig />
              {t.checks.filter((c) => c.done).length}/{t.checks.length}
            </span>
          )}
          {!!t.comments.length && (
            <span>
              <MessageSquare />
              {t.comments.length}
            </span>
          )}
          {!!t.files.length && <Paperclip />}
        </div>
        <Avatars s={s} ids={t.assignees} />
      </div>
    </article>
  );
}
export function Board(ctx: Props) {
  const { p, user, tasks, send, add } = ctx;
  const [drag, setDrag] = useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 6 },
    }),
  );
  const active = p.tasks.find((t) => t.id === drag);
  const reorder = (i: number, delta: number) =>
    send({
      type: "order",
      column: p.columns[i].id,
      before: p.columns[i + (delta === 1 ? 2 : -1)]?.id || null,
    });
  function end({ active, over }: DragEndEvent) {
    setDrag("");
    if (!over || over.id === active.id) return;
    const key = String(active.id),
      target = String(over.id);
    if (p.columns.some((c) => c.id === key)) {
      const column = p.tasks.find((t) => t.id === target)?.column || target;
      const a = p.columns.findIndex((c) => c.id === key),
        b = p.columns.findIndex((c) => c.id === column);
      if (a !== b && b >= 0)
        void send({
          type: "order",
          column: key,
          before: p.columns[b + (a < b ? 1 : 0)]?.id || null,
        });
    } else {
      const before = p.tasks.find((t) => t.id === target);
      void send({
        type: "move",
        task: key,
        column: before?.column || target,
        before: before?.id || null,
      });
    }
  }
  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={(args) =>
        pointerWithin(args).sort(
          (a, b) =>
            Number(p.tasks.some((t) => t.id === b.id)) -
            Number(p.tasks.some((t) => t.id === a.id)),
        )
      }
      onDragStart={(e) => setDrag(String(e.active.id))}
      onDragEnd={end}
      onDragCancel={() => setDrag("")}
    >
      <div className="board">
        {p.columns.map((c, i) => {
          const list = tasks.filter((t) => t.column === c.id);
          return (
            <Drop key={c.id} id={c.id} box>
              <div className={"row lanehead c" + (c.done ? 3 : i % 3)}>
                <i>{c.done && <Check size={11} />}</i>
                <b>{c.name}</b>
                <small>{list.length}</small>
                {p.roles[user] === "manager" && (
                  <>
                    <button
                      disabled={!i}
                      title="Geser kiri"
                      onClick={() => reorder(i, -1)}
                    >
                      <ChevronLeft />
                    </button>
                    <Handle id={c.id} />
                    <button
                      disabled={i === p.columns.length - 1}
                      title="Geser kanan"
                      onClick={() => reorder(i, 1)}
                    >
                      <ChevronRight />
                    </button>
                  </>
                )}
                {p.roles[user] && (
                  <button
                    title={"Tambah di " + c.name}
                    onClick={() => add(c.id)}
                  >
                    <Plus />
                  </button>
                )}
              </div>
              {list.map((t) => (
                <Drop id={t.id} key={t.id}>
                  <Card t={t} ctx={ctx} />
                </Drop>
              ))}
              {p.roles[user] && (
                <button className="add" onClick={() => add(c.id)}>
                  <Plus />
                  Tambah tugas
                </button>
              )}
            </Drop>
          );
        })}
      </div>
      <DragOverlay dropAnimation={null}>
        {active ? (
          <Card ctx={ctx} t={active} preview />
        ) : drag ? (
          <b className="card">{p.columns.find((c) => c.id === drag)?.name}</b>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
function Handle({ id }: { id: string }) {
  const { setNodeRef, listeners } = useDraggable({ id });
  return (
    <span ref={setNodeRef} {...listeners} className="handle">
      <GripVertical />
    </span>
  );
}
