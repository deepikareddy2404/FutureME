import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.listGoals();
      setGoals(result.goals);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.createGoal({ title: title.trim() });
      setTitle("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleProgress(goal, value) {
    try {
      await api.updateGoal(goal.id, { progressPercentage: value });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleComplete(goal) {
    try {
      await api.updateGoal(goal.id, { status: "completed", progressPercentage: 100 });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(goal) {
    try {
      await api.deleteGoal(goal.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading goals...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Your Goals</h1>
        <p>What you're building toward, tracked over time.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <form className="simple-list-form" onSubmit={handleAdd}>
        <input
          className="input-element"
          placeholder="e.g. Become a Data Scientist"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Add Goal</button>
      </form>

      {goals.length === 0 ? (
        <p className="empty-hint">No goals yet. Add your first one above.</p>
      ) : (
        goals.map((goal) => (
          <div key={goal.id} className="goal-row glass-card">
            <div className="goal-row-header">
              <strong style={{ textDecoration: goal.status === "completed" ? "line-through" : "none" }}>
                {goal.title}
              </strong>
              <button className="icon-btn-delete" onClick={() => handleDelete(goal)}>Delete</button>
            </div>
            <Link to={`/app/goals/${goal.id}/roadmap`} style={{ fontSize: "13px" }}>View Roadmap →</Link>
            {goal.description && <p style={{ color: "var(--text-secondary)", marginBottom: "10px", marginTop: "8px" }}>{goal.description}</p>}
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${goal.progress_percentage}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
              <input
                type="range"
                min="0"
                max="100"
                value={goal.progress_percentage}
                onChange={(e) => handleProgress(goal, parseInt(e.target.value, 10))}
                style={{ flex: 1, marginRight: "16px" }}
              />
              <span style={{ fontSize: "13px", color: "var(--text-secondary)", minWidth: "70px", textAlign: "right" }}>
                {goal.progress_percentage}%
              </span>
            </div>
            {goal.status !== "completed" && (
              <button className="btn btn-secondary" style={{ marginTop: "12px" }} onClick={() => handleComplete(goal)}>
                Mark Completed
              </button>
            )}
          </div>
        ))
      )}
    </main>
  );
}
