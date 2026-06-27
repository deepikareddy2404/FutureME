import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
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
          <div className="pill-label">Welcome back</div>
          <h2>Log in to FutureMe</h2>
          <p>Reconnect with the version of you who already made it.</p>
        </div>

        <div className="app-container-glow reveal active" style={{ maxWidth: "480px", margin: "0 auto" }}>
          <div className="app-interface glass-card">
            {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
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
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-submit-app" disabled={submitting}>
                {submitting ? "Logging in..." : "Log in"}
              </button>
            </form>

            <p style={{ marginTop: "20px", color: "var(--text-secondary)", textAlign: "center" }}>
              New here? <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
