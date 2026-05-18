import { createContext, useContext, useState, useEffect } from "react";
import { useData } from "./DataContext";
import { useNotifications } from "./NotificationContext";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data, dispatch } = useData();
  const { notify } = useNotifications();

  useEffect(() => {
    const saved = localStorage.getItem("hom_user");
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    // Check admins
    const admin = data.admins.find(a => a.email.toLowerCase() === email.toLowerCase() && a.password === password);
    if (admin) {
      const u = { ...admin, role: admin.setupComplete ? "admin" : "admin_pending" };
      setUser(u);
      localStorage.setItem("hom_user", JSON.stringify(u));
      return { ok: true };
    }
    // Check guests
    const guest = data.guests.find(g => g.email.toLowerCase() === email.toLowerCase() && g.password === password);
    if (guest) {
      const u = { ...guest, role: "guest" };
      setUser(u);
      localStorage.setItem("hom_user", JSON.stringify(u));
      return { ok: true };
    }
    return { ok: false, error: "Invalid email or password." };
  };

  const registerGuest = (formData) => {
    const exists = data.guests.find(g => g.email.toLowerCase() === formData.email.toLowerCase());
    if (exists) return { ok: false, error: "Email already registered." };
    const newGuest = {
      id: Date.now().toString(),
      ...formData,
      role: "guest",
      createdAt: new Date().toISOString(),
      status: "active",
      checkedIn: false,
    };
    dispatch({ type: "ADD_GUEST", payload: newGuest });
    const u = { ...newGuest, role: "guest" };
    setUser(u);
    localStorage.setItem("hom_user", JSON.stringify(u));
    notify("success", "Welcome!", `Account created. Welcome to HOM Convention, ${formData.firstName}!`);
    return { ok: true };
  };

  const completeAdminSetup = (adminData) => {
    dispatch({ type: "UPDATE_ADMIN", payload: { ...user, ...adminData, setupComplete: true } });
    const u = { ...user, ...adminData, role: "admin", setupComplete: true };
    setUser(u);
    localStorage.setItem("hom_user", JSON.stringify(u));
    notify("success", "Setup Complete", "Welcome to the Armour Bearers portal!");
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("hom_user");
  };

  const refreshUser = () => {
    if (!user) return;
    if (user.role === "guest") {
      const fresh = data.guests.find(g => g.id === user.id);
      if (fresh) {
        const u = { ...fresh, role: "guest" };
        setUser(u);
        localStorage.setItem("hom_user", JSON.stringify(u));
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, registerGuest, completeAdminSetup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
