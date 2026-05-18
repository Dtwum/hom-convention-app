import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useData } from "../contexts/DataContext";
import { useNotifications } from "../contexts/NotificationContext";
import GuestDashboard from "../modules/guest/GuestDashboard";
import GuestLaundry from "../modules/guest/GuestLaundry";
import GuestForex from "../modules/guest/GuestForex";
import GuestTrips from "../modules/guest/GuestTrips";
import GuestProfile from "../modules/guest/GuestProfile";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: "⊞" },
  { key: "laundry", label: "Laundry", icon: "👕" },
  { key: "forex", label: "Forex Exchange", icon: "💱" },
  { key: "trips", label: "Excursion Trips", icon: "🗺️" },
  { key: "profile", label: "My Profile", icon: "👤" },
];

export default function GuestPortal() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { data } = useData();

  const myLaundry = data.laundryRequests.filter(l => l.guestId === user?.id);
  const myForex = data.forexRequests.filter(f => f.guestId === user?.id);
  const myTrips = data.trips.filter(t => t.registrations.includes(user?.id));
  const pendingCount = myLaundry.filter(l => l.status === "pending").length + myForex.filter(f => f.status === "pending").length;

  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`;

  const pages = { dashboard: GuestDashboard, laundry: GuestLaundry, forex: GuestForex, trips: GuestTrips, profile: GuestProfile };
  const PageComponent = pages[page] || GuestDashboard;

  const pageTitles = { dashboard: "My Dashboard", laundry: "Laundry Service", forex: "Forex Exchange", trips: "Excursion Trips", profile: "My Profile" };
  const pageSubs = {
    dashboard: "Overview of your convention services",
    laundry: "Submit and track your laundry requests",
    forex: "Currency exchange service",
    trips: "Browse and register for excursion trips",
    profile: "Your hotel and personal details",
  };

  return (
    <div className="app-layout">
      {sidebarOpen && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 99 }} onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">✝</span>
          <div>
            <div className="sidebar-logo-text">House of Miracles</div>
            <div className="sidebar-logo-sub">Convention 2025</div>
          </div>
        </div>
        <nav className="nav-section">
          <div className="nav-section-label">Guest Services</div>
          {NAV.map(n => (
            <div key={n.key} className={`nav-item ${page === n.key ? "active" : ""}`} onClick={() => { setPage(n.key); setSidebarOpen(false); }}>
              <span className="nav-item-icon">{n.icon}</span>
              {n.label}
              {n.key === "dashboard" && pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div>
              <div className="user-name">{user?.firstName} {user?.lastName}</div>
              <div className="user-role">Convention Guest</div>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <button style={{ display: "none", background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer" }} className="mobile-menu" onClick={() => setSidebarOpen(true)}>☰</button>
          <div>
            <div className="page-header-title">{pageTitles[page]}</div>
            <div className="page-header-sub">{pageSubs[page]}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right", fontSize: "0.78rem", color: "var(--text-muted)", display: "none" }}>
              <div style={{ color: "var(--text-secondary)", fontWeight: 700 }}>{user?.hotel}</div>
              <div>Room {user?.roomNumber}</div>
            </div>
            <div className="user-avatar" style={{ width: 38, height: 38, background: "var(--cream)", color: "var(--gold-dark)", border: "1.5px solid var(--border-strong)", flexShrink: 0 }}>{initials}</div>
          </div>
        </header>
        <div className="page-content">
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
