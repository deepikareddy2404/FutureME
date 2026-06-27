import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [dash, setDash] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.dashboard();
      setDash(result.dashboard);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleHabit(id) {
    try {
      await api.toggleHabit(id);
      load(); // re-fetch so streaks/percentages stay accurate
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="auth-loading">Loading your dashboard...</div>;
  }

  if (error && !dash) {
    return (
      <main className="container dashboard-page">
        <div className="error-banner" style={{ display: "block" }}>{error}</div>
      </main>
    );
  }

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Welcome back, {user?.name?.split(" ")[0]}.</h1>
        <p>Here's where you stand with your future self today.</p>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card dashboard-card">
          <div className="stat-label">Current Streak</div>
          <div className="stat-value">{dash.currentStreak} day{dash.currentStreak === 1 ? "" : "s"}</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Habits Today</div>
          <div className="stat-value">{dash.habitsCompletedToday}/{dash.habitsTotal}</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Weekly Progress</div>
          <div className="stat-value">{dash.weeklyProgressPercentage}%</div>
        </div>
        <div className="glass-card dashboard-card">
          <div className="stat-label">Conversations</div>
          <div className="stat-value">{dash.conversationCount}</div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/app/create" className="btn btn-primary">Create a FutureMe Letter</Link>
          <Link to="/app/timeline" className="btn btn-secondary">View Future Timeline</Link>
          <Link to="/app/goals" className="btn btn-secondary">Manage Goals</Link>
          <Link to="/app/habits" className="btn btn-secondary">Manage Habits</Link>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>More Tools</h2>
        </div>
        <div className="quick-actions">
          <Link to="/app/mood" className="btn btn-secondary">Mood Tracker</Link>
          <Link to="/app/reflections" className="btn btn-secondary">Weekly Reflection</Link>
          <Link to="/app/future-score" className="btn btn-secondary">Future Score</Link>
          <Link to="/app/analytics" className="btn btn-secondary">Analytics</Link>
          <Link to="/app/journal" className="btn btn-secondary">AI Journal</Link>
          <Link to="/app/vision" className="btn btn-secondary">Vision Board</Link>
          <Link to="/app/career-coach" className="btn btn-secondary">Career Coach</Link>
          <Link to="/app/achievements" className="btn btn-secondary">Achievements</Link>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Current Goal</h2>
          <Link to="/app/goals">View all</Link>
        </div>
        {dash.currentGoal ? (
          <div className="goal-row glass-card">
            <div className="goal-row-header">
              <strong>{dash.currentGoal.title}</strong>
              <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                {dash.currentGoal.progress_percentage}%
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${dash.currentGoal.progress_percentage}%` }} />
            </div>
          </div>
        ) : (
          <p className="empty-hint">No active goal yet. <Link to="/app/goals">Add one</Link> to track your progress.</p>
        )}
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Today's Habits</h2>
          <Link to="/app/habits">Manage</Link>
        </div>
        {dash.habits.length === 0 ? (
          <p className="empty-hint">No habits yet. <Link to="/app/habits">Add your first habit</Link>.</p>
        ) : (
          dash.habits.map((habit) => (
            <div key={habit.id} className="habit-row">
              <div className="habit-row-info">
                <strong>{habit.name}</strong>
                <span className="habit-row-meta">
                  Streak: {habit.currentStreak} day{habit.currentStreak === 1 ? "" : "s"} · Longest: {habit.longestStreak}
                </span>
              </div>
              <button
                className={`habit-check${habit.completedToday ? " checked" : ""}`}
                onClick={() => handleToggleHabit(habit.id)}
                aria-label="Toggle today's completion"
              >
                {habit.completedToday && (
                  <svg width="14" height="11" viewBox="0 0 12 9" fill="none">
                    <path d="M1 4.5L4 7.5L11 1" stroke="#030303" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Recent Future Letters</h2>
        </div>
        {dash.recentLetters.length === 0 ? (
          <p className="empty-hint">
            You haven't generated a FutureMe letter yet. <Link to="/app/create">Create your first one</Link>.
          </p>
        ) : (
          dash.recentLetters.map((letter) => (
            <div key={letter.id} className="result-block glass-card" style={{ marginBottom: "12px" }}>
              <h4>{letter.goal}</h4>
              <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                {new Date(letter.created_at).toLocaleDateString()} · {letter.tone}
              </p>
              <p>"{letter.message}"</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
