import { done, late, today, type Space } from "./domain";

export type MemberProjectAccess = {
  id: string;
  name: string;
  role: "manager" | "member" | "guest";
};

export type MemberProfileSummary = {
  id: string;
  name: string;
  workspaceRole: Space["members"][string]["role"];
  activeProjectRole: "manager" | "member" | "guest" | "none";
  projects: MemberProjectAccess[];
  assignedActive: number;
  supportActive: number;
  completed: number;
  overdue: number;
};

/**
 * Menghitung ringkasan detail profil anggota secara murni dari snapshot workspace yang sudah terfilter.
 */
export function summarizeMemberProfile(
  s: Space,
  memberId: string,
  activeProjectId?: string,
  date = today(),
): MemberProfileSummary | null {
  const member = s.members[memberId];
  if (!member) return null;

  const projects: MemberProjectAccess[] = [];
  let assignedActive = 0;
  let supportActive = 0;
  let completed = 0;
  let overdue = 0;

  for (const p of s.projects) {
    const projectRole = p.roles[memberId];
    const hasGuestShare =
      member.role === "guest" &&
      p.tasks.some((t) => p.shares[memberId]?.includes(t.id));

    if (projectRole) {
      projects.push({ id: p.id, name: p.name, role: projectRole });
    } else if (hasGuestShare) {
      projects.push({ id: p.id, name: p.name, role: "guest" });
    }

    for (const t of p.tasks) {
      const isPic = t.assignees.includes(memberId);
      const isSupport = (t.supporters || []).includes(memberId);
      if (!isPic && !isSupport) continue;
      if (done(p, t)) {
        completed++;
      } else {
        if (isPic) assignedActive++;
        if (isSupport) supportActive++;
        if (late(p, t, date)) overdue++;
      }
    }
  }

  const activeAccess = activeProjectId
    ? projects.find((p) => p.id === activeProjectId)?.role || "none"
    : "none";

  return {
    id: member.id,
    name: member.name,
    workspaceRole: member.role,
    activeProjectRole: activeAccess,
    projects,
    assignedActive,
    supportActive,
    completed,
    overdue,
  };
}
