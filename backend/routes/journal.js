const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Journal = require("../models/Journal");
const Reflection = require("../models/Reflection");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

// GET /api/journal
router.get("/", async (req, res) => {
  try {
    const [entries, summaries] = await Promise.all([
      Journal.listByUser(req.user.id),
      Journal.listSummaries(req.user.id),
    ]);
    res.json({ success: true, entries, summaries });
  } catch (err) {
    console.error("List journal error:", err);
    res.status(500).json({ success: false, error: "Could not load your journal." });
  }
});

// POST /api/journal  Body: { content }
router.post("/", async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: "Journal entry cannot be empty." });
    }

    let sentiment = null;
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(
          `Classify the overall sentiment of this journal entry as exactly one word: positive, neutral, or negative. Entry: "${content}". Reply with only the one word.`
        );
        sentiment = (await result.response).text().trim().toLowerCase().replace(/[^a-z]/g, "");
        if (!["positive", "neutral", "negative"].includes(sentiment)) sentiment = null;
      } catch (aiErr) {
        console.error("Journal sentiment classification failed (non-fatal):", aiErr);
      }
    }

    const entry = await Journal.create(req.user.id, content.trim(), sentiment);
    res.status(201).json({ success: true, entry });
  } catch (err) {
    console.error("Create journal entry error:", err);
    res.status(500).json({ success: false, error: "Could not save your journal entry." });
  }
});

// POST /api/journal/summary - generates a weekly summary + growth suggestions from the last 7 days of entries
router.post("/summary", async (req, res) => {
  try {
    if (!genAI) return res.status(500).json({ success: false, error: "AI service is not configured." });

    const entries = await Journal.recent(req.user.id, 7);
    if (entries.length === 0) {
      return res.status(400).json({ success: false, error: "No journal entries in the last 7 days to summarize." });
    }

    const entriesText = entries.map((e) => `[${e.entry_date}] ${e.content}`).join("\n\n");
    const prompt = `Summarize this person's last 7 days of journal entries. Identify behavior patterns and give 2-3 concrete growth suggestions.

Entries:
${entriesText}

Return only valid JSON:
{
  "summary": "3-5 sentence summary of the week, identifying patterns.",
  "growthSuggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"]
}`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const text = (await result.response).text();
    const cleaned = text.trim().replace(/^```(json)?/, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned);

    const weekStart = Reflection.isoWeekStart();
    const saved = await Journal.saveSummary(req.user.id, "weekly", weekStart, parsed.summary, parsed.growthSuggestions);
    res.json({ success: true, summary: saved });
  } catch (err) {
    console.error("Journal summary error:", err);
    res.status(500).json({ success: false, error: "Could not generate a journal summary right now." });
  }
});

module.exports = router;
