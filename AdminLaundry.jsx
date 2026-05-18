import { useState } from "react";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

const STATUSES = ["pending", "processing", "completed", "cancelled"];

export default function AdminLaundry() {
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const filtered = data.laundryRequests.filter(l => {
    if (filter !== "all" && l.status !== filter) return false;
    if (search && !`${l.guestName} ${l.items.map(i => i.name).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openRequest = (req) => {
    setSelected(req);
    setAdminNote(req.adminNote || "");
    setNewStatus(req.status);
  };

  const saveUpdate = () => {
    dispatch({ type: "UPDATE_LAUNDRY", payload: { id: selected.id, status: newStatus, adminNote, updatedAt: new Date().toISOString() } });
    if (newStatus !== selected.status) {
      dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "laundry", message: `Laundry for ${selected.guestName} updated to "${newStatus}"`, timestamp: new Date().toISOString() } });
    }
    notify("success", "Updated", `Laundry request updated to ${newStatus}`);
    setSelected(null);
  };

  const fmt = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Laundry Management</h2>
          <p className="section-sub">{data.laundryRequests.filter(l => l.status === "pending").length} pending · {data.laundryRequests.length} total</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search by guest or items..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Guest</th><th>Items</th><th>Status</th><th>Confirmed</th><th>Submitted</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>No requests found</td></tr>}
            {filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(req => (
              <tr key={req.id}>
                <td>{req.guestName}</td>
                <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {req.items.map(i => `${i.qty}× ${i.name}`).join(", ")}
                </td>
                <td><span className={`badge badge-${req.status}`}><span className={`status-dot ${req.status}`} />{req.status}</span></td>
                <td>
                  <span className={`badge ${req.confirmedByGuest ? "badge-confirmed" : "badge-pending"}`}>
                    {req.confirmedByGuest ? "✓ Yes" : "Awaiting"}
                  </span>
                </td>
                <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{fmt(req.submittedAt)}</td>
                <td><button className="btn btn-secondary btn-sm" onClick={() => openRequest(req)}>Manage</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>Laundry Request</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{selected.guestName}</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--text-muted)", marginBottom: 8 }}>Items</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {selected.items.map((item, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "var(--off-white)", borderRadius: "var(--radius-sm)", fontSize: "0.88rem" }}>
                      <span style={{ fontWeight: 700 }}>{item.name}</span>
                      <span style={{ color: "var(--text-muted)" }}>{item.qty} item{item.qty > 1 ? "s" : ""}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selected.notes && <div className="alert alert-info" style={{ marginBottom: "1rem" }}>📝 Guest notes: {selected.notes}</div>}
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Note (visible to guest)</label>
                <textarea className="form-textarea" rows={3} placeholder="e.g. At dry cleaner, will return by 3pm..." value={adminNote} onChange={e => setAdminNote(e.target.value)} />
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Submitted: {fmt(selected.submittedAt)} · Last updated: {fmt(selected.updatedAt)}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
