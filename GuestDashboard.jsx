import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";

function StatusCard({ label, value, icon, status }) {
  const colors = { pending: "#D69E2E", processing: "#3182CE", completed: "#38A169", cancelled: "#E53E3E" };
  return (
    <div className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ fontSize: "2rem", opacity: 0.8 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: 700, marginBottom: 4 }}>{label}</div>
        <div style={{ fontFamily: "Cinzel, serif", fontSize: "1.6rem", fontWeight: 700, color: "var(--deep-navy)" }}>{value}</div>
      </div>
      {status && <span className={`badge badge-${status}`}>{status}</span>}
    </div>
  );
}

export default function GuestDashboard() {
  const { user } = useAuth();
  const { data } = useData();

  const myLaundry = data.laundryRequests.filter(l => l.guestId === user?.id);
  const myForex = data.forexRequests.filter(f => f.guestId === user?.id);
  const myTrips = data.trips.filter(t => t.registrations.includes(user?.id));

  const latestLaundry = myLaundry[myLaundry.length - 1];
  const latestForex = myForex[myForex.length - 1];

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      <div className="card" style={{ marginBottom: "1.5rem", background: "var(--deep-navy)", border: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(200,168,75,0.2)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--gold)", fontSize: "1.3rem", color: "var(--gold)", fontWeight: 700, flexShrink: 0 }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <div style={{ fontFamily: "Cinzel, serif", color: "var(--white)", fontSize: "1.15rem", fontWeight: 600 }}>
              Welcome, {user?.firstName}! 🙏
            </div>
            <div style={{ color: "var(--gold)", fontSize: "0.82rem", marginTop: 2 }}>
              {user?.hotel} · Room {user?.roomNumber}
            </div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.78rem", marginTop: 2 }}>
              {user?.country} · {user?.checkedIn ? "✅ Checked In" : "⏳ Not Yet Checked In"}
            </div>
          </div>
        </div>
      </div>

      <h3 className="section-title" style={{ marginBottom: "1rem" }}>Service Overview</h3>
      <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card">
          <div className="stat-icon">👕</div>
          <div className="stat-value">{myLaundry.length}</div>
          <div className="stat-label">Laundry Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💱</div>
          <div className="stat-value">{myForex.length}</div>
          <div className="stat-label">Forex Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🗺️</div>
          <div className="stat-value">{myTrips.length}</div>
          <div className="stat-label">Trips Registered</div>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: "1.5rem" }}>
        {latestLaundry ? (
          <div className="card">
            <div className="card-header">
              <span className="card-title">👕 Latest Laundry</span>
              <span className={`badge badge-${latestLaundry.status}`}>{latestLaundry.status}</span>
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 8 }}>
              {latestLaundry.items.map(i => `${i.qty}× ${i.name}`).join(", ")}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Submitted {fmt(latestLaundry.submittedAt)}</div>
            {latestLaundry.status === "completed" && !latestLaundry.confirmedByGuest && (
              <div className="alert alert-warning" style={{ marginTop: 12, padding: "8px 12px" }}>
                ⚠️ Please confirm you received your laundry
              </div>
            )}
            {latestLaundry.adminNote && (
              <div style={{ marginTop: 8, fontSize: "0.8rem", color: "var(--text-muted)", fontStyle: "italic" }}>Note: {latestLaundry.adminNote}</div>
            )}
          </div>
        ) : (
          <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120 }}>
            <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>👕</div>
              <div style={{ fontSize: "0.85rem" }}>No laundry requests yet</div>
            </div>
          </div>
        )}
        {latestForex ? (
          <div className="card">
            <div className="card-header">
              <span className="card-title">💱 Latest Forex</span>
              <span className={`badge badge-${latestForex.status}`}>{latestForex.status}</span>
            </div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--deep-navy)", marginBottom: 4 }}>
              {latestForex.fromAmount} {latestForex.fromCurrency} → {latestForex.toAmount} {latestForex.toCurrency}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Rate: 1 {latestForex.fromCurrency} = {latestForex.rate} {latestForex.toCurrency}</div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 6 }}>Submitted {fmt(latestForex.submittedAt)}</div>
          </div>
        ) : (
          <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120 }}>
            <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>💱</div>
              <div style={{ fontSize: "0.85rem" }}>No forex requests yet</div>
            </div>
          </div>
        )}
      </div>

      {myTrips.length > 0 && (
        <div>
          <h3 className="section-title" style={{ marginBottom: "1rem" }}>My Upcoming Trips</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {myTrips.map(trip => (
              <div key={trip.id} className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ fontSize: "2rem" }}>🗺️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "var(--deep-navy)" }}>{trip.title}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{new Date(trip.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · Departs {trip.departureTime}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Meeting Point: {trip.meetingPoint}</div>
                </div>
                <span className="badge badge-gold">{trip.registrations.length} going</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
