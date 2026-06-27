import { useEffect, useState } from "react";
import { api } from "../api/client";

const BADGE_EMOJI = {
  "streak-7": "🔥",
  "streak-30": "🏆",
  "goal-completed": "🎯",
  "conversations-100": "💬",
  "habit-master": "⚡",
  "future-builder": "🛠️",
  "learning-champion": "📚",
};

export default function Achievements() {
  const [earned, setEarned] = useState([]);
  const [catalog, setCatalog] = useState({});
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getAchievements();
      setEarned(result.earned);
      setCatalog(result.catalog);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheck() {
    setChecking(true);
    try {
      await api.checkAchievements();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  }

  if (loading) return <div className="auth-loading">Loading achievements...</div>;

  const earnedCodes = new Set(earned.map((a) => a.code));

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Achievements</h1>
        <p>Earned automatically as you build momentum.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <div className="dashboard-section-header">
        <h2>{earned.length} of {Object.keys(catalog).length} earned</h2>
        <button className="btn btn-secondary" onClick={handleCheck} disabled={checking}>
          {checking ? "Checking..." : "Check for new achievements"}
        </button>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {Object.entries(catalog).map(([code, title]) => {
          const isEarned = earnedCodes.has(code);
          const earnedAt = earned.find((a) => a.code === code)?.earned_at;
          return (
            <div
              key={code}
              className="glass-card dashboard-card"
              style={{ textAlign: "center", opacity: isEarned ? 1 : 0.4 }}
            >
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>{BADGE_EMOJI[code] || "⭐"}</div>
              <strong>{title}</strong>
              {isEarned && earnedAt && (
                <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  {new Date(earnedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
