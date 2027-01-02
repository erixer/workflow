import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  DragOverlay,
  defaultDropAnimationSideEffects,
  type DragEndEvent,
  type DragOverEvent,
  type DropAnimation,
  pointerWithin,
} from "@dnd-kit/core";
import { MotionConfig, motion } from "motion/react";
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
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { today, late, type Project, type Task } from "@/lib/domain";
import { buildTaskKeyMap } from "@/lib/jira-summary";
import {
  previewColumnOrder,
  previewTaskMove,
  resolveCardDropTarget,
  resolveColumnDropTarget,
  type CardTarget,
  type ColumnTarget,
} from "@/lib/board-preview";
import { Avatars, Modal, dateLabel, type Shared } from "./common";

type Props = Shared & { tasks: Task[]; add: (id: string) => void };

const trelloSpring = {
  type: "spring" as const,
  stiffness: 520,
  damping: 38,
  mass: 0.7,
};

const dropAnimation: DropAnimation = {
  duration: 210,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: "0.35" } },
  }),
};

function Drop({
  id,
  children,
  box = false,
  ghost = false,
}: {
  id: string;
  children: React.ReactNode;
  box?: boolean;
  ghost?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <motion.div
      ref={setNodeRef}
      layout="position"
      transition={trelloSpring}
      className={
        (box ? "lane" : "slot") +
        (isOver ? " over" : "") +
        (ghost ? " col-ghost" : "")
      }
    >
      {children}
    </motion.div>
  );
}

function Card({
  t,
  ctx,
  issueKey,
  preview = false,
  isGhost = false,
}: {
  t: Task;
  ctx: Props;
  issueKey?: string;
  preview?: boolean;
  isGhost?: boolean;
}) {
  const { s, p, user, open } = ctx;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: preview ? "preview" : t.id,
    disabled: preview || !p.roles[user],
  });
  return (
    <article
      ref={setNodeRef}
      className={
        "card" +
        (preview ? " dragging" : "") +
        (!preview && (isDragging || isGhost) ? " ghost" : "")
      }
      {...attributes}
      {...listeners}
      onClick={() => !preview && open(t)}
      onKeyDown={(e) => {
        if (!preview && (e.key === "Enter" || e.key === " ")) open(t);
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
        <span className="row card-tags">
          {issueKey && <small className="issue-key">{issueKey}</small>}
          {t.label && (
            <span className={"tag tag" + (t.label.charCodeAt(0) % 5)}>
              {t.label}
            </span>
          )}
        </span>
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
  const [cardTarget, setCardTarget] = useState<CardTarget | null>(null);
  const [colTarget, setColTarget] = useState<ColumnTarget | null>(null);
  const [confirmCol, setConfirmCol] = useState<
    Project["columns"][number] | null
  >(null);
  const [deletingCol, setDeletingCol] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 6 },
    }),
  );

  const isDraggingColumn = !!drag && p.columns.some((c) => c.id === drag);
  const activeTask = p.tasks.find((t) => t.id === drag);
  const activeColumn = isDraggingColumn
    ? p.columns.find((c) => c.id === drag)
    : undefined;
  const taskKeys = buildTaskKeyMap(p);

  const displayColumns = isDraggingColumn
    ? previewColumnOrder(p.columns, drag, colTarget)
    : p.columns;
  const displayTasks =
    drag && !isDraggingColumn
      ? previewTaskMove(tasks, drag, cardTarget)
      : tasks;

  const resetDrag = () => {
    setDrag("");
    setCardTarget(null);
    setColTarget(null);
  };

  const reorder = (i: number, delta: number) =>
    send({
      type: "order",
      column: p.columns[i].id,
      before: p.columns[i + (delta === 1 ? 2 : -1)]?.id || null,
    });

  function over({ active, over }: DragOverEvent) {
    if (!over) return;
    const key = String(active.id),
      target = String(over.id);
    if (p.columns.some((c) => c.id === key)) {
      const next = resolveColumnDropTarget(p.columns, p.tasks, key, target);
      if (next) setColTarget(next);
    } else {
      const next = resolveCardDropTarget(p.columns, p.tasks, key, target);
      if (next) setCardTarget(next);
    }
  }

  function end({ active, over }: DragEndEvent) {
    const savedCard = cardTarget;
    const savedCol = colTarget;
    resetDrag();
    if (!over) return;
    const key = String(active.id),
      target = String(over.id);
    if (p.columns.some((c) => c.id === key)) {
      const resolved =
        resolveColumnDropTarget(p.columns, p.tasks, key, target) || savedCol;
      if (resolved)
        void send({
          type: "order",
          column: key,
          before: resolved.before,
        });
    } else {
      const resolved =
        resolveCardDropTarget(p.columns, p.tasks, key, target) || savedCard;
      if (resolved)
        void send({
          type: "move",
          task: key,
          column: resolved.column,
          before: resolved.before,
        });
    }
  }

  return (
    <MotionConfig reducedMotion="user">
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
        onDragStart={(e) => {
          setDrag(String(e.active.id));
          setCardTarget(null);
          setColTarget(null);
        }}
        onDragOver={over}
        onDragEnd={end}
        onDragCancel={resetDrag}
      >
        <div className="board">
          {displayColumns.map((c, i) => {
            const list = displayTasks.filter((t) => t.column === c.id);
            return (
              <Drop key={c.id} id={c.id} box ghost={drag === c.id}>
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
                      <button
                        type="button"
                        className="red"
                        disabled={p.columns.length <= 1}
                        title={"Hapus kolom " + c.name}
                        aria-label={"Hapus kolom " + c.name}
                        onClick={() => setConfirmCol(c)}
                      >
                        <Trash2 />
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
                <div className="lane-cards">
                  {list.map((t) => (
                    <Drop id={t.id} key={t.id}>
                      <Card
                        t={t}
                        ctx={ctx}
                        issueKey={taskKeys.get(t.id)}
                        isGhost={drag === t.id}
                      />
                    </Drop>
                  ))}
                </div>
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
        <DragOverlay dropAnimation={dropAnimation}>
          {activeTask ? (
            <Card
              ctx={ctx}
              t={activeTask}
              issueKey={taskKeys.get(activeTask.id)}
              preview
            />
          ) : activeColumn ? (
            <div className="lane lane-preview">
              <div className="row lanehead">
                <i />
                <b>{activeColumn.name}</b>
                <small>
                  {tasks.filter((t) => t.column === activeColumn.id).length}
                </small>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      {confirmCol && (() => {
        const colTaskCount = p.tasks.filter(
          (t) => t.column === confirmCol.id,
        ).length;
        return (
          <Modal
            title="Konfirmasi hapus kolom"
            size="confirm"
            close={() => !deletingCol && setConfirmCol(null)}
          >
            <div className="confirm-box">
              <div className="row confirm-lead">
                <AlertTriangle className="red" />
                {colTaskCount > 0 ? (
                  <p>
                    Kolom <b>{confirmCol.name}</b> masih memiliki{" "}
                    <b>{colTaskCount} tugas</b>. Pindahkan atau hapus tugas di
                    kolom ini terlebih dahulu sebelum menghapus kolom.
                  </p>
                ) : (
                  <p>
                    Hapus kolom <b>{confirmCol.name}</b>? Tindakan ini tidak
                    dapat dibatalkan.
                  </p>
                )}
              </div>
              <div className="row confirm-actions">
                <button
                  type="button"
                  className="bordered"
                  disabled={deletingCol}
                  onClick={() => setConfirmCol(null)}
                >
                  {colTaskCount > 0 ? "Mengerti" : "Batal"}
                </button>
                {colTaskCount === 0 && (
                  <button
                    type="button"
                    className="danger"
                    disabled={deletingCol}
                    onClick={async () => {
                      setDeletingCol(true);
                      await send({
                        type: "deleteColumn",
                        column: confirmCol.id,
                      });
                      setDeletingCol(false);
                      setConfirmCol(null);
                    }}
                  >
                    <Trash2 />
                    {deletingCol ? "Menghapus…" : "Ya, hapus"}
                  </button>
                )}
              </div>
            </div>
          </Modal>
        );
      })()}
    </MotionConfig>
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
