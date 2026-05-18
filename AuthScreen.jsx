import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useData } from "../contexts/DataContext";
import { useNotifications } from "../contexts/NotificationContext";

function pwdStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

function PwdBars({ pwd }) {
  const s = pwdStrength(pwd);
  const cls = s <= 1 ? "weak" : s <= 2 ? "medium" : "strong";
  return (
    <div className="pwd-strength">
      {[1,2,3,4].map(i => <div key={i} className={`pwd-bar ${i <= s ? `filled ${cls}` : ""}`} />)}
    </div>
  );
}

export default function AuthScreen() {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "", phone: "", country: "", hotel: "", roomNumber: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, registerGuest } = useAuth();
  const { HOTELS } = useData();
  const { notify } = useNotifications();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validateRegister = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.country.trim()) e.country = "Required";
    if (!form.hotel) e.hotel = "Required";
    if (!form.roomNumber.trim()) e.roomNumber = "Required";
    if (form.password.length < 8) e.password = "Min 8 characters";
    if (!/[A-Z]/.test(form.password)) e.password = "Must include uppercase letter";
    if (!/[0-9]/.test(form.password)) e.password = "Must include a number";
    if (!/[^A-Za-z0-9]/.test(form.password)) e.password = "Must include a special character";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    return e;
  };

  const handleLogin = async () => {
    if (!form.email || !form.password) { setErrors({ general: "Email and password required." }); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const res = login(form.email, form.password);
    if (!res.ok) setErrors({ general: res.error });
    setLoading(false);
  };

  const handleRegister = async () => {
    const e = validateRegister();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const res = registerGuest({ firstName: form.firstName, lastName: form.lastName, email: form.email, password: form.password, phone: form.phone, country: form.country, hotel: form.hotel, roomNumber: form.roomNumber });
    if (!res.ok) setErrors({ general: res.error });
    setLoading(false);
  };

  const handleKey = (e) => { if (e.key === "Enter") tab === "login" ? handleLogin() : handleRegister(); };

  return (
    <div className="auth-screen">
      <div className="auth-left">
        <div className="auth-logo">
          <span className="auth-logo-cross">✝</span>
          <h1>House of Miracles</h1>
          <p>Armour Bearers Portal</p>
        </div>
        <p className="auth-quote">"You Are Too Needed To Be Wasted" — Prophet Sampson Amoateng</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h2 style={{ marginBottom: "0.25rem" }}>Welcome</h2>
          <p style={{ fontSize: "0.85rem", marginBottom: "1.5rem" }}>HOM Convention 2025 — Guest Services</p>

          <div className="auth-tabs">
            <button className={`auth-tab ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setErrors({}); }}>Sign In</button>
            <button className={`auth-tab ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setErrors({}); }}>Register</button>
          </div>

          {errors.general && <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>⚠ {errors.general}</div>}

          {tab === "login" ? (
            <div onKeyDown={handleKey}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="your@email.com" value={form.email} onChange={e => set("email", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "0.5rem" }} onClick={handleLogin} disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
              <div className="auth-divider"><span>Demo Accounts</span></div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.8 }}>
                <strong>Guest:</strong> abena@example.com / Test1234!<br />
                <strong>Admin:</strong> leader@hom.org / Admin1234!
              </div>
            </div>
          ) : (
            <div onKeyDown={handleKey} style={{ maxHeight: "65vh", overflowY: "auto", paddingRight: "4px" }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input className="form-input" value={form.firstName} onChange={e => set("firstName", e.target.value)} placeholder="First name" />
                  {errors.firstName && <span className="form-error">{errors.firstName}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input className="form-input" value={form.lastName} onChange={e => set("lastName", e.target.value)} placeholder="Last name" />
                  {errors.lastName && <span className="form-error">{errors.lastName}</span>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="your@email.com" />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="+233 XX XXX XXXX" />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input className="form-input" value={form.country} onChange={e => set("country", e.target.value)} placeholder="Country of residence" />
                {errors.country && <span className="form-error">{errors.country}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Hotel</label>
                  <select className="form-select" value={form.hotel} onChange={e => set("hotel", e.target.value)}>
                    <option value="">Select hotel...</option>
                    {HOTELS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                  {errors.hotel && <span className="form-error">{errors.hotel}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Room Number</label>
                  <input className="form-input" value={form.roomNumber} onChange={e => set("roomNumber", e.target.value)} placeholder="e.g. 304" />
                  {errors.roomNumber && <span className="form-error">{errors.roomNumber}</span>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder="Min 8 chars, uppercase, number, symbol" />
                {form.password && <PwdBars pwd={form.password} />}
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input className="form-input" type="password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)} placeholder="Re-enter password" />
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "0.5rem" }} onClick={handleRegister} disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
