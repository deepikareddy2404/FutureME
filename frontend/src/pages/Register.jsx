import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate("/app");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container auth-page">
      <section className="main-app">
        <div className="section-header reveal active">
          <div className="pill-label">Get started</div>
          <h2>Create your FutureMe account</h2>
          <p>One account, your own private timeline with your future self.</p>
        </div>

        <div className="app-container-glow reveal active" style={{ maxWidth: "480px", margin: "0 auto" }}>
          <div className="app-interface glass-card">
            {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="name">Your name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="input-element"
                    placeholder="Deepika"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="input-element"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="input-element"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-submit-app" disabled={submitting}>
                {submitting ? "Creating account..." : "Create my account"}
              </button>
            </form>

            <p style={{ marginTop: "20px", color: "var(--text-secondary)", textAlign: "center" }}>
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
