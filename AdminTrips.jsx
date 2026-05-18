import { useState } from "react";
import { useData } from "../../contexts/DataContext";
import { useNotifications } from "../../contexts/NotificationContext";

export default function AdminTrips() {
  const { data, dispatch } = useData();
  const { notify } = useNotifications();
  const [view, setView] = useState("list"); // list | create | detail
  const [selected, setSelected] = useState(null);
  const [rollTab, setRollTab] = useState("departure");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", description: "", date: "", departureTime: "", returnTime: "", meetingPoint: "", capacity: 30 });

  const filtered = data.trips.filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()));

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const createTrip = () => {
    if (!form.title || !form.date) { notify("error", "Error", "Title and date are required."); return; }
    const trip = { id: "t" + Date.now(), ...form, capacity: parseInt(form.capacity) || 30, status: "upcoming", createdAt: new Date().toISOString(), registrations: [], departureRoll: {}, returnRoll: {} };
    dispatch({ type: "ADD_TRIP", payload: trip });
    dispatch({ type: "ADD_ACTIVITY", payload: { id: "act" + Date.now(), type: "trip", message: `New trip created: ${form.title}`, timestamp: new Date().toISOString() } });
    notify("success", "Created!", `Trip "${form.title}" created.`);
    setView("list");
    setForm({ title: "", description: "", date: "", departureTime: "", returnTime: "", meetingPoint: "", capacity: 30 });
  };

  const setRoll = (trip, rollType, guestId, present) => {
    dispatch({ type: "SET_ROLL", payload: { tripId: trip.id, rollType: rollType + "Roll", guestId, present } });
  };

  const getGuest = (id) => data.guests.find(g => g.id === id);

  const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  if (view === "create") return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.5rem" }}>
        <button className="btn btn-ghost" onClick={() => setView("list")}>← Back</button>
        <h2 className="section-title" style={{ margin: 0 }}>Create New Trip</h2>
      </div>
      <div className="card" style={{ maxWidth: 620 }}>
        <div className="form-group">
          <label className="form-label">Trip Title</label>
          <input className="form-input" value={form.title} onChange={e => setF("title", e.target.value)} placeholder="e.g. Cape Coast Heritage Tour" />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={form.description} onChange={e => setF("description", e.target.value)} placeholder="What guests can expect..." rows={3} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Trip Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e => setF("date", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Capacity</label>
            <input className="form-input" type="number" value={form.capacity} onChange={e => setF("capacity", e.target.value)} min={1} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Departure Time</label>
            <input className="form-input" type="time" value={form.departureTime} onChange={e => setF("departureTime", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Return Time</label>
            <input className="form-input" type="time" value={form.returnTime} onChange={e => setF("returnTime", e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Meeting Point</label>
          <input className="form-input" value={form.meetingPoint} onChange={e => setF("meetingPoint", e.target.value)} placeholder="e.g. Hotel Lobby, Main Entrance" />
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: "0.5rem" }}>
          <button className="btn btn-secondary" onClick={() => setView("list")}>Cancel</button>
          <button className="btn btn-primary" onClick={createTrip}>Create Trip</button>
        </div>
      </div>
    </div>
  );

  if (view === "detail" && selected) {
    const trip = data.trips.find(t => t.id === selected.id) || selected;
    const guests = trip.registrations.map(id => getGuest(id)).filter(Boolean);
    const dRoll = trip.departureRoll || {};
    const rRoll = trip.returnRoll || {};
    const dPresent = Object.values(dRoll).filter(Boolean).length;
    const rPresent = Object.values(rRoll).filter(Boolean).length;

    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.5rem" }}>
          <button className="btn btn-ghost" onClick={() => setView("list")}>← Back</button>
          <div>
            <h2 className="section-title" style={{ margin: 0 }}>{trip.title}</h2>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 2 }}>{fmt(trip.date)} · {trip.departureTime} → {trip.returnTime}</p>
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
          <div className="stat-card"><div className="stat-value">{trip.registrations.length}</div><div className="stat-label">Registered</div></div>
          <div className="stat-card"><div className="stat-value">{trip.capacity - trip.registrations.length}</div><div className="stat-label">Spots Left</div></div>
          <div className="stat-card"><div className="stat-value">{dPresent}/{guests.length}</div><div className="stat-label">Departed</div></div>
          <div className="stat-card"><div className="stat-value">{rPresent}/{guests.length}</div><div className="stat-label">Returned</div></div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Roll Call</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className={`btn btn-sm ${rollTab === "departure" ? "btn-primary" : "btn-secondary"}`} onClick={() => setRollTab("departure")}>Departure</button>
              <button className={`btn btn-sm ${rollTab === "return" ? "btn-primary" : "btn-secondary"}`} onClick={() => setRollTab("return")}>Return</button>
            </div>
          </div>
          {guests.length === 0 ? (
            <div className="empty-state" style={{ padding: "1.5rem" }}>No guests registered for this trip</div>
          ) : (
            <div>
              <div style={{ marginBottom: "1rem", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                {rollTab === "departure" ? "Mark guests present before departure" : "Mark guests as returned"}
              </div>
              {guests.map(g => {
                const roll = rollTab === "departure" ? dRoll : rRoll;
                const present = roll[g.id];
                const missing = present === false;
                return (
                  <div key={g.id} className="roll-call-item">
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: present ? "var(--success-bg)" : missing ? "var(--danger-bg)" : "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.82rem", color: present ? "var(--success)" : missing ? "var(--danger)" : "var(--gold-dark)", flexShrink: 0 }}>
                        {g.firstName[0]}{g.lastName[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{g.firstName} {g.lastName}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{g.hotel} · Room {g.roomNumber}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className={`btn btn-sm ${present === true ? "btn-success" : "btn-secondary"}`} onClick={() => setRoll(trip, rollTab, g.id, true)}>✓ Present</button>
                      <button className={`btn btn-sm ${present === false ? "btn-danger" : "btn-secondary"}`} onClick={() => setRoll(trip, rollTab, g.id, false)}>✗ Absent</button>
                    </div>
                  </div>
                );
              })}
              {Object.values(rollTab === "departure" ? dRoll : rRoll).some(v => v === false) && (
                <div className="alert alert-danger" style={{ marginTop: "1rem" }}>
                  ⚠️ {Object.values(rollTab === "departure" ? dRoll : rRoll).filter(v => v === false).length} guest(s) marked absent — follow up immediately!
                </div>
              )}
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <div className="card-header"><span className="card-title">Registered Guests</span></div>
          {guests.length === 0 ? (
            <div className="empty-state" style={{ padding: "1rem" }}>No registrations yet</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Guest</th><th>Contact</th><th>Hotel</th><th>Room</th></tr></thead>
                <tbody>
                  {guests.map(g => (
                    <tr key={g.id}>
                      <td>{g.firstName} {g.lastName}</td>
                      <td style={{ fontSize: "0.82rem" }}>{g.phone}</td>
                      <td style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{g.hotel}</td>
                      <td>{g.roomNumber}</td>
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

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h2 className="section-title">Trip Management</h2>
          <p className="section-sub">{data.trips.length} trips · {data.trips.reduce((s, t) => s + t.registrations.length, 0)} total registrations</p>
        </div>
        <button className="btn btn-primary" onClick={() => setView("create")}>+ Create Trip</button>
      </div>

      <div className="search-bar" style={{ marginBottom: "1.25rem" }}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search trips..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <h3>No trips yet</h3>
          <p>Create your first excursion trip</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(trip => {
            const pct = Math.round((trip.registrations.length / trip.capacity) * 100);
            return (
              <div key={trip.id} className="card" style={{ cursor: "pointer" }} onClick={() => { setSelected(trip); setView("detail"); }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontFamily: "Cinzel, serif", fontSize: "1rem", marginBottom: 6 }}>{trip.title}</h3>
                    <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)", marginBottom: 10 }}>{trip.description}</p>
                    <div style={{ display: "flex", gap: 16, fontSize: "0.8rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                      <span>📅 {fmt(trip.date)}</span>
                      <span>🕐 {trip.departureTime} — {trip.returnTime}</span>
                      <span>📍 {trip.meetingPoint}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontFamily: "Cinzel, serif", fontSize: "1.3rem", fontWeight: 700, color: "var(--deep-navy)" }}>{trip.registrations.length}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>of {trip.capacity}</div>
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
