import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.listHabits();
      setHabits(result.habits);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.createHabit({ name: name.trim() });
      setName("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    try {
      await api.toggleHabit(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteHabit(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading habits...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Your Habits</h1>
        <p>Small daily actions, compounding into your future identity.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <form className="simple-list-form" onSubmit={handleAdd}>
        <input
          className="input-element"
          placeholder="e.g. Read for 20 minutes"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Add Habit</button>
      </form>

      {habits.length === 0 ? (
        <p className="empty-hint">No habits yet. Add your first one above.</p>
      ) : (
        habits.map((habit) => (
          <div key={habit.id} className="habit-row">
            <div className="habit-row-info">
              <strong>{habit.name}</strong>
              <span className="habit-row-meta">
                Streak: {habit.currentStreak} · Longest: {habit.longestStreak} · Last 30 days: {habit.completionPercentage}%
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <button
                className={`habit-check${habit.completedToday ? " checked" : ""}`}
                onClick={() => handleToggle(habit.id)}
                aria-label="Toggle today's completion"
              >
                {habit.completedToday && (
                  <svg width="14" height="11" viewBox="0 0 12 9" fill="none">
                    <path d="M1 4.5L4 7.5L11 1" stroke="#030303" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <button className="icon-btn-delete" onClick={() => handleDelete(habit.id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </main>
  );
}
