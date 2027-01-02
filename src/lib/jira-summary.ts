import {
  done,
  late,
  priorities,
  today,
  type Attachment,
  type Project,
  type Space,
  type Task,
} from "./domain";

export type StatusSlice = {
  id: string;
  name: string;
  done: boolean;
  count: number;
  percent: number;
  color: string;
};

export type ActivityEntry = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  time: string;
  taskId: string;
  taskKey: string;
  taskTitle: string;
  statusName: string;
  statusDone: boolean;
};

export type PriorityBucket = {
  priority: (typeof priorities)[number];
  count: number;
  percent: number;
};

export type WorkloadRow = {
  id: string;
  name: string;
  count: number;
  percent: number;
  unassigned: boolean;
};

export type ProjectAttachmentRow = {
  file: Attachment;
  taskId: string;
  taskKey: string;
  taskTitle: string;
};

export type ProjectSummary = {
  prefix: string;
  totalTasks: number;
  completedLast7d: number;
  updatedLast7d: number;
  createdLast7d: number;
  dueSoonOrLate: number;
  doneCount: number;
  activeCount: number;
  lateCount: number;
  completionPercent: number;
  statuses: StatusSlice[];
  activities: ActivityEntry[];
  priorities: PriorityBucket[];
  workTypes: {
    tasks: number;
    subtasks: number;
    chatTasks: number;
    taskPercent: number;
    subtaskPercent: number;
    chatPercent: number;
  };
  workload: WorkloadRow[];
  attachments: ProjectAttachmentRow[];
};

const sliceColors = ["#6551e9", "#2f7df6", "#f09d38", "#23ad87", "#8f67f8", "#e55865"];
const DAY_MS = 86400000;

/**
 * Membentuk prefix kode tugas bergaya Jira dari nama proyek (mis. "Website Redesign" -> "WR").
 */
export function projectPrefix(name: string): string {
  const words = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "FS";
  if (words.length === 1) return words[0].slice(0, 3);
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("");
}

export function formatTaskKey(projectName: string, index: number): string {
  return `${projectPrefix(projectName)}-${index + 1}`;
}

export function buildTaskKeyMap(p: Project): Map<string, string> {
  const map = new Map<string, string>();
  const prefix = projectPrefix(p.name);
  p.tasks.forEach((t, idx) => {
    map.set(t.id, `${prefix}-${idx + 1}`);
  });
  return map;
}

export function relativeTimeLabel(iso: string, now = new Date()): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  const diff = Math.max(0, now.getTime() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function addDaysIso(dateIso: string, days: number): string {
  const base = new Date(`${dateIso}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

/**
 * Menghitung seluruh metrik Jira Summary secara murni dari snapshot proyek yang terfilter.
 */
export function buildProjectSummary(
  s: Space,
  p: Project,
  items: readonly Task[],
  now = new Date(),
  todayIso = today(now),
): ProjectSummary {
  const prefix = projectPrefix(p.name);
  const keyMap = buildTaskKeyMap(p);
  const weekAgoMs = now.getTime() - 7 * DAY_MS;
  const next7Iso = addDaysIso(todayIso, 7);

  const totalTasks = items.length;
  let completedLast7d = 0;
  let updatedLast7d = 0;
  let createdLast7d = 0;
  let dueSoonOrLate = 0;
  let doneCount = 0;
  let lateCount = 0;
  let subtasks = 0;
  let chatTasks = 0;

  const colMap = new Map(p.columns.map((c) => [c.id, c]));
  const colCounts = new Map<string, number>();
  const prioCounts = new Map<string, number>();
  const memberCounts = new Map<string, number>();
  let unassignedCount = 0;

  const activities: ActivityEntry[] = [];
  const attachments: ProjectAttachmentRow[] = [];

  for (const t of items) {
    const isDone = done(p, t);
    const isLate = late(p, t, todayIso);
    if (isDone) doneCount++;
    if (isLate) lateCount++;
    if (!isDone && t.due && t.due <= next7Iso) dueSoonOrLate++;

    colCounts.set(t.column, (colCounts.get(t.column) || 0) + 1);
    prioCounts.set(t.priority, (prioCounts.get(t.priority) || 0) + 1);
    subtasks += t.checks.length;
    if (t.source) chatTasks++;

    if (!t.assignees.length) {
      unassignedCount++;
    } else {
      for (const uid of t.assignees) {
        memberCounts.set(uid, (memberCounts.get(uid) || 0) + 1);
      }
    }

    const lastHist = t.history.at(-1);
    const lastMs = lastHist ? Date.parse(lastHist.time) : NaN;
    if (!Number.isNaN(lastMs) && lastMs >= weekAgoMs) {
      updatedLast7d++;
      if (isDone) completedLast7d++;
    }
    const firstHist = t.history[0];
    const firstMs = firstHist ? Date.parse(firstHist.time) : NaN;
    if (!Number.isNaN(firstMs) && firstMs >= weekAgoMs) {
      createdLast7d++;
    }

    const taskKey = keyMap.get(t.id) || `${prefix}-?`;
    const col = colMap.get(t.column);
    for (const h of t.history) {
      activities.push({
        id: h.id,
        authorId: h.author,
        authorName: s.members[h.author]?.name || "Mantan anggota",
        text: h.text,
        time: h.time,
        taskId: t.id,
        taskKey,
        taskTitle: t.title,
        statusName: col?.name || "-",
        statusDone: !!col?.done,
      });
    }

    for (const file of t.files) {
      attachments.push({
        file,
        taskId: t.id,
        taskKey,
        taskTitle: t.title,
      });
    }
  }

  activities.sort((a, b) => Date.parse(b.time) - Date.parse(a.time));

  const statuses: StatusSlice[] = p.columns.map((c, idx) => {
    const count = colCounts.get(c.id) || 0;
    return {
      id: c.id,
      name: c.name,
      done: c.done,
      count,
      percent: totalTasks ? Math.round((count / totalTasks) * 100) : 0,
      color: c.done ? "#23ad87" : sliceColors[idx % sliceColors.length],
    };
  });

  const priorityOrder: (typeof priorities)[number][] = [
    "Urgent",
    "Tinggi",
    "Sedang",
    "Rendah",
  ];
  const maxPrio = Math.max(
    1,
    ...priorityOrder.map((pr) => prioCounts.get(pr) || 0),
  );
  const priorityBuckets: PriorityBucket[] = priorityOrder.map((pr) => {
    const count = prioCounts.get(pr) || 0;
    return {
      priority: pr,
      count,
      percent: Math.round((count / maxPrio) * 100),
    };
  });

  const totalWorkUnits = totalTasks + subtasks;
  const workTypes = {
    tasks: totalTasks,
    subtasks,
    chatTasks,
    taskPercent: totalWorkUnits
      ? Math.round((totalTasks / totalWorkUnits) * 100)
      : 0,
    subtaskPercent: totalWorkUnits
      ? Math.round((subtasks / totalWorkUnits) * 100)
      : 0,
    chatPercent: totalTasks ? Math.round((chatTasks / totalTasks) * 100) : 0,
  };

  const totalAssignedSlots =
    unassignedCount +
    Array.from(memberCounts.values()).reduce((sum, n) => sum + n, 0);
  const workload: WorkloadRow[] = [];
  if (unassignedCount > 0 || !Object.keys(p.roles).length) {
    workload.push({
      id: "none",
      name: "Tanpa PIC",
      count: unassignedCount,
      percent: totalAssignedSlots
        ? Math.round((unassignedCount / totalAssignedSlots) * 100)
        : 0,
      unassigned: true,
    });
  }
  for (const uid of Object.keys(p.roles)) {
    const count = memberCounts.get(uid) || 0;
    workload.push({
      id: uid,
      name: s.members[uid]?.name || "Anggota",
      count,
      percent: totalAssignedSlots
        ? Math.round((count / totalAssignedSlots) * 100)
        : 0,
      unassigned: false,
    });
  }
  workload.sort((a, b) => b.count - a.count);

  return {
    prefix,
    totalTasks,
    completedLast7d,
    updatedLast7d,
    createdLast7d,
    dueSoonOrLate,
    doneCount,
    activeCount: totalTasks - doneCount,
    lateCount,
    completionPercent: totalTasks
      ? Math.round((doneCount / totalTasks) * 100)
      : 0,
    statuses,
    activities: activities.slice(0, 20),
    priorities: priorityBuckets,
    workTypes,
    workload,
    attachments,
  };
}
