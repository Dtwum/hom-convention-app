import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useData } from "../contexts/DataContext";
import AdminDashboard from "../modules/admin/AdminDashboard";
import AdminGuests from "../modules/admin/AdminGuests";
import AdminLaundry from "../modules/admin/AdminLaundry";
import AdminForex from "../modules/admin/AdminForex";
import AdminTrips from "../modules/admin/AdminTrips";
import AdminTeam from "../modules/admin/AdminTeam";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: "⊞", section: "Overview" },
  { key: "guests", label: "Guest Management", icon: "👥", section: "Management" },
  { key: "laundry", label: "Laundry Management", icon: "👕", section: "Management" },
  { key: "forex", label: "Forex Management", icon: "💱", section: "Management" },
  { key: "trips", label: "Trip Management", icon: "🗺️", section: "Management" },
  { key: "team", label: "Team Management", icon: "🛡️", section: "Administration" },
];

export default function AdminPortal() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { data } = useData();

  const pendingLaundry = data.laundryRequests.filter(l => l.status === "pending").length;
  const pendingForex = data.forexRequests.filter(f => f.status === "pending").length;
  const total = pendingLaundry + pendingForex;

  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`;

  const pages = { dashboard: AdminDashboard, guests: AdminGuests, laundry: AdminLaundry, forex: AdminForex, trips: AdminTrips, team: AdminTeam };
  const PageComponent = pages[page] || AdminDashboard;
  const pageTitles = { dashboard: "Command Dashboard", guests: "Guest Management", laundry: "Laundry Management", forex: "Forex Management", trips: "Trip Management", team: "Team Management" };
  const pageSubs = {
    dashboard: "Full convention overview",
    guests: "All registered guests and check-in status",
    laundry: "Process and track laundry requests",
    forex: "Manage currency exchange requests",
    trips: "Create trips, manage registrations and roll call",
    team: "Armour Bearers — invite and manage the team",
  };

  const sections = [...new Set(NAV.map(n => n.section))];

  const getBadge = (key) => {
    if (key === "laundry") return pendingLaundry || null;
    if (key === "forex") return pendingForex || null;
    if (key === "dashboard") return total || null;
    return null;
  };

  return (
    <div className="app-layout">
      {sidebarOpen && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 99 }} onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">🛡️</span>
          <div>
            <div className="sidebar-logo-text">Armour Bearers</div>
            <div className="sidebar-logo-sub">Admin Portal</div>
          </div>
        </div>
        <nav>
          {sections.map(sec => (
            <div key={sec} className="nav-section">
              <div className="nav-section-label">{sec}</div>
              {NAV.filter(n => n.section === sec).map(n => (
                <div key={n.key} className={`nav-item ${page === n.key ? "active" : ""}`} onClick={() => { setPage(n.key); setSidebarOpen(false); }}>
                  <span className="nav-item-icon">{n.icon}</span>
                  {n.label}
                  {getBadge(n.key) && <span className="nav-badge">{getBadge(n.key)}</span>}
                </div>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials || "AB"}</div>
            <div>
              <div className="user-name">{user?.firstName} {user?.lastName}</div>
              <div className="user-role">{user?.isLeader ? "⭐ Team Leader" : "Armour Bearer"}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <div className="page-header-title">{pageTitles[page]}</div>
            <div className="page-header-sub">{pageSubs[page]}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {total > 0 && (
              <div style={{ background: "var(--warning-bg)", color: "var(--warning)", padding: "6px 12px", borderRadius: "var(--radius-md)", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" }} onClick={() => setPage("laundry")}>
                🔔 {total} pending
              </div>
            )}
            <div className="user-avatar" style={{ width: 38, height: 38, background: "var(--cream)", color: "var(--gold-dark)", border: "1.5px solid var(--border-strong)", flexShrink: 0 }}>{initials || "AB"}</div>
          </div>
        </header>
        <div className="page-content">
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
