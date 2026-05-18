import { useState } from "react";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

const STATUSES = ["pending", "processing", "completed", "cancelled"];

export default function AdminForex() {
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [actualRate, setActualRate] = useState("");
  const [actualAmount, setActualAmount] = useState("");

  const filtered = data.forexRequests.filter(f => {
    if (filter !== "all" && f.status !== filter) return false;
    if (search && !`${f.guestName} ${f.fromCurrency}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openRequest = (req) => {
    setSelected(req);
    setAdminNote(req.adminNote || "");
    setNewStatus(req.status);
    setActualRate(req.rate?.toString() || "");
    setActualAmount(req.toAmount?.toString() || "");
  };

  const saveUpdate = () => {
    const payload = {
      id: selected.id,
      status: newStatus,
      adminNote,
      updatedAt: new Date().toISOString(),
      ...(actualRate && { rate: parseFloat(actualRate) }),
      ...(actualAmount && { toAmount: parseFloat(actualAmount) }),
    };
    dispatch({ type: "UPDATE_FOREX", payload });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "forex", message: `Forex for ${selected.guestName} updated to "${newStatus}"`, timestamp: new Date().toISOString() } });
    notify("success", "Updated", `Forex request updated to ${newStatus}`);
    setSelected(null);
  };

  const confirmReceived = (req) => {
    dispatch({ type: "UPDATE_FOREX", payload: { id: req.id, confirmedByGuest: true } });
    notify("success", "Confirmed", "Guest receipt marked as confirmed.");
  };

  const fmt = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const totalPending = data.forexRequests.filter(f => f.status === "pending").reduce((sum, f) => sum + f.fromAmount, 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Forex Management</h2>
          <p className="section-sub">{data.forexRequests.filter(f => f.status === "pending").length} pending requests</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <div className="stat-card" style={{ flex: "1 1 140px" }}>
          <div className="stat-value">{data.forexRequests.length}</div>
          <div className="stat-label">Total Requests</div>
        </div>
        <div className="stat-card" style={{ flex: "1 1 140px" }}>
          <div className="stat-value">{data.forexRequests.filter(f => f.status === "pending").length}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card" style={{ flex: "1 1 140px" }}>
          <div className="stat-value">{data.forexRequests.filter(f => f.status === "completed").length}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search by guest or currency..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Guest</th><th>Exchange</th><th>Rate</th><th>Status</th><th>Confirmed</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>No requests found</td></tr>}
            {filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(req => (
              <tr key={req.id}>
                <td>{req.guestName}</td>
                <td style={{ fontWeight: 700 }}>{req.fromAmount} {req.fromCurrency} → {req.toAmount} GHS</td>
                <td style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>1 {req.fromCurrency} = {req.rate} GHS</td>
                <td><span className={`badge badge-${req.status}`}><span className={`status-dot ${req.status}`} />{req.status}</span></td>
                <td><span className={`badge ${req.confirmedByGuest ? "badge-confirmed" : "badge-pending"}`}>{req.confirmedByGuest ? "✓ Yes" : "Awaiting"}</span></td>
                <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{fmt(req.submittedAt)}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openRequest(req)}>Manage</button>
                    {req.status === "completed" && !req.confirmedByGuest && (
                      <button className="btn btn-success btn-sm" onClick={() => confirmReceived(req)}>✓ Mark Received</button>
                    )}
                  </div>
                </td>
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
                <h3 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>Forex Request</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{selected.guestName}</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ background: "var(--cream)", padding: "16px", borderRadius: "var(--radius-md)", marginBottom: "1rem", textAlign: "center" }}>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 4 }}>Guest Request</div>
                <div style={{ fontFamily: "Cinzel, serif", fontSize: "1.5rem", fontWeight: 700, color: "var(--deep-navy)" }}>
                  {selected.fromAmount} {selected.fromCurrency} → GHS
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Actual Rate (1 {selected.fromCurrency} = ? GHS)</label>
                  <input className="form-input" type="number" step="0.01" value={actualRate} onChange={e => setActualRate(e.target.value)} placeholder="Rate from accounts" />
                </div>
                <div className="form-group">
                  <label className="form-label">Actual GHS Amount</label>
                  <input className="form-input" type="number" step="0.01" value={actualAmount} onChange={e => setActualAmount(e.target.value)} placeholder="Total cedis to return" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Note (visible to guest)</label>
                <textarea className="form-textarea" rows={2} placeholder="e.g. Processing with accounts dept..." value={adminNote} onChange={e => setAdminNote(e.target.value)} />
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
