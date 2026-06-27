const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const FutureScore = require("../models/FutureScore");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

// GET /api/future-score - latest snapshot + history
router.get("/", async (req, res) => {
  try {
    const [latest, history] = await Promise.all([
      FutureScore.latest(req.user.id),
      FutureScore.history(req.user.id),
    ]);
    res.json({ success: true, latest, history });
  } catch (err) {
    console.error("Get future score error:", err);
    res.status(500).json({ success: false, error: "Could not load your Future Score." });
  }
});

// POST /api/future-score/compute - computes factors from real data, gets an AI recommendation, saves a snapshot
router.post("/compute", async (req, res) => {
  try {
    const { score, factors } = await FutureScore.computeFactors(req.user.id);

    let recommendations = null;
    if (genAI) {
      try {
        const prompt = `A user's Future Score has just been computed from their real tracked data (habits, goals, mood) — not guessed. Factors (0-100 each):
${Object.entries(factors).map(([k, v]) => `${k}: ${v}`).join("\n")}
Overall score: ${score}/100

Write 2-3 short, specific, actionable recommendations (not generic motivational filler) targeting their lowest factors. Plain text, no JSON, no markdown headers.`;
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        recommendations = (await result.response).text().trim();
      } catch (aiErr) {
        console.error("Future Score AI recommendations failed (non-fatal):", aiErr);
      }
    }

    const saved = await FutureScore.save(req.user.id, { score, factors, recommendations });
    res.json({ success: true, futureScore: saved });
  } catch (err) {
    console.error("Compute future score error:", err);
    res.status(500).json({ success: false, error: "Could not compute your Future Score." });
  }
});

module.exports = router;
