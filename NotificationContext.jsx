import { createContext, useContext, useState, useCallback } from "react";

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const [notifs, setNotifs] = useState([]);

  const notify = useCallback((type, title, message) => {
    const id = Date.now().toString();
    setNotifs(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => setNotifs(prev => prev.filter(n => n.id !== id)), 5000);
  }, []);

  const dismiss = (id) => setNotifs(prev => prev.filter(n => n.id !== id));

  const icons = { success: "✅", error: "❌", info: "🔔", warning: "⚠️" };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div className="notif-container">
        {notifs.map(n => (
          <div key={n.id} className={`notif ${n.type}`}>
            <span className="notif-icon">{icons[n.type] || "🔔"}</span>
            <div className="notif-body">
              <div className="notif-title">{n.title}</div>
              <div className="notif-msg">{n.message}</div>
            </div>
            <span className="notif-close" onClick={() => dismiss(n.id)}>✕</span>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
