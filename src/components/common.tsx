import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useRef, useEffect } from "react";
import { motion } from "motion/react";
import { type Space, type Project, type Action, type Task } from "@/lib/domain";
import { type Notice } from "@/lib/feedback";
export type Send = (op: Action, file?: File) => Promise<boolean>;
export type Shared = {
  s: Space;
  p: Project;
  user: string;
  send: Send;
  open: (t: Task) => void;
};
export const dateLabel = (date: string) =>
  date
    ? new Date(date + "T12:00").toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      })
    : "";
export function Logo() {
  return (
    <b className="logo">
      <svg viewBox="0 0 40 40" width="32">
        <rect width="40" height="40" rx="12" fill="#6655ed" />
        <path
          d="M9 30V14Q9 9 14 9H32L26 15H16V23ZM18 25V18H29L22 25Z"
          fill="white"
        />
      </svg>
      FlowSpace
    </b>
  );
}
export function Splash({ label = "Memuat FlowSpace…" }: { label?: string }) {
  return (
    <div className="center">
      <div className="splash" role="status" aria-live="polite">
        <div className="splash-mark">
          <Logo />
        </div>
        <div className="splash-bar" aria-hidden="true">
          <span />
        </div>
        <small className="splash-text">{label}</small>
      </div>
    </div>
  );
}
export function Avatars({ s, ids }: { s: Space; ids: string[] }) {
  return (
    <span className="avatars">
      {ids.slice(0, 4).map((id) => {
        const n = s.members[id]?.name || "?";
        return (
          <i
            title={n}
            key={id}
            className={"avatar a" + (Object.keys(s.members).indexOf(id) % 5)}
          >
            {n
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </i>
        );
      })}
      {ids.length > 4 && <i className="avatar">+{ids.length - 4}</i>}
    </span>
  );
}
export function AlertBar({
  notice,
  onClose,
  floating = false,
}: {
  notice: Notice | null;
  onClose?: () => void;
  floating?: boolean;
}) {
  if (!notice) return null;
  const Icon =
    notice.tone === "success"
      ? CheckCircle2
      : notice.tone === "error"
        ? AlertCircle
        : Info;
  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      aria-live={notice.tone === "error" ? "assertive" : "polite"}
      className={
        (floating ? "toast " : "modal-alert ") + "tone-" + notice.tone
      }
    >
      <Icon />
      <span>{notice.message}</span>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          aria-label="Tutup pemberitahuan"
          onClick={onClose}
        >
          <X />
        </button>
      )}
    </div>
  );
}
export function Modal({
  title,
  children,
  close,
  drawer = false,
  size = "default",
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
  drawer?: boolean;
  size?: "default" | "trello" | "preview" | "confirm";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    const prev =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (!el) return;
    if (!el.open) el.showModal();
    return () => {
      if (el.open) el.close();
      prev?.focus();
    };
  }, []);
  const cls = [
    drawer ? "drawer" : "",
    size === "trello"
      ? "trello-modal"
      : size === "preview"
        ? "preview-modal"
        : size === "confirm"
          ? "confirm-modal"
          : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={cls || undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.section
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        <div className="row between modal-head">
          <h2>{title}</h2>
          <button type="button" aria-label="Tutup" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </motion.section>
    </dialog>
  );
}
