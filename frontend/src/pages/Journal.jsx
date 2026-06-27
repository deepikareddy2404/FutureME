import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Journal() {
  const [entries, setEntries] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getJournal();
      setEntries(result.entries);
      setSummaries(result.summaries);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    setError("");
    try {
      await api.addJournalEntry({ content: content.trim() });
      setContent("");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSummarize() {
    setSummarizing(true);
    setError("");
    try {
      await api.generateJournalSummary();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSummarizing(false);
    }
  }

  if (loading) return <div className="auth-loading">Loading your journal...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>AI Journal</h1>
        <p>A private space to write. FutureMe can summarize patterns over time.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <form className="app-interface glass-card" onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
        <div className="form-group full-width">
          <label>Today's entry</label>
          <textarea
            className="input-element"
            style={{ minHeight: "120px" }}
            placeholder="What's on your mind today?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-submit-app" disabled={saving}>
          {saving ? "Saving..." : "Save Entry"}
        </button>
      </form>

      <div className="dashboard-section-header">
        <h2>Weekly Summary</h2>
        <button className="btn btn-secondary" onClick={handleSummarize} disabled={summarizing}>
          {summarizing ? "Analyzing..." : "Generate This Week's Summary"}
        </button>
      </div>
      {summaries.length > 0 && (
        <div className="result-block glass-card" style={{ marginBottom: "24px" }}>
          <p>{summaries[0].summary}</p>
          {summaries[0].growth_suggestions?.length > 0 && (
            <>
              <h4 style={{ marginTop: "14px" }}>Growth Suggestions</h4>
              <ul>{summaries[0].growth_suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </>
          )}
        </div>
      )}

      <div className="dashboard-section">
        <div className="dashboard-section-header"><h2>Entries</h2></div>
        {entries.length === 0 ? (
          <p className="empty-hint">No entries yet — write your first one above.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="result-block glass-card" style={{ marginBottom: "12px" }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>
                {new Date(e.entry_date).toLocaleDateString()} {e.sentiment && `· ${e.sentiment}`}
              </p>
              <p>{e.content}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
