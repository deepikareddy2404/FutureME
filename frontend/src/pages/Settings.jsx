import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [preferences, setPreferences] = useState({ theme: "dark", language: "en", notifications: true });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api.getSettings().then((r) => setPreferences({ theme: "dark", language: "en", notifications: true, ...r.preferences })).catch(() => {});
  }, []);

  async function handleProfileSave(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      await api.updateProfile({ name });
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePreferenceChange(key, value) {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    try {
      await api.updatePreferences({ [key]: value });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleExport() {
    setError(""); setMessage("");
    try {
      const result = await api.exportData();
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "futureme-export.json";
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Your data export has downloaded.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleResetMemory() {
    setError(""); setMessage("");
    try {
      await api.resetAIMemory();
      setMessage("AI memory reset — your Future Letters and chat history have been cleared.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteAccount() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await api.deleteAccount();
      await logout();
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Settings</h1>
        <p>Manage your profile, preferences, data, and account.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}
      {message && <div className="result-block glass-card" style={{ marginBottom: "20px" }}>{message}</div>}

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>Profile</h2></div>
        <form className="app-interface glass-card" onSubmit={handleProfileSave}>
          <div className="form-group full-width">
            <label>Name</label>
            <input className="input-element" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Save Profile</button>
        </form>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>Preferences</h2></div>
        <div className="glass-card dashboard-card">
          <div className="form-group">
            <label>Theme</label>
            <select className="input-element" value={preferences.theme} onChange={(e) => handlePreferenceChange("theme", e.target.value)}>
              <option value="dark">Dark</option>
              <option value="light">Light (not yet implemented in UI)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Language</label>
            <select className="input-element" value={preferences.language} onChange={(e) => handlePreferenceChange("language", e.target.value)}>
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="hi">Hindi</option>
              <option value="te">Telugu</option>
            </select>
          </div>
          <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="checkbox"
              checked={!!preferences.notifications}
              onChange={(e) => handlePreferenceChange("notifications", e.target.checked)}
            />
            <label style={{ margin: 0 }}>Enable in-app notifications</label>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>Data & Privacy</h2></div>
        <div className="glass-card dashboard-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Export your data</strong>
              <p className="habit-row-meta">Download everything FutureMe has stored about you as JSON.</p>
            </div>
            <button className="btn btn-secondary" onClick={handleExport}>Export Data</button>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border-glass)", paddingTop: "12px" }}>
            <div>
              <strong>Reset AI Memory</strong>
              <p className="habit-row-meta">Clears Future Letters, chat history, and timelines. Goals/habits stay.</p>
            </div>
            <button className="btn btn-secondary" onClick={handleResetMemory}>Reset Memory</button>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>Danger Zone</h2></div>
        <div className="glass-card dashboard-card" style={{ borderColor: "rgba(244, 63, 94, 0.3)" }}>
          <strong style={{ color: "#f43f5e" }}>Delete Account</strong>
          <p className="habit-row-meta" style={{ marginBottom: "12px" }}>
            Permanently deletes your account and all associated data. This cannot be undone.
          </p>
          <button
            className="btn"
            style={{ background: "#f43f5e", color: "#fff" }}
            onClick={handleDeleteAccount}
          >
            {confirmDelete ? "Click again to confirm permanent deletion" : "Delete My Account"}
          </button>
        </div>
      </div>
    </main>
  );
}
