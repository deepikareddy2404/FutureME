import { useEffect, useState } from "react";
import { api } from "../api/client";

const MOODS = [
  { value: "great", emoji: "😀", label: "Great" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "okay", emoji: "😐", label: "Okay" },
  { value: "low", emoji: "😔", label: "Low" },
  { value: "sad", emoji: "😢", label: "Sad" },
  { value: "angry", emoji: "😡", label: "Angry" },
];

export default function Mood() {
  const [logs, setLogs] = useState([]);
  const [trend, setTrend] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getMood();
      setLogs(result.logs);
      setTrend(result.trend);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLog(mood) {
    try {
      await api.logMood({ mood, note: note.trim() || undefined });
      setNote("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading your mood history...</div>;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.logged_date_str === todayStr);

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Mood Tracker</h1>
        <p>How you're feeling shapes how FutureMe talks to you.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <div className="glass-card dashboard-card" style={{ marginBottom: "24px" }}>
        <div className="stat-label">How are you feeling today?</div>
        <div style={{ display: "flex", gap: "12px", margin: "16px 0", flexWrap: "wrap" }}>
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => handleLog(m.value)}
              className="btn btn-secondary"
              style={{
                fontSize: "28px",
                padding: "12px 18px",
                border: todayLog?.mood === m.value ? "2px solid var(--accent-glow)" : undefined,
              }}
              title={m.label}
            >
              {m.emoji}
            </button>
          ))}
        </div>
        <input
          className="input-element"
          placeholder="Optional note about today..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        {todayLog && (
          <p style={{ color: "var(--text-secondary)", marginTop: "10px", fontSize: "13px" }}>
            Logged today: {MOODS.find((m) => m.value === todayLog.mood)?.emoji} {todayLog.note ? `— "${todayLog.note}"` : ""}
          </p>
        )}
      </div>

      {trend && (
        <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "24px" }}>
          <div className="glass-card dashboard-card">
            <div className="stat-label">7-Day Average</div>
            <div className="stat-value">{trend.average}/5</div>
          </div>
          <div className="glass-card dashboard-card">
            <div className="stat-label">Entries (7 days)</div>
            <div className="stat-value">{trend.count}</div>
          </div>
          <div className="glass-card dashboard-card">
            <div className="stat-label">Most Recent</div>
            <div className="stat-value">{MOODS.find((m) => m.value === trend.mostRecent)?.emoji}</div>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>History</h2></div>
        {logs.length === 0 ? (
          <p className="empty-hint">No mood entries yet — log today's mood above.</p>
        ) : (
          [...logs].reverse().map((log) => (
            <div key={log.id} className="habit-row">
              <div className="habit-row-info">
                <strong>{MOODS.find((m) => m.value === log.mood)?.emoji} {MOODS.find((m) => m.value === log.mood)?.label}</strong>
                {log.note && <span className="habit-row-meta">{log.note}</span>}
              </div>
              <span className="habit-row-meta">{log.logged_date_str}</span>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
