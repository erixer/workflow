import { test } from "node:test";
import assert from "node:assert/strict";
import { me, sample } from "../src/lib/demo";
import { uuid, visible } from "../src/lib/domain";
import { summarizeMemberProfile } from "../src/lib/profile";

test("summarizeMemberProfile computes roles, projects, PIC, support, completed, and overdue counts", () => {
  const s = sample();
  const p = s.projects[0];
  const member = Object.values(s.members).find((m) => m.id !== me.id)!;

  // Tetapkan tanggal beku & tambahkan member sebagai support pada satu tugas aktif
  const activeTask = p.tasks.find((t) => t.column === p.columns[0].id)!;
  activeTask.assignees = [me.id];
  activeTask.supporters = [member.id];
  activeTask.due = "2026-12-10";

  const summary = summarizeMemberProfile(s, member.id, p.id, "2026-12-20");
  assert.ok(summary);
  assert.equal(summary.name, member.name);
  assert.equal(summary.workspaceRole, "member");
  assert.equal(summary.activeProjectRole, "member");
  assert.equal(summary.projects.length, 1);
  assert.ok(summary.supportActive >= 1);
  assert.ok(summary.overdue >= 1);
});

test("summarizeMemberProfile returns null for nonmember and respects guest isolation", () => {
  const s = sample();
  assert.equal(summarizeMemberProfile(s, uuid(), s.projects[0].id), null);

  const guestId = uuid();
  s.members[guestId] = { id: guestId, name: "Tamu", role: "guest" };
  s.projects[0].shares[guestId] = [s.projects[0].tasks[0].id];

  const guestView = visible(s, guestId);
  assert.equal(summarizeMemberProfile(guestView, me.id), null);

  const guestSummary = summarizeMemberProfile(
    guestView,
    guestId,
    s.projects[0].id,
    "2026-12-20",
  );
  assert.ok(guestSummary);
  assert.equal(guestSummary.workspaceRole, "guest");
  assert.equal(guestSummary.assignedActive, 0);
  assert.equal(guestSummary.supportActive, 0);
});
