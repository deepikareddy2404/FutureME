import { useState } from "react";
import { api } from "../api/client";

export default function CareerCoach() {
  const [targetRole, setTargetRole] = useState("");
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.getCareerAdvice({ targetRole: targetRole.trim() });
      setAdvice(result.advice);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>AI Career Coach</h1>
        <p>Tell FutureMe the role or direction you're aiming for.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <form className="app-interface glass-card" onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
        <div className="form-group full-width">
          <label>Target role or direction</label>
          <input
            className="input-element"
            placeholder="e.g. Senior Data Scientist, Product Manager, Indie Founder"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-submit-app" disabled={loading}>
          {loading ? "Compiling advice..." : "Get Career Advice"}
        </button>
      </form>

      {advice && (
        <>
          <div className="result-block glass-card" style={{ marginBottom: "20px" }}>
            <h4>Career Advice</h4>
            <p>{advice.careerAdvice}</p>
          </div>
          <div className="timeline-detail-grid">
            <div className="result-block glass-card">
              <h4>Skills to Build</h4>
              <ul>{advice.skillRecommendations?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Certifications</h4>
              <ul>{advice.certifications?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Project Ideas</h4>
              <ul>{advice.projects?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Target Internships / Roles</h4>
              <ul>{advice.internships?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Likely Interview Questions</h4>
              <ul>{advice.interviewQuestions?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-block glass-card">
              <h4>Learning Resources</h4>
              <ul>{advice.learningResources?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
