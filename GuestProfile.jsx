import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";

export default function GuestProfile() {
  const { user } = useAuth();
  const { data } = useData();
  const myLaundry = data.laundryRequests.filter(l => l.guestId === user?.id);
  const myForex = data.forexRequests.filter(f => f.guestId === user?.id);
  const myTrips = data.trips.filter(t => t.registrations.includes(user?.id));

  const rows = [
    { label: "Full Name", value: `${user?.firstName} ${user?.lastName}` },
    { label: "Email", value: user?.email },
    { label: "Phone", value: user?.phone },
    { label: "Country", value: user?.country },
    { label: "Hotel", value: user?.hotel },
    { label: "Room Number", value: user?.roomNumber },
    { label: "Check-In Status", value: user?.checkedIn ? "✅ Checked In" : "⏳ Not Yet Checked In" },
    { label: "Member Since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—" },
  ];

  const history = [
    ...myLaundry.map(l => ({ type: "Laundry", icon: "👕", status: l.status, date: l.submittedAt, desc: l.items.map(i => `${i.qty}× ${i.name}`).join(", ") })),
    ...myForex.map(f => ({ type: "Forex", icon: "💱", status: f.status, date: f.submittedAt, desc: `${f.fromAmount} ${f.fromCurrency} → ${f.toAmount} GHS` })),
    ...myTrips.map(t => ({ type: "Trip", icon: "🗺️", status: "registered", date: t.createdAt, desc: t.title })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div>
      <h2 className="section-title" style={{ marginBottom: "1.5rem" }}>My Profile</h2>
      <div className="two-col" style={{ marginBottom: "1.5rem" }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Personal Details</span></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {rows.map(r => (
              <div key={r.label} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: "0.88rem", paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-muted)", flexShrink: 0 }}>{r.label}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: 700, textAlign: "right" }}>{r.value || "—"}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="stats-grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "1rem" }}>
            <div className="stat-card"><div className="stat-value">{myLaundry.length}</div><div className="stat-label">Laundry</div></div>
            <div className="stat-card"><div className="stat-value">{myForex.length}</div><div className="stat-label">Forex</div></div>
            <div className="stat-card"><div className="stat-value">{myTrips.length}</div><div className="stat-label">Trips</div></div>
            <div className="stat-card"><div className="stat-value">{myLaundry.filter(l => l.status === "completed").length}</div><div className="stat-label">Completed</div></div>
          </div>
          <div className="alert alert-info">
            <div>
              <strong>Need help?</strong><br />
              <span style={{ fontSize: "0.82rem" }}>Contact an Armour Bearer at the convention desk or approach any team member in the gold vest.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Service History</span></div>
        {history.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <div>No service history yet</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Type</th><th>Description</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {history.map((h, i) => (
                  <tr key={i}>
                    <td>{h.icon} {h.type}</td>
                    <td>{h.desc}</td>
                    <td><span className={`badge badge-${h.status}`}>{h.status}</span></td>
                    <td style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{new Date(h.date).toLocaleDateString("en-GB")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
