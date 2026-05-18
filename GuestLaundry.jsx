import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

const LAUNDRY_ITEMS = ["Shirts", "Trousers", "Suit Jacket", "Dress Shirts", "Blouses", "Skirts", "Dresses", "T-Shirts", "Underwear", "Socks", "Suits", "Ties", "Scarves", "Shorts", "Jeans", "Other"];

export default function GuestLaundry() {
  const { user } = useAuth();
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState([{ name: "", qty: 1 }]);
  const [notes, setNotes] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const myRequests = data.laundryRequests.filter(l => l.guestId === user?.id);
  const filtered = myRequests.filter(l => {
    if (filter !== "all" && l.status !== filter) return false;
    if (search && !l.items.map(i => i.name).join(" ").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const addItem = () => setItems(prev => [...prev, { name: "", qty: 1 }]);
  const removeItem = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const updateItem = (i, k, v) => setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [k]: v } : item));

  const handleSubmit = () => {
    const valid = items.filter(i => i.name.trim());
    if (!valid.length) { notify("error", "Error", "Add at least one item."); return; }
    const req = {
      id: "l" + Date.now(),
      guestId: user.id,
      guestName: `${user.firstName} ${user.lastName}`,
      items: valid,
      notes,
      status: "pending",
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      confirmedByGuest: false,
      adminNote: "",
    };
    dispatch({ type: "ADD_LAUNDRY", payload: req });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "laundry", message: `New laundry from ${user.firstName} ${user.lastName}`, timestamp: new Date().toISOString() } });
    notify("success", "Submitted!", "Your laundry request has been sent to the team.");
    setShowForm(false); setItems([{ name: "", qty: 1 }]); setNotes("");
  };

  const confirmReceived = (req) => {
    dispatch({ type: "UPDATE_LAUNDRY", payload: { id: req.id, confirmedByGuest: true } });
    notify("success", "Confirmed!", "Thank you for confirming receipt.");
  };

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Laundry Service</h2>
          <p className="section-sub">Submit items to the team — track status in real time</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Request</button>
      </div>

      {/* Search & Filter */}
      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Requests list */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👕</div>
          <h3>No requests found</h3>
          <p>Submit a laundry request to get started</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(req => (
            <div key={req.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--deep-navy)", marginBottom: 4 }}>
                    {req.items.map(i => `${i.qty}× ${i.name}`).join(", ")}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Submitted: {fmt(req.submittedAt)}</div>
                </div>
                <span className={`badge badge-${req.status}`}><span className={`status-dot ${req.status}`} />{req.status}</span>
              </div>
              {req.notes && <div style={{ fontSize: "0.83rem", color: "var(--text-muted)", fontStyle: "italic", marginBottom: 10 }}>"{req.notes}"</div>}
              {req.adminNote && <div style={{ fontSize: "0.82rem", padding: "8px 12px", background: "var(--info-bg)", color: "var(--info)", borderRadius: "var(--radius-sm)", marginBottom: 10 }}>📢 Team note: {req.adminNote}</div>}
              {req.status === "completed" && !req.confirmedByGuest && (
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="alert alert-warning" style={{ flex: 1, marginBottom: 0, padding: "8px 12px" }}>⚠️ Please confirm you received your laundry</div>
                  <button className="btn btn-success btn-sm" onClick={() => confirmReceived(req)}>✓ Confirm Receipt</button>
                </div>
              )}
              {req.confirmedByGuest && <div style={{ fontSize: "0.8rem", color: "var(--success)", fontWeight: 700 }}>✅ Receipt confirmed</div>}
            </div>
          ))}
        </div>
      )}

      {/* New Request Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>New Laundry Request</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>List the items you'd like laundered</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: "1rem" }}>
                {items.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <select className="form-select" style={{ flex: 2 }} value={item.name} onChange={e => updateItem(i, "name", e.target.value)}>
                      <option value="">Select item...</option>
                      {LAUNDRY_ITEMS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <input className="form-input" style={{ width: 70 }} type="number" min={1} max={20} value={item.qty} onChange={e => updateItem(i, "qty", parseInt(e.target.value) || 1)} />
                    {items.length > 1 && <button className="btn btn-ghost btn-icon" onClick={() => removeItem(i)} style={{ color: "var(--danger)" }}>✕</button>}
                  </div>
                ))}
                <button className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }} onClick={addItem}>+ Add Item</button>
              </div>
              <div className="form-group">
                <label className="form-label">Special Instructions (optional)</label>
                <textarea className="form-textarea" placeholder="e.g. fragrance-free, handle delicately..." value={notes} onChange={e => setNotes(e.target.value)} rows={3} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Submit Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
