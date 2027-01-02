import { test } from "node:test";
import assert from "node:assert/strict";
import { me, sample } from "../src/lib/demo";
import { project, uuid, visible } from "../src/lib/domain";
import {
  buildProjectSummary,
  formatTaskKey,
  projectPrefix,
  relativeTimeLabel,
} from "../src/lib/jira-summary";

test("projectPrefix and formatTaskKey generate stable Jira-style keys", () => {
  assert.equal(projectPrefix("Website Redesign"), "WR");
  assert.equal(projectPrefix("Development"), "DEV");
  assert.equal(projectPrefix("   "), "FS");
  assert.equal(formatTaskKey("Website Redesign", 0), "WR-1");
  assert.equal(formatTaskKey("Development", 3), "DEV-4");
});

test("buildProjectSummary aggregates status, activity, priority, work types, workload, and attachments", () => {
  const s = sample();
  const p = s.projects[0];
  const now = new Date("2026-12-20T10:00:00Z");

  // Bekukan seluruh timestamp riwayat bawaan agar deterministik pada tanggal mana pun
  for (const task of p.tasks) {
    task.history = task.history.map((h) => ({
      ...h,
      time: "2026-12-01T00:00:00Z",
    }));
  }

  // Buat satu tugas tanpa PIC dan satu tugas selesai baru saja
  p.tasks[0].assignees = [];
  p.tasks[0].files = [{ id: uuid(), name: "spec.pdf", path: "ws/spec.pdf" }];
  p.tasks[0].history = [
    {
      id: uuid(),
      author: me.id,
      text: "Membuat tugas",
      time: "2026-12-19T10:00:00Z",
    },
  ];
  const doneCol = p.columns.find((c) => c.done)!;
  p.tasks[1].column = doneCol.id;
  p.tasks[1].history = [
    {
      id: uuid(),
      author: me.id,
      text: "Memindahkan ke Done",
      time: "2026-12-20T09:00:00Z",
    },
  ];

  const summary = buildProjectSummary(s, p, p.tasks, now, "2026-12-20");

  assert.equal(summary.prefix, "WR");
  assert.equal(summary.totalTasks, p.tasks.length);
  assert.ok(summary.completedLast7d >= 1);
  assert.ok(summary.updatedLast7d >= 2);
  assert.equal(summary.statuses.length, p.columns.length);
  assert.equal(
    summary.statuses.reduce((sum, st) => sum + st.count, 0),
    p.tasks.length,
  );
  assert.equal(summary.priorities.length, 4);
  assert.equal(summary.attachments.length, 1);
  assert.equal(summary.attachments[0].taskKey, "WR-1");
  assert.equal(summary.activities[0].taskKey, "WR-2");
  assert.ok(summary.workload.some((w) => w.unassigned && w.count >= 1));
});

test("buildProjectSummary handles empty project and guest visibility safely", () => {
  const s = sample();
  const emptyProj = project("Kosong", me.id);
  const emptySummary = buildProjectSummary(
    s,
    emptyProj,
    emptyProj.tasks,
    new Date("2026-12-20T10:00:00Z"),
    "2026-12-20",
  );
  assert.equal(emptySummary.totalTasks, 0);
  assert.equal(emptySummary.completionPercent, 0);
  assert.equal(emptySummary.workTypes.taskPercent, 0);

  const guestId = uuid();
  s.members[guestId] = { id: guestId, name: "Tamu", role: "guest" };
  s.projects[0].shares[guestId] = [s.projects[0].tasks[0].id];
  const guestSpace = visible(s, guestId);
  const guestSummary = buildProjectSummary(
    guestSpace,
    guestSpace.projects[0],
    guestSpace.projects[0].tasks,
    new Date("2026-12-20T10:00:00Z"),
    "2026-12-20",
  );
  assert.equal(guestSummary.totalTasks, 1);
  assert.equal(guestSummary.activities.length, 0);
  assert.equal(guestSummary.attachments.length, 0);
});

test("relativeTimeLabel formats elapsed time and ignores invalid timestamps", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  assert.equal(relativeTimeLabel("2026-12-20T11:59:40Z", now), "baru saja");
  assert.equal(relativeTimeLabel("2026-12-20T11:45:00Z", now), "15 menit lalu");
  assert.equal(relativeTimeLabel("2026-12-20T09:00:00Z", now), "3 jam lalu");
  assert.equal(relativeTimeLabel("2026-12-18T12:00:00Z", now), "2 hari lalu");
  assert.equal(relativeTimeLabel("invalid-date", now), "");
});
