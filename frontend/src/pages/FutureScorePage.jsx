import { useEffect, useState } from "react";
import { api } from "../api/client";

const FACTOR_LABELS = {
  discipline: "Discipline",
  consistency: "Consistency",
  learning: "Learning",
  health: "Health",
  confidence: "Confidence",
  productivity: "Productivity",
  mindset: "Mindset",
  careerProgress: "Career Progress",
};

export default function FutureScorePage() {
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getFutureScore();
      setLatest(result.latest);
      setHistory(result.history);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCompute() {
    setError("");
    setComputing(true);
    try {
      const result = await api.computeFutureScore();
      setLatest(result.futureScore);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setComputing(false);
    }
  }

  if (loading) return <div className="auth-loading">Loading your Future Score...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Future Score</h1>
        <p>Computed from your real tracked data — habits, goals, and mood. Not a guess.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <div className="glass-card dashboard-card" style={{ textAlign: "center", marginBottom: "24px", padding: "40px" }}>
        <div className="stat-label">Current Score</div>
        <div style={{ fontSize: "56px", fontWeight: 700, margin: "10px 0" }}>
          {latest ? latest.score : "—"}<span style={{ fontSize: "24px", color: "var(--text-secondary)" }}>/100</span>
        </div>
        <button className="btn btn-primary" onClick={handleCompute} disabled={computing}>
          {computing ? "Computing..." : "Recompute My Score"}
        </button>
      </div>

      {latest && (
        <>
          <div className="dashboard-section">
            <div className="dashboard-section-header"><h2>Factors</h2></div>
            <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
              {Object.entries(latest.factors).map(([key, value]) => (
                <div key={key} className="glass-card dashboard-card">
                  <div className="stat-label">{FACTOR_LABELS[key] || key}</div>
                  <div className="stat-value">{value}</div>
                  <div className="progress-track" style={{ marginTop: "8px" }}>
                    <div className="progress-fill" style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {latest.recommendations && (
            <div className="result-block glass-card" style={{ marginBottom: "24px" }}>
              <h4>AI Recommendations</h4>
              <p>{latest.recommendations}</p>
            </div>
          )}
        </>
      )}

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>History</h2></div>
        {history.length === 0 ? (
          <p className="empty-hint">No history yet.</p>
        ) : (
          history.map((h) => (
            <div key={h.id} className="habit-row">
              <div className="habit-row-info">
                <strong>{h.score}/100</strong>
              </div>
              <span className="habit-row-meta">{new Date(h.created_at).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
