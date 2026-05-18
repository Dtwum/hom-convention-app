import { useState } from "react";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

export default function AdminGuests() {
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [hotel, setHotel] = useState("all");
  const [selected, setSelected] = useState(null);

  const hotels = [...new Set(data.guests.map(g => g.hotel))];

  const filtered = data.guests.filter(g => {
    const name = `${g.firstName} ${g.lastName} ${g.email} ${g.phone}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase())) return false;
    if (filter === "checkedIn" && !g.checkedIn) return false;
    if (filter === "notCheckedIn" && g.checkedIn) return false;
    if (hotel !== "all" && g.hotel !== hotel) return false;
    return true;
  });

  const toggleCheckIn = (guest) => {
    dispatch({ type: "UPDATE_GUEST", payload: { id: guest.id, checkedIn: !guest.checkedIn } });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "checkin", message: `${guest.firstName} ${guest.lastName} ${!guest.checkedIn ? "checked in" : "check-in reversed"} at ${guest.hotel}`, timestamp: new Date().toISOString() } });
    notify("success", !guest.checkedIn ? "Checked In" : "Reversed", `${guest.firstName} ${guest.lastName}`);
    if (selected?.id === guest.id) setSelected(prev => ({ ...prev, checkedIn: !prev.checkedIn }));
  };

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Guest Management</h2>
          <p className="section-sub">{data.guests.length} registered guests · {data.guests.filter(g => g.checkedIn).length} checked in</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search guests..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Guests</option>
          <option value="checkedIn">Checked In</option>
          <option value="notCheckedIn">Not Checked In</option>
        </select>
        <select className="form-select" style={{ width: "auto" }} value={hotel} onChange={e => setHotel(e.target.value)}>
          <option value="all">All Hotels</option>
          {hotels.map(h => <option key={h} value={h}>{h}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Guest</th><th>Contact</th><th>Country</th><th>Hotel</th><th>Room</th><th>Check-In</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>No guests found</td></tr>
            )}
            {filtered.map(g => (
              <tr key={g.id} style={{ cursor: "pointer" }} onClick={() => setSelected(g)}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.82rem", color: "var(--gold-dark)", flexShrink: 0 }}>
                      {g.firstName[0]}{g.lastName[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{g.firstName} {g.lastName}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Joined {fmt(g.createdAt)}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontSize: "0.82rem" }}>{g.email}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{g.phone}</div>
                </td>
                <td style={{ color: "var(--text-secondary)" }}>{g.country}</td>
                <td style={{ fontSize: "0.82rem", color: "var(--text-secondary)", maxWidth: 160 }}>{g.hotel}</td>
                <td style={{ fontWeight: 700 }}>{g.roomNumber}</td>
                <td>
                  <span className={`badge ${g.checkedIn ? "badge-confirmed" : "badge-pending"}`}>
                    {g.checkedIn ? "✓ In" : "⏳ Pending"}
                  </span>
                </td>
                <td onClick={e => e.stopPropagation()}>
                  <button className={`btn btn-sm ${g.checkedIn ? "btn-secondary" : "btn-success"}`} onClick={() => toggleCheckIn(g)}>
                    {g.checkedIn ? "Reverse" : "Check In"}
                  </button>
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
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "var(--gold-dark)", border: "2px solid var(--border-strong)", flexShrink: 0 }}>
                  {selected.firstName[0]}{selected.lastName[0]}
                </div>
                <div>
                  <h3 style={{ fontFamily: "Cinzel, serif" }}>{selected.firstName} {selected.lastName}</h3>
                  <span className={`badge ${selected.checkedIn ? "badge-confirmed" : "badge-pending"}`}>{selected.checkedIn ? "Checked In" : "Not Checked In"}</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              {[
                ["Email", selected.email], ["Phone", selected.phone], ["Country", selected.country],
                ["Hotel", selected.hotel], ["Room", selected.roomNumber],
                ["Registered", fmt(selected.createdAt)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: "0.88rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>{k}</span>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop: "1rem" }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Services</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="badge badge-gold">👕 {data.laundryRequests.filter(l => l.guestId === selected.id).length} Laundry</span>
                  <span className="badge badge-gold">💱 {data.forexRequests.filter(f => f.guestId === selected.id).length} Forex</span>
                  <span className="badge badge-gold">🗺️ {data.trips.filter(t => t.registrations.includes(selected.id)).length} Trips</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Close</button>
              <button className={`btn ${selected.checkedIn ? "btn-danger" : "btn-success"}`} onClick={() => toggleCheckIn(selected)}>
                {selected.checkedIn ? "Reverse Check-In" : "Mark as Checked In"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
