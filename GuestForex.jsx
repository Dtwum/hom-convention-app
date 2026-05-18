import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

const CURRENCIES = ["USD", "GBP", "EUR", "CAD", "AUD", "NGN", "ZAR", "KES", "XOF", "JPY"];
const EST_RATES = { USD: 14.2, GBP: 17.9, EUR: 15.5, CAD: 10.5, AUD: 9.4, NGN: 0.009, ZAR: 0.77, KES: 0.11, XOF: 0.024, JPY: 0.095 };

export default function GuestForex() {
  const { user } = useAuth();
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [showForm, setShowForm] = useState(false);
  const [from, setFrom] = useState("USD");
  const [amount, setAmount] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const myRequests = data.forexRequests.filter(f => f.guestId === user?.id);
  const filtered = myRequests.filter(f => {
    if (filter !== "all" && f.status !== filter) return false;
    if (search && !(f.fromCurrency + f.toCurrency).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const estimated = amount && EST_RATES[from] ? (parseFloat(amount) * EST_RATES[from]).toFixed(2) : null;

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) { notify("error", "Error", "Enter a valid amount."); return; }
    const req = {
      id: "f" + Date.now(),
      guestId: user.id,
      guestName: `${user.firstName} ${user.lastName}`,
      fromCurrency: from,
      fromAmount: parseFloat(amount),
      toCurrency: "GHS",
      toAmount: estimated ? parseFloat(estimated) : 0,
      rate: EST_RATES[from] || 0,
      status: "pending",
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      confirmedByGuest: false,
      adminNote: "",
    };
    dispatch({ type: "ADD_FOREX", payload: req });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "forex", message: `Forex request from ${user.firstName} ${user.lastName}: ${amount} ${from} → GHS`, timestamp: new Date().toISOString() } });
    notify("success", "Submitted!", "Your forex request has been sent. An Armour Bearer will collect your currency.");
    setShowForm(false); setAmount(""); setFrom("USD");
  };

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Forex Exchange</h2>
          <p className="section-sub">Exchange your currency — we'll collect it and return cedis</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Request</button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: "1.25rem" }}>
        ℹ️ An Armour Bearer will come to you to collect your currency. The final rate is set by the accounts department.
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search by currency..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💱</div>
          <h3>No requests yet</h3>
          <p>Submit a forex request to exchange your currency</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(req => (
            <div key={req.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
                <div>
                  <div style={{ fontFamily: "Cinzel, serif", fontSize: "1.2rem", fontWeight: 700, color: "var(--deep-navy)", marginBottom: 4 }}>
                    {req.fromAmount} {req.fromCurrency} → {req.toAmount} GHS
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Rate: 1 {req.fromCurrency} = {req.rate} GHS · {fmt(req.submittedAt)}</div>
                </div>
                <span className={`badge badge-${req.status}`}><span className={`status-dot ${req.status}`} />{req.status}</span>
              </div>
              {req.adminNote && <div style={{ fontSize: "0.82rem", padding: "8px 12px", background: "var(--info-bg)", color: "var(--info)", borderRadius: "var(--radius-sm)", marginBottom: 10 }}>📢 {req.adminNote}</div>}
              {req.status === "completed" && !req.confirmedByGuest && (
                <div className="alert alert-warning" style={{ padding: "8px 12px", marginBottom: 0 }}>
                  ⚠️ Please confirm you received your cedis from the Armour Bearer
                </div>
              )}
              {req.confirmedByGuest && <div style={{ fontSize: "0.8rem", color: "var(--success)", fontWeight: 700 }}>✅ Received and confirmed</div>}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>New Forex Request</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Request currency exchange to Ghana Cedis (GHS)</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select className="form-select" value={from} onChange={e => setFrom(e.target.value)}>
                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount</label>
                  <input className="form-input" type="number" min={0} step={0.01} placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
                </div>
              </div>
              {estimated && (
                <div style={{ background: "var(--cream)", borderRadius: "var(--radius-md)", padding: "16px", textAlign: "center", marginBottom: "1rem" }}>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 4 }}>Estimated amount (indicative)</div>
                  <div style={{ fontFamily: "Cinzel, serif", fontSize: "1.8rem", fontWeight: 700, color: "var(--deep-navy)" }}>{parseFloat(estimated).toLocaleString()} GHS</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>Final rate set by accounts department</div>
                </div>
              )}
              <div className="alert alert-info">
                ℹ️ An Armour Bearer will come to your room or find you at the convention to collect your currency.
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
