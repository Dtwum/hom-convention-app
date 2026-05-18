import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

export default function AdminTeam() {
  const { user } = useAuth();
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [search, setSearch] = useState("");

  const isLeader = user?.isLeader;

  const filtered = data.admins.filter(a =>
    !search || `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const sendInvite = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) {
      notify("error", "Invalid Email", "Please enter a valid email address.");
      return;
    }
    const alreadyAdmin = data.admins.find(a => a.email.toLowerCase() === inviteEmail.toLowerCase());
    if (alreadyAdmin) { notify("error", "Already exists", "This email is already an admin."); return; }
    const alreadyInvited = data.invitations.find(i => i.email.toLowerCase() === inviteEmail.toLowerCase() && !i.used);
    if (alreadyInvited) { notify("warning", "Already Invited", "This email already has a pending invitation."); return; }

    const token = "inv_" + Date.now();
    const inv = { id: "inv" + Date.now(), email: inviteEmail, invitedBy: user.id, invitedAt: new Date().toISOString(), used: false, token };
    dispatch({ type: "ADD_INVITATION", payload: inv });

    // Auto-create admin account with pending setup
    const newAdmin = {
      id: "a" + Date.now(),
      firstName: "",
      lastName: "",
      email: inviteEmail,
      password: "Bearer1234!",
      role: "admin",
      isLeader: false,
      setupComplete: false,
      invitedAt: new Date().toISOString(),
    };
    dispatch({ type: "ADD_ADMIN", payload: newAdmin });

    notify("success", "Invitation Sent!", `${inviteEmail} has been invited. They can now log in with password: Bearer1234! to complete setup.`);
    setInviteEmail("");
    setShowInvite(false);
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Team Management</h2>
          <p className="section-sub">{data.admins.filter(a => a.setupComplete).length} active Armour Bearers</p>
        </div>
        {isLeader && <button className="btn btn-primary" onClick={() => setShowInvite(true)}>+ Invite Armour Bearer</button>}
      </div>

      {!isLeader && (
        <div className="alert alert-info" style={{ marginBottom: "1.5rem" }}>
          ℹ️ Only the Team Leader can invite new Armour Bearers.
        </div>
      )}

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search team members..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-header"><span className="card-title">🛡️ Armour Bearers</span></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {filtered.map((admin, i) => (
            <div key={admin.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none" }}>
              <div style={{ width: 42, height: 42, borderRadius: "50%", background: admin.isLeader ? "rgba(200,168,75,0.15)" : "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.9rem", color: admin.isLeader ? "var(--gold-dark)" : "var(--text-secondary)", border: admin.isLeader ? "2px solid var(--gold)" : "1px solid var(--border)", flexShrink: 0 }}>
                {admin.firstName ? `${admin.firstName[0]}${admin.lastName[0]}` : "?"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                    {admin.firstName && admin.lastName ? `${admin.firstName} ${admin.lastName}` : <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Setup Pending</span>}
                  </span>
                  {admin.isLeader && <span className="badge badge-gold">⭐ Leader</span>}
                  {!admin.setupComplete && <span className="badge badge-pending">Setup Pending</span>}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{admin.email}</div>
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textAlign: "right" }}>
                <div>Joined {fmt(admin.invitedAt)}</div>
                {admin.id === user?.id && <div style={{ color: "var(--gold-dark)", fontWeight: 700, marginTop: 2 }}>You</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {data.invitations.filter(i => !i.used).length > 0 && (
        <div className="card">
          <div className="card-header"><span className="card-title">📧 Pending Invitations</span></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {data.invitations.filter(i => !i.used).map((inv, i, arr) => (
              <div key={inv.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{inv.email}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Invited {fmt(inv.invitedAt)}</div>
                </div>
                <span className="badge badge-warning">⏳ Awaiting Setup</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showInvite && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>Invite Armour Bearer</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>They'll receive login details to complete their setup</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowInvite(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="armourbearer@hom.org"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendInvite()}
                />
              </div>
              <div className="alert alert-info">
                ℹ️ The invited member will be able to log in with the email above and the default password <strong>Bearer1234!</strong>. They will be prompted to complete their profile on first login.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={sendInvite}>Send Invitation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
