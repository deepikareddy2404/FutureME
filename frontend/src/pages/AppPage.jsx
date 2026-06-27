import { useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

const TONES = ["Motivational", "Brutally Honest", "Calm Mentor", "CEO Mode"];

export default function AppPage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    age: "",
    goal: "",
    struggle: "",
    horizon: "",
    tone: "Motivational",
  });

  const [status, setStatus] = useState("idle"); // idle | loading | result
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [letterId, setLetterId] = useState(null);

  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const [chatError, setChatError] = useState("");
  const [completedTasks, setCompletedTasks] = useState({});
  const [toast, setToast] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(""), 3500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.age || !form.goal || !form.struggle || !form.horizon) {
      setError("Please carefully configure all parameters of your current state before transmission.");
      return;
    }

    setStatus("loading");

    try {
      const result = await api.generateFutureMe({
        name: form.name,
        age: parseInt(form.age, 10),
        goal: form.goal,
        struggle: form.struggle,
        oneYearVision: form.horizon,
        tone: form.tone,
      });

      setData(result.data);
      setProfile({ ...form, oneYearVision: form.horizon });
      setLetterId(result.letterId || null);
      setChatHistory([{ role: "futureme", message: result.data.message }]);
      setCompletedTasks({});
      setStatus("result");
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  }

  function toggleTask(index) {
    const isCompleting = !completedTasks[index];
    setCompletedTasks({ ...completedTasks, [index]: isCompleting });
    if (isCompleting) {
      const motivations = [
        `Outstanding, ${form.name}! One step closer to ${form.goal}.`,
        `Keep pushing, ${form.name}. Execution is the only path to your 1-year vision.`,
        `Task checked! Your future self is nodding in approval.`,
        `Absolute focus, ${form.name}. You are building momentum.`,
      ];
      showToast(motivations[Math.floor(Math.random() * motivations.length)]);
    }
  }

  async function handleChatSubmit(e) {
    e.preventDefault();
    const question = chatInput.trim();
    if (!question || !profile) return;

    const updatedHistory = [...chatHistory, { role: "user", message: question }];
    setChatHistory(updatedHistory);
    setChatInput("");
    setChatTyping(true);
    setChatError("");

    try {
      const result = await api.chatFutureMe({
        userProfile: profile,
        chatHistory: updatedHistory,
        question,
        letterId,
      });
      setChatHistory([...updatedHistory, { role: "futureme", message: result.reply }]);
    } catch (err) {
      setChatError(err.message);
    } finally {
      setChatTyping(false);
    }
  }

  function copyResult() {
    if (!data) return;
    const planText = data.dailyPlan?.length
      ? "\n\nDaily Execution Plan:\n" +
        data.dailyPlan.map((p, i) => `${i + 1}. [${p.time}] ${p.action} — "${p.nudge}"`).join("\n")
      : "";

    const text = `--- FutureMe Compiled Paradigm ---
Future Identity: ${data.futureIdentity}

Message from my Future Self:
"${data.message}"

Next 3 Moves:
1. ${data.nextMoves[0]}
2. ${data.nextMoves[1]}
3. ${data.nextMoves[2]}${planText}

Habit to Start Today: ${data.habit}
Warning: ${data.warning}
Daily Mantra: ${data.mantra}`;

    navigator.clipboard
      .writeText(text)
      .then(() => showToast("Your FutureMe moment has been copied to your clipboard!"))
      .catch(() => showToast("Failed to copy. Please manually select the text."));
  }

  function regenerate() {
    setStatus("idle");
    setData(null);
  }

  return (
    <main className="container">
      <section id="create" className="main-app">
        <div className="section-header reveal active">
          <div className="pill-label">Personal Growth</div>
          <h2>Construct Your Paradigm</h2>
          <p>Provide the foundational parameters of your current state to clear the transmission line to your future self.</p>
        </div>

        <div className="app-container-glow reveal active">
          <div className="app-interface">
            {error && <div className="error-banner" style={{ display: "block" }}>{error}</div>}

            {status === "idle" && (
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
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
                  <div className="form-group">
                    <label htmlFor="age">Your current age</label>
                    <input
                      type="number"
                      id="age"
                      name="age"
                      className="input-element"
                      placeholder="24"
                      value={form.age}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="goal">Your ultimate objective / dream</label>
                    <input
                      type="text"
                      id="goal"
                      name="goal"
                      className="input-element"
                      placeholder="building a transformative tech startup"
                      value={form.goal}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="struggle">What are you struggling with right now?</label>
                    <textarea
                      id="struggle"
                      name="struggle"
                      className="input-element"
                      placeholder="Paralysis by analysis and prioritizing immediate comfort over long-term deep work."
                      value={form.struggle}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="horizon">Where do you want to be exactly 1 year from now?</label>
                    <input
                      type="text"
                      id="horizon"
                      name="horizon"
                      className="input-element"
                      placeholder="Operating with a functional, validated MVP and a disciplined execution sequence."
                      value={form.horizon}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Choose your FutureMe emotional tone</label>
                    <div className="tone-selector">
                      {TONES.map((tone) => (
                        <label key={tone} className="tone-option">
                          <input
                            type="radio"
                            name="tone"
                            value={tone}
                            checked={form.tone === tone}
                            onChange={handleChange}
                          />
                          <div className="tone-card">{tone}</div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-submit-app">
                  Generate My FutureMe
                </button>
              </form>
            )}

            {status === "loading" && (
              <div className="loading-container" style={{ display: "flex" }}>
                <div className="spinner"></div>
                <div className="loading-text">Synchronizing parameters & compiling future identity state...</div>
              </div>
            )}

            {status === "result" && data && (
              <div className="result-container" style={{ display: "block" }}>
                <div className="result-header">
                  <div className="pill-label" style={{ marginBottom: "12px" }}>
                    Tone: {form.tone}
                  </div>
                  <h3>Message from your FutureMe</h3>
                </div>
                <div className="result-message-box">"{data.message}"</div>

                <div className="result-block">
                  <h4>Your Future Identity</h4>
                  <p>{data.futureIdentity}</p>
                </div>

                <div className="result-block">
                  <h4>Your Next 3 Moves</h4>
                  <ul>
                    {data.nextMoves?.map((move, i) => (
                      <li key={i}>{move}</li>
                    ))}
                  </ul>
                </div>

                <div className="result-block">
                  <h4>One Habit to Start Today</h4>
                  <p>{data.habit}</p>
                </div>

                <div className="result-block">
                  <h4>FutureMe Warning</h4>
                  <p style={{ color: "#f43f5e" }}>{data.warning}</p>
                </div>

                <div className="result-block">
                  <h4>Daily Mantra</h4>
                  <p
                    style={{
                      fontWeight: 600,
                      fontSize: "16px",
                      background: "var(--accent-glow)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      display: "inline-block",
                    }}
                  >
                    {data.mantra}
                  </p>
                </div>

                <div className="result-block">
                  <h4>Daily Execution Sequence</h4>
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "12px" }}>
                    Toggle tasks to complete them. Maintain consistency to build momentum.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", margin: "16px 0" }}>
                    {data.dailyPlan?.map((task, i) => (
                      <div
                        key={i}
                        className={`daily-plan-item${completedTasks[i] ? " completed" : ""}`}
                        onClick={() => toggleTask(i)}
                      >
                        <div className="daily-plan-checkbox">
                          <svg width="12" height="9" viewBox="0 0 12 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 4.5L4 7.5L11 1" stroke="#030303" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                        <div className="daily-plan-details">
                          <span className="daily-plan-time">{task.time}</span>
                          <span className="daily-plan-action">{task.action}</span>
                          <span className="daily-plan-nudge">{task.nudge}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="result-actions">
                  <button className="btn btn-secondary" onClick={copyResult}>
                    Copy Result
                  </button>
                  <button className="btn btn-secondary" onClick={regenerate}>
                    Regenerate
                  </button>
                  <a href="#chat" className="btn btn-primary">
                    Start Chat with FutureMe
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {status === "result" && (
        <section id="chat" className="chat-preview" style={{ display: "block" }}>
          <div className="section-header reveal active">
            <h2>Ask your future self anything.</h2>
            <p>Continuous dynamic consultation. Zero internal hesitation. Direct tracking of intent versus tactical daily operation.</p>
          </div>
          <div className="chat-wrapper reveal active">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxHeight: "400px", overflowY: "auto", paddingRight: "8px" }}>
              {chatHistory.map((msg, i) => (
                <div key={i} className={`chat-bubble ${msg.role === "user" ? "user" : "future"}`}>
                  {msg.message}
                </div>
              ))}
              {chatError && (
                <div className="chat-bubble" style={{ color: "#f43f5e", alignSelf: "center", background: "rgba(239, 68, 68, 0.05)", border: "1px solid rgba(239, 68, 68, 0.15)" }}>
                  {chatError}
                </div>
              )}
            </div>

            {chatTyping && (
              <div style={{ alignSelf: "flex-start", background: "rgba(139, 92, 246, 0.04)", border: "1px solid rgba(139, 92, 246, 0.15)", borderRadius: "18px", padding: "12px 18px", fontSize: "14px", color: "var(--text-secondary)" }}>
                FutureMe is reflecting...
              </div>
            )}

            <form onSubmit={handleChatSubmit} style={{ display: "flex", gap: "12px", marginTop: "12px", borderTop: "1px solid rgba(255, 255, 255, 0.06)", paddingTop: "20px" }}>
              <input
                type="text"
                className="input-element"
                placeholder="Ask your FutureMe anything..."
                style={{ flex: 1 }}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ padding: "12px 24px" }} disabled={chatTyping}>
                Send
              </button>
            </form>
          </div>
        </section>
      )}

      <div className={`toast${toast ? " show" : ""}`}>{toast}</div>
    </main>
  );
}
