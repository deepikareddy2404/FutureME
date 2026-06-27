import { useEffect, useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api/client";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnalytics()
      .then((result) => setData(result.analytics))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="auth-loading">Loading analytics...</div>;
  if (error) return <main className="container dashboard-page"><div className="error-banner" style={{ display: "block" }}>{error}</div></main>;

  const moodData = data.moodTrend.map((m) => ({ date: m.date.slice(5), value: m.value }));
  const habitData = data.habitCompletion.map((h) => ({ date: h.date.slice(5), count: h.count }));

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Analytics</h1>
        <p>Your activity over the last 30 days.</p>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: "28px" }}>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Active Goals</div>
          <div className="stat-value">{data.goalCompletion.active}</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Completed Goals</div>
          <div className="stat-value">{data.goalCompletion.completed}</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Future Letters</div>
          <div className="stat-value">{data.totalLetters}</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">AI Conversations</div>
          <div className="stat-value">{data.conversationCount}</div>
        </div>
      </div>

      <div className="glass-card dashboard-card" style={{ marginBottom: "24px" }}>
        <div className="stat-label" style={{ marginBottom: "16px" }}>Mood Trend</div>
        {moodData.length === 0 ? (
          <p className="empty-hint">No mood data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <YAxis domain={[1, 5]} stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }} />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="glass-card dashboard-card">
        <div className="stat-label" style={{ marginBottom: "16px" }}>Habit Completions (Daily Count)</div>
        {habitData.length === 0 ? (
          <p className="empty-hint">No habit completions logged yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={habitData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <YAxis allowDecimals={false} stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </main>
  );
}
