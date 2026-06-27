const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Reflection = require("../models/Reflection");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

// GET /api/reflections - list past reflections + the current (possibly empty) week
router.get("/", async (req, res) => {
  try {
    const [reflections, currentWeek] = await Promise.all([
      Reflection.listByUser(req.user.id),
      Reflection.currentWeek(req.user.id),
    ]);
    res.json({ success: true, reflections, currentWeek });
  } catch (err) {
    console.error("List reflections error:", err);
    res.status(500).json({ success: false, error: "Could not load your reflections." });
  }
});

// POST /api/reflections  Body: { wentWell, notWell, biggestChallenge, biggestAchievement, mood, learned }
// Upserts this week's reflection, then (best-effort) asks Gemini for a short comparison summary vs last week.
router.post("/", async (req, res) => {
  try {
    const { wentWell, notWell, biggestChallenge, biggestAchievement, mood, learned } = req.body;
    if (!wentWell && !notWell && !biggestChallenge && !biggestAchievement && !learned) {
      return res.status(400).json({ success: false, error: "Please answer at least one reflection question." });
    }

    const saved = await Reflection.upsertCurrentWeek(req.user.id, {
      wentWell, notWell, biggestChallenge, biggestAchievement, mood, learned,
    });

    if (genAI) {
      try {
        const previous = await Reflection.previousWeek(req.user.id);
        const prompt = `Compare this week's reflection to the previous week's (if any) and write a short (2-4 sentence) AI summary highlighting growth, repeated patterns, or a notable shift. Be specific and direct, not generic.

This week:
Went well: ${wentWell || "(not answered)"}
Didn't go well: ${notWell || "(not answered)"}
Biggest challenge: ${biggestChallenge || "(not answered)"}
Biggest achievement: ${biggestAchievement || "(not answered)"}
Mood: ${mood || "(not answered)"}
Learned: ${learned || "(not answered)"}

${previous ? `Previous week:
Went well: ${previous.went_well || "(not answered)"}
Didn't go well: ${previous.not_well || "(not answered)"}
Biggest challenge: ${previous.biggest_challenge || "(not answered)"}` : "No previous week recorded — this is the first reflection."}

Return only the summary text, no JSON, no preamble.`;

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        const summaryText = (await result.response).text().trim();
        const updated = await Reflection.setSummary(saved.id, req.user.id, summaryText);
        return res.json({ success: true, reflection: updated || saved });
      } catch (aiErr) {
        console.error("Reflection AI summary failed (non-fatal):", aiErr);
      }
    }

    res.json({ success: true, reflection: saved });
  } catch (err) {
    console.error("Save reflection error:", err);
    res.status(500).json({ success: false, error: "Could not save your reflection." });
  }
});

module.exports = router;
