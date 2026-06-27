const express = require("express");
const Mood = require("../models/Mood");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const VALID_MOODS = ["great", "good", "okay", "low", "sad", "angry"];

// POST /api/mood  Body: { mood, note? } - upserts today's mood
router.post("/", async (req, res) => {
  try {
    const { mood, note } = req.body;
    if (!VALID_MOODS.includes(mood)) {
      return res.status(400).json({ success: false, error: "Please select a valid mood." });
    }
    const entry = await Mood.logToday(req.user.id, mood, note);
    res.json({ success: true, mood: entry });
  } catch (err) {
    console.error("Log mood error:", err);
    res.status(500).json({ success: false, error: "Could not log your mood." });
  }
});

// GET /api/mood?days=90 - mood history + trend summary
router.get("/", async (req, res) => {
  try {
    const days = parseInt(req.query.days, 10) || 90;
    const logs = await Mood.listByUser(req.user.id, days);
    const trend = await Mood.recentAverage(req.user.id, 7);
    res.json({ success: true, logs, trend });
  } catch (err) {
    console.error("List mood error:", err);
    res.status(500).json({ success: false, error: "Could not load your mood history." });
  }
});

module.exports = router;
