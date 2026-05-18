import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function AdminSetup() {
  const { user, completeAdminSetup } = useAuth();
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (Object.keys(e).length) { setErrors(e); return; }
    completeAdminSetup(form);
  };

  return (
    <div className="auth-screen">
      <div className="auth-left">
        <div className="auth-logo">
          <span className="auth-logo-cross">✝</span>
          <h1>House of Miracles</h1>
          <p>Armour Bearers Portal</p>
        </div>
        <p className="auth-quote">Complete your profile to begin serving</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h2 style={{ marginBottom: "0.25rem" }}>Complete Your Setup</h2>
          <p style={{ fontSize: "0.85rem", marginBottom: "1.5rem" }}>You've been invited as an Armour Bearer. Fill in your details below.</p>
          <div className="alert alert-info" style={{ marginBottom: "1.5rem" }}>
            📧 Logged in as: <strong>{user?.email}</strong>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" value={form.firstName} onChange={e => set("firstName", e.target.value)} />
              {errors.firstName && <span className="form-error">{errors.firstName}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" value={form.lastName} onChange={e => set("lastName", e.target.value)} />
              {errors.lastName && <span className="form-error">{errors.lastName}</span>}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-input" value={form.phone} onChange={e => set("phone", e.target.value)} />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={handleSubmit}>
            Complete Setup & Enter Portal
          </button>
        </div>
      </div>
    </div>
  );
}
