import { useEffect, useState } from "react";
import { api } from "../api/client";

const CATEGORIES = ["Dream House", "Dream Job", "Dream Car", "Travel", "Career Goals", "Quote"];

export default function VisionBoard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ category: CATEGORIES[0], title: "", imageUrl: "", note: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await api.getVisionItems();
      setItems(result.items);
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
    if (!form.title.trim()) return;
    try {
      await api.addVisionItem(form);
      setForm({ category: CATEGORIES[0], title: "", imageUrl: "", note: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteVisionItem(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="auth-loading">Loading your vision board...</div>;

  return (
    <main className="container dashboard-page">
      <div className="dashboard-welcome reveal active">
        <h1>Vision Board</h1>
        <p>What your future looks like, in pictures and words.</p>
      </div>

      {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

      <form className="app-interface glass-card" onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
        <div className="form-grid">
          <div className="form-group">
            <label>Category</label>
            <select className="input-element" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Title</label>
            <input className="input-element" name="title" value={form.title} onChange={handleChange} placeholder="e.g. A house with a view" />
          </div>
          <div className="form-group full-width">
            <label>Image URL (optional)</label>
            <input className="input-element" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
          </div>
          <div className="form-group full-width">
            <label>Note (optional)</label>
            <input className="input-element" name="note" value={form.note} onChange={handleChange} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary">Add to Vision Board</button>
      </form>

      {items.length === 0 ? (
        <p className="empty-hint">Nothing here yet — add your first vision above.</p>
      ) : (
        <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          {items.map((item) => (
            <div key={item.id} className="glass-card dashboard-card">
              {item.image_url && (
                <img src={item.image_url} alt={item.title} style={{ width: "100%", borderRadius: "10px", marginBottom: "12px", objectFit: "cover", maxHeight: "140px" }} />
              )}
              <div className="stat-label">{item.category}</div>
              <strong>{item.title}</strong>
              {item.note && <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "13px" }}>{item.note}</p>}
              <button className="icon-btn-delete" style={{ marginTop: "10px" }} onClick={() => handleDelete(item.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
