import { useEffect, useState } from "react";
import { api } from "../api/client";

const TONES = ["Motivational", "Brutally Honest", "Calm Mentor", "CEO Mode"];

export default function Timeline() {
  const [timeline, setTimeline] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    age: "",
    goal: "",
    struggle: "",
    horizon: "",
    tone: "Motivational",
  });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getTimeline();
      setTimeline(result.timeline);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.age || !form.goal || !form.struggle || !form.horizon) {
      setError("Please fill in every field so FutureMe can compile your timeline.");
      return;
    }

    setGenerating(true);
    try {
      const result = await api.generateTimeline({
        name: form.name,
        age: parseInt(form.age, 10),
        goal: form.goal,
        struggle: form.struggle,
        oneYearVision: form.horizon,
        tone: form.tone,
      });
      setTimeline(result.timeline);
      setActiveIndex(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <div className="auth-loading">Loading your timeline...</div>;

  const activeMilestone = timeline?.milestones?.[activeIndex];

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Your Future Timeline</h1>
        <p>Not just one letter — the full arc of who you become, from 30 days to 10 years out.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      {!timeline && (
        <div className="app-container-glow reveal active">
          <div className="app-interface glass-card">
            <div className="section-header" style={{ marginBottom: "20px" }}>
              <div className="pill-label">New Timeline</div>
              <h3>Compile your milestones</h3>
              <p>Same inputs as a FutureMe letter — this time FutureMe maps out 7 stages of your evolution.</p>
            </div>
            <form onSubmit={handleGenerate}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Your name</label>
                  <input className="input-element" id="name" name="name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="age">Your current age</label>
                  <input className="input-element" id="age" name="age" type="number" value={form.age} onChange={handleChange} required />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="goal">Your ultimate objective / dream</label>
                  <input className="input-element" id="goal" name="goal" value={form.goal} onChange={handleChange} required />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="struggle">What are you struggling with right now?</label>
                  <textarea className="input-element" id="struggle" name="struggle" value={form.struggle} onChange={handleChange} required />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="horizon">Where do you want to be in 1 year?</label>
                  <input className="input-element" id="horizon" name="horizon" value={form.horizon} onChange={handleChange} required />
                </div>
                <div className="form-group full-width">
                  <label>Tone</label>
                  <div className="tone-selector">
                    {TONES.map((tone) => (
                      <label key={tone} className="tone-option">
                        <input type="radio" name="tone" value={tone} checked={form.tone === tone} onChange={handleChange} />
                        <div className="tone-card">{tone}</div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <button type="submit" className="btn btn-submit-app" disabled={generating}>
                {generating ? "Compiling your timeline..." : "Generate My Future Timeline"}
              </button>
            </form>
          </div>
        </div>
      )}

      {timeline && (
        <>
          <div className="dashboard-section-header">
            <h2>{timeline.goal}</h2>
            <button className="btn btn-secondary" onClick={() => setTimeline(null)}>
              Generate a new timeline
            </button>
          </div>

          <div className="timeline-track">
            {timeline.milestones.map((m, i) => (
              <div className="timeline-step" key={m.id}>
                <div
                  className={`timeline-dot-wrap${i === activeIndex ? " active" : ""}`}
                  onClick={() => setActiveIndex(i)}
                >
                  <div className="timeline-dot" />
                  <div className="timeline-dot-label">{m.horizon}</div>
                </div>
                {i < timeline.milestones.length - 1 && <div className="timeline-connector" />}
              </div>
            ))}
          </div>

          {activeMilestone && (
            <div className="result-block glass-card">
              <div className="pill-label" style={{ marginBottom: "12px" }}>{activeMilestone.horizon}</div>
              <h3 style={{ marginBottom: "12px" }}>{activeMilestone.identity}</h3>

              <div className="timeline-detail-grid">
                <div>
                  <h4>Achievements</h4>
                  <ul>
                    {(activeMilestone.achievements || []).map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
                <div>
                  <h4>Skills Gained</h4>
                  <ul>
                    {(activeMilestone.skills || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h4>Challenges</h4>
                  <ul>
                    {(activeMilestone.challenges || []).map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
                <div>
                  <h4>Habits</h4>
                  <ul>
                    {(activeMilestone.habits || []).map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>
              </div>

              <div className="timeline-detail-grid" style={{ marginTop: "8px" }}>
                <div>
                  <h4>Financial Growth</h4>
                  <p>{activeMilestone.financial_growth}</p>
                </div>
                <div>
                  <h4>Career Growth</h4>
                  <p>{activeMilestone.career_growth}</p>
                </div>
                <div>
                  <h4>Health</h4>
                  <p>{activeMilestone.health}</p>
                </div>
                <div>
                  <h4>Relationships</h4>
                  <p>{activeMilestone.relationships}</p>
                </div>
              </div>

              <div className="result-block" style={{ marginTop: "8px" }}>
                <h4>Motivation</h4>
                <p
                  style={{
                    fontWeight: 600,
                    background: "var(--accent-glow)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    display: "inline-block",
                  }}
                >
                  {activeMilestone.motivation}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
