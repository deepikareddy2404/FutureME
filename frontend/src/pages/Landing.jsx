import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Landing() {
  const { user } = useAuth();
  const startHref = user ? "/app" : "/register";

  return (
    <main className="container">
      <div className="ambient-background">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <section className="hero">
        <div className="hero-left reveal active">
          <div className="pill-label">AI Reflection</div>
          <h1>Meet the version of you who already made it.</h1>
          <p>FutureMe helps you reflect, plan, and receive advice from the person you are becoming.</p>
          <div className="hero-actions">
            <Link to={startHref} className="btn btn-primary">
              Create My FutureMe
            </Link>
            <a href="#how-it-works" className="btn btn-secondary">
              See How It Works
            </a>
          </div>
        </div>
        <div className="hero-right reveal active">
          <div className="glass-card hero-preview-card">
            <div className="card-header-status">
              <div className="card-title-area">
                <span>Transmission</span>
                <span>Message from Future You</span>
              </div>
            </div>
            <div className="preview-body">
              "You are closer than you think. But your current habits need to match your future identity."
            </div>
            <div className="preview-footer">FutureMe generated • 4 seconds ago</div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="emotional-hook">
        <div className="section-header reveal active">
          <h2>Designed for radical self-honesty.</h2>
          <p>A structured dialogue space configured to bypass immediate rationalization and align daily execution with intentional identity.</p>
        </div>
        <div className="hook-grid">
          <div className="glass-card hook-card reveal active">
            <h3>Your goals</h3>
            <p>Tell FutureMe what you want to become. Quantify the trajectory you project for yourself without artificial constraints.</p>
          </div>
          <div className="glass-card hook-card reveal active">
            <h3>Your fears</h3>
            <p>Be completely honest about what is stopping you right now. Expose the subtle friction points slowing your momentum.</p>
          </div>
          <div className="glass-card hook-card reveal active">
            <h3>Your next move</h3>
            <p>Get a clear, direct strategic message isolated from the current noise. Calculated by structural reality, not wishful thinking.</p>
          </div>
        </div>
      </section>

      <section className="hack-break">
        <div className="glow-panel reveal active">
          <div className="pill-label" style={{ background: "rgba(139, 92, 246, 0.1)", borderColor: "rgba(139, 92, 246, 0.3)" }}>
            Advanced Techniques
          </div>
          <h3 style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "12px" }}>
            Founder Lab AI Hack
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", maxWidth: "600px" }}>
            Advanced processing patterns deployed to turn standard linguistic models into deep architectural looking glasses.
          </p>
          <div className="hack-grid">
            <div className="hack-item">
              <h4>Identity Prompting</h4>
              <p>Command the model to think and respond explicitly as the future version of you who already resolved the problem.</p>
            </div>
            <div className="hack-item">
              <h4>Constraint Prompting</h4>
              <p>Enforce strict limits like time scarcity and current skill baseline to trigger realistic action paths over abstract theory.</p>
            </div>
            <div className="hack-item">
              <h4>Reverse Fear Prompting</h4>
              <p>Ask the model to analyze your current baseline and report the exact strategic failure your future self would warn about today.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="dopamine-section">
        <div className="reveal active">
          <h2>This isn't just an app. It's a mirror into who you're becoming.</h2>
          <p>FutureMe turns AI from an abstract tool into a personal, high-integrity framework for becoming who you actually want to be.</p>
          <Link to={startHref} className="btn btn-primary" style={{ padding: "16px 36px", fontWeight: 600 }}>
            Start Now
          </Link>
        </div>
      </section>
    </main>
  );
}
