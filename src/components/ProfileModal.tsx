import { useEffect, useState } from "react";
import { Briefcase, FolderKanban, LogOut, ShieldCheck } from "lucide-react";
import { type Space } from "@/lib/domain";
import { summarizeMemberProfile } from "@/lib/profile";
import { supabase } from "@/lib/store";
import { Avatars, Modal } from "./common";

const roleLabels: Record<string, string> = {
  owner: "Owner workspace",
  admin: "Admin workspace",
  member: "Member",
  guest: "Guest (akses terbatas)",
  manager: "Manager proyek",
  none: "Tanpa akses proyek aktif",
};

export function ProfileModal({
  space,
  memberId,
  currentUserId,
  activeProjectId,
  close,
  onSelectProject,
}: {
  space: Space;
  memberId: string;
  currentUserId: string;
  activeProjectId?: string;
  close: () => void;
  onSelectProject?: (projectId: string) => void;
}) {
  const summary = summarizeMemberProfile(space, memberId, activeProjectId);
  const isSelf = memberId === currentUserId;
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!isSelf || !supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user?.email) setEmail(data.user.email);
    });
    return () => {
      active = false;
    };
  }, [isSelf]);

  if (!summary) return null;

  return (
    <Modal title="Detail profil" size="confirm" close={close}>
      <div className="profile-modal-body">
        <div className="row profile-hero">
          <div className="profile-avatar">
            <Avatars s={space} ids={[summary.id]} />
          </div>
          <div className="profile-meta">
            <h3>{summary.name}</h3>
            <small>{roleLabels[summary.workspaceRole] || summary.workspaceRole}</small>
            {isSelf && (
              <small className="profile-email">
                {email || (supabase ? "Akun cloud terverifikasi" : "Mode demo lokal")}
              </small>
            )}
          </div>
        </div>

        <div className="profile-info-grid">
          <div className="profile-info-item">
            <Briefcase />
            <div>
              <small>Workspace</small>
              <b>{space.name}</b>
            </div>
          </div>
          <div className="profile-info-item">
            <ShieldCheck />
            <div>
              <small>Peran proyek aktif</small>
              <b>
                {roleLabels[summary.activeProjectRole] ||
                  summary.activeProjectRole}
              </b>
            </div>
          </div>
        </div>

        <div className="profile-stats">
          <div>
            <b>{summary.assignedActive}</b>
            <small>PIC aktif</small>
          </div>
          <div>
            <b>{summary.supportActive}</b>
            <small>Support aktif</small>
          </div>
          <div>
            <b>{summary.completed}</b>
            <small>Selesai</small>
          </div>
          <div>
            <b className={summary.overdue ? "red" : ""}>{summary.overdue}</b>
            <small>Terlambat</small>
          </div>
        </div>

        <div className="profile-projects">
          <div className="row section-head">
            <FolderKanban />
            <strong>Proyek yang diakses ({summary.projects.length})</strong>
          </div>
          {!summary.projects.length ? (
            <small>Belum memiliki akses proyek di workspace ini.</small>
          ) : (
            <div className="profile-project-list">
              {summary.projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  className="bordered between"
                  onClick={() => {
                    onSelectProject?.(proj.id);
                    close();
                  }}
                >
                  <span>{proj.name}</span>
                  <small>{proj.role}</small>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="row confirm-actions">
          {isSelf && supabase && (
            <button
              type="button"
              className="bordered red"
              onClick={() => {
                close();
                void supabase?.auth.signOut();
              }}
            >
              <LogOut />
              Keluar
            </button>
          )}
          <button type="button" className="primary" onClick={close}>
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}
