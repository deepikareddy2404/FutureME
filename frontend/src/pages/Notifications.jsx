import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getNotifications();
      setItems(result.notifications);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAll() {
    try {
      await api.markAllNotificationsRead();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMarkOne(id) {
    try {
      await api.markNotificationRead(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading notifications...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Notifications</h1>
        <p>Reminders generated from your real activity.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <div className="dashboard-section-header">
        <h2>{items.filter((n) => !n.read).length} unread</h2>
        <button className="btn btn-secondary" onClick={handleMarkAll}>Mark all read</button>
      </div>

      {items.length === 0 ? (
        <p className="empty-hint">No notifications right now.</p>
      ) : (
        items.map((n) => (
          <div key={n.id} className="habit-row" style={{ opacity: n.read ? 0.6 : 1 }}>
            <div className="habit-row-info">
              <strong>{n.message}</strong>
              <span className="habit-row-meta">{new Date(n.created_at).toLocaleString()}</span>
            </div>
            {!n.read && (
              <button className="btn btn-secondary" onClick={() => handleMarkOne(n.id)} style={{ padding: "6px 14px", fontSize: "13px" }}>
                Mark read
              </button>
            )}
          </div>
        ))
      )}
    </main>
  );
}
