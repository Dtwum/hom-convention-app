import { useData } from "../../contexts/DataContext";

export default function AdminDashboard() {
  const { data } = useData();

  const stats = [
    { label: "Total Guests", value: data.guests.length, icon: "👥" },
    { label: "Checked In", value: data.guests.filter(g => g.checkedIn).length, icon: "✅" },
    { label: "Laundry Pending", value: data.laundryRequests.filter(l => l.status === "pending").length, icon: "👕" },
    { label: "Forex Pending", value: data.forexRequests.filter(f => f.status === "pending").length, icon: "💱" },
    { label: "Active Trips", value: data.trips.filter(t => t.status === "upcoming").length, icon: "🗺️" },
    { label: "Armour Bearers", value: data.admins.filter(a => a.setupComplete).length, icon: "🛡️" },
  ];

  const fmt = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const serviceBreakdown = [
    { label: "Laundry Total", total: data.laundryRequests.length, pending: data.laundryRequests.filter(l=>l.status==="pending").length, processing: data.laundryRequests.filter(l=>l.status==="processing").length, completed: data.laundryRequests.filter(l=>l.status==="completed").length },
    { label: "Forex Total", total: data.forexRequests.length, pending: data.forexRequests.filter(f=>f.status==="pending").length, processing: data.forexRequests.filter(f=>f.status==="processing").length, completed: data.forexRequests.filter(f=>f.status==="completed").length },
  ];

  return (
    <div>
      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col" style={{ marginBottom: "1.5rem" }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Service Breakdown</span></div>
          {serviceBreakdown.map(s => (
            <div key={s.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{s.label}</span>
                <span style={{ color: "var(--text-muted)" }}>{s.total} total</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="badge badge-pending">⏳ {s.pending} Pending</span>
                <span className="badge badge-processing">🔄 {s.processing} Processing</span>
                <span className="badge badge-completed">✓ {s.completed} Done</span>
              </div>
              {s !== serviceBreakdown[serviceBreakdown.length-1] && <hr className="gold-divider" style={{ margin: "12px 0" }} />}
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Hotel Distribution</span></div>
          {[...new Set(data.guests.map(g => g.hotel))].map(hotel => {
            const count = data.guests.filter(g => g.hotel === hotel).length;
            const pct = Math.round((count / data.guests.length) * 100) || 0;
            return (
              <div key={hotel} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: 4 }}>
                  <span style={{ color: "var(--text-secondary)" }}>{hotel}</span>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{count}</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Activity Feed</span></div>
        {data.activityLog.length === 0 ? (
          <div className="empty-state" style={{ padding: "1.5rem" }}>No activity yet</div>
        ) : (
          <div className="timeline">
            {data.activityLog.slice(0, 10).map(act => (
              <div key={act.id} className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-time">{fmt(act.timestamp)}</div>
                  <div className="timeline-text">{act.message}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
