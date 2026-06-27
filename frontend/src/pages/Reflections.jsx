import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Reflections() {
  const [reflections, setReflections] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(null);
  const [form, setForm] = useState({ wentWell: "", notWell: "", biggestChallenge: "", biggestAchievement: "", mood: "okay", learned: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getReflections();
      setReflections(result.reflections);
      setCurrentWeek(result.currentWeek);
      if (result.currentWeek) {
        setForm({
          wentWell: result.currentWeek.went_well || "",
          notWell: result.currentWeek.not_well || "",
          biggestChallenge: result.currentWeek.biggest_challenge || "",
          biggestAchievement: result.currentWeek.biggest_achievement || "",
          mood: result.currentWeek.mood || "okay",
          learned: result.currentWeek.learned || "",
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.saveReflection(form);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="auth-loading">Loading reflections...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Weekly Reflection</h1>
        <p>{currentWeek ? "You've already reflected this week — edit below anytime." : "Take a few minutes to reflect on this week."}</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <div className="app-container-glow reveal active">
        <div className="app-interface glass-card">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>What went well this week?</label>
                <textarea className="input-element" name="wentWell" value={form.wentWell} onChange={handleChange} />
              </div>
              <div className="form-group full-width">
                <label>What didn't go well?</label>
                <textarea className="input-element" name="notWell" value={form.notWell} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Biggest challenge</label>
                <input className="input-element" name="biggestChallenge" value={form.biggestChallenge} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Biggest achievement</label>
                <input className="input-element" name="biggestAchievement" value={form.biggestAchievement} onChange={handleChange} />
              </div>
              <div className="form-group full-width">
                <label>What did you learn?</label>
                <textarea className="input-element" name="learned" value={form.learned} onChange={handleChange} />
              </div>
            </div>
            <button type="submit" className="btn btn-submit-app" disabled={saving}>
              {saving ? "Saving..." : currentWeek ? "Update This Week's Reflection" : "Save Reflection"}
            </button>
          </form>

          {currentWeek?.ai_summary && (
            <div className="result-block" style={{ marginTop: "20px" }}>
              <h4>AI Summary vs Last Week</h4>
              <p>{currentWeek.ai_summary}</p>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-section" style={{ marginTop: "32px" }}>
        <div className="dashboard-section-header"><h2>Past Reflections</h2></div>
        {reflections.filter((r) => r.id !== currentWeek?.id).length === 0 ? (
          <p className="empty-hint">No past reflections yet.</p>
        ) : (
          reflections.filter((r) => r.id !== currentWeek?.id).map((r) => (
            <div key={r.id} className="result-block glass-card" style={{ marginBottom: "12px" }}>
              <h4>Week of {new Date(r.week_start).toLocaleDateString()}</h4>
              {r.went_well && <p><strong>Went well:</strong> {r.went_well}</p>}
              {r.biggest_achievement && <p><strong>Achievement:</strong> {r.biggest_achievement}</p>}
              {r.ai_summary && <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>{r.ai_summary}</p>}
            </div>
          ))
        )}
      </div>
    </main>
  );
}
