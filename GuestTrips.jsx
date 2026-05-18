import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

export default function GuestTrips() {
  const { user } = useAuth();
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = data.trips.filter(trip => {
    if (filter === "mine" && !trip.registrations.includes(user?.id)) return false;
    if (filter === "available" && trip.registrations.includes(user?.id)) return false;
    if (search && !trip.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const register = (trip) => {
    if (trip.registrations.length >= trip.capacity) { notify("error", "Full", "This trip is at full capacity."); return; }
    dispatch({ type: "REGISTER_TRIP", payload: { tripId: trip.id, guestId: user.id } });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "trip", message: `${user.firstName} ${user.lastName} registered for ${trip.title}`, timestamp: new Date().toISOString() } });
    notify("success", "Registered!", `You're registered for ${trip.title}`);
  };

  const unregister = (trip) => {
    dispatch({ type: "UNREGISTER_TRIP", payload: { tripId: trip.id, guestId: user.id } });
    notify("info", "Unregistered", `Removed from ${trip.title}`);
  };

  const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Excursion Trips</h2>
          <p className="section-sub">Register for convention excursions</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search trips..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Trips</option>
          <option value="mine">My Trips</option>
          <option value="available">Available</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <h3>No trips found</h3>
          <p>Check back soon for excursion details</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filtered.map(trip => {
            const isRegistered = trip.registrations.includes(user?.id);
            const pct = (trip.registrations.length / trip.capacity) * 100;
            const full = trip.registrations.length >= trip.capacity;
            return (
              <div key={trip.id} className="card" style={{ border: isRegistered ? "2px solid var(--gold)" : undefined }}>
                {isRegistered && <div style={{ background: "var(--gold)", color: "var(--deep-navy)", fontSize: "0.72rem", fontWeight: 700, padding: "4px 12px", borderRadius: "var(--radius-sm)", marginBottom: 12, display: "inline-block", letterSpacing: "0.5px" }}>✓ YOU'RE REGISTERED</div>}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontFamily: "Cinzel, serif", fontSize: "1.05rem", marginBottom: 6 }}>{trip.title}</h3>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 10 }}>{trip.description}</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      <span>📅 {fmt(trip.date)}</span>
                      <span>🕐 Departs {trip.departureTime} · Returns {trip.returnTime}</span>
                      <span>📍 {trip.meetingPoint}</span>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>
                    <span>Capacity</span>
                    <span>{trip.registrations.length} / {trip.capacity}</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%`, background: full ? "var(--danger)" : undefined }} /></div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  {isRegistered ? (
                    <button className="btn btn-danger btn-sm" onClick={() => unregister(trip)}>Unregister</button>
                  ) : full ? (
                    <button className="btn btn-secondary btn-sm" disabled>Trip Full</button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => register(trip)}>Register for Trip</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
