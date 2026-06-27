import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";

const PERIOD_LABELS = { monthly: "Monthly Goals", weekly: "Weekly Tasks", daily: "Daily Tasks" };

export default function GoalRoadmap() {
  const { id } = useParams();
  const [goal, setGoal] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getRoadmap(id);
      setGoal(result.goal);
      setRoadmap(result.roadmap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    setError("");
    setGenerating(true);
    try {
      const result = await api.generateRoadmap(id);
      setRoadmap(result.roadmap);
      load(); // refresh goal too (progress resets to 0% on a fresh roadmap)
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleTask(taskId) {
    try {
      await api.toggleRoadmapTask(taskId);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading roadmap...</div>;

  const tasksByPeriod = { monthly: [], weekly: [], daily: [] };
  (roadmap?.tasks || []).forEach((t) => tasksByPeriod[t.period]?.push(t));

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>{goal?.title}</h1>
        <p><Link to="/app/goals">← Back to Goals</Link></p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      {!roadmap ? (
        <div className="app-container-glow reveal active">
          <div className="app-interface glass-card" style={{ textAlign: "center" }}>
            <div className="pill-label" style={{ marginBottom: "12px" }}>No roadmap yet</div>
            <h3 style={{ marginBottom: "12px" }}>Let FutureMe build your roadmap</h3>
            <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
              FutureMe will generate a learning roadmap, milestones, required skills, resources,
              and monthly/weekly/daily tasks for this exact goal.
            </p>
            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
              {generating ? "Compiling roadmap..." : "Generate Roadmap"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="dashboard-section-header">
            <h2>Roadmap Overview</h2>
            <button className="btn btn-secondary" onClick={handleGenerate} disabled={generating}>
              {generating ? "Regenerating..." : "Regenerate Roadmap"}
            </button>
          </div>

          <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "20px" }}>
            <div className="glass-card dashboard-card">
              <div className="stat-label">Expected Timeline</div>
              <p style={{ marginTop: "8px" }}>{roadmap.expected_timeline}</p>
            </div>
            <div className="glass-card dashboard-card">
              <div className="stat-label">Progress</div>
              <div className="stat-value">{goal?.progress_percentage}%</div>
              <div className="progress-track" style={{ marginTop: "10px" }}>
                <div className="progress-fill" style={{ width: `${goal?.progress_percentage}%` }} />
              </div>
            </div>
          </div>

          <div className="timeline-detail-grid" style={{ marginBottom: "28px" }}>
            <div className="result-block glass-card">
              <h4>Required Skills</h4>
              <ul>{(roadmap.required_skills || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Resources</h4>
              <ul>{(roadmap.resources || []).map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          </div>

          <div className="dashboard-section">
            <div className="dashboard-section-header"><h2>Milestones</h2></div>
            {roadmap.milestones.map((m, i) => (
              <div key={m.id} className="goal-row glass-card">
                <strong>{i + 1}. {m.title}</strong>
                {m.description && <p style={{ color: "var(--text-secondary)", marginTop: "6px" }}>{m.description}</p>}
              </div>
            ))}
          </div>

          {["monthly", "weekly", "daily"].map((period) => (
            <div className="dashboard-section" key={period}>
              <div className="dashboard-section-header"><h2>{PERIOD_LABELS[period]}</h2></div>
              {tasksByPeriod[period].length === 0 ? (
                <p className="empty-hint">No {period} tasks.</p>
              ) : (
                tasksByPeriod[period].map((task) => (
                  <div key={task.id} className="habit-row">
                    <div className="habit-row-info">
                      <strong style={{ textDecoration: task.completed ? "line-through" : "none", color: task.completed ? "var(--text-secondary)" : "inherit" }}>
                        {task.title}
                      </strong>
                    </div>
                    <button
                      className={`habit-check${task.completed ? " checked" : ""}`}
                      onClick={() => handleToggleTask(task.id)}
                      aria-label="Toggle task completion"
                    >
                      {task.completed && (
                        <svg width="14" height="11" viewBox="0 0 12 9" fill="none">
                          <path d="M1 4.5L4 7.5L11 1" stroke="#030303" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          ))}
        </>
      )}
    </main>
  );
}
