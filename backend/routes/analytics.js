const express = require("express");
const pool = require("../db/pool");
const Mood = require("../models/Mood");
const Goal = require("../models/Goal");
const FutureLetter = require("../models/FutureLetter");
const ChatMessage = require("../models/ChatMessage");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/analytics - time series + summary data for the Analytics Dashboard (Phase 11)
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const [habitCompletionRows, moodLogs, goals, letters, conversationCount] = await Promise.all([
      pool.query(
        `SELECT completed_date::text AS date, COUNT(*)::int AS count
         FROM habit_logs WHERE user_id = $1 AND completed_date >= (CURRENT_DATE - 30)
         GROUP BY completed_date ORDER BY completed_date ASC`,
        [userId]
      ),
      Mood.listByUser(userId, 30),
      Goal.listByUser(userId),
      FutureLetter.listByUser(userId, 100),
      ChatMessage.countByUser(userId),
    ]);

    const moodScale = { great: 5, good: 4, okay: 3, low: 2, sad: 1.5, angry: 1 };
    const moodTrend = moodLogs.map((m) => ({ date: m.logged_date_str, value: moodScale[m.mood] || 3, mood: m.mood }));

    const goalCompletion = {
      active: goals.filter((g) => g.status === "active").length,
      completed: goals.filter((g) => g.status === "completed").length,
      archived: goals.filter((g) => g.status === "archived").length,
    };

    // Letters generated per day, last 30 days — used as a simple "AI Usage" signal alongside conversation count.
    const lettersByDay = {};
    letters.forEach((l) => {
      const day = new Date(l.created_at).toISOString().slice(0, 10);
      lettersByDay[day] = (lettersByDay[day] || 0) + 1;
    });

    res.json({
      success: true,
      analytics: {
        habitCompletion: habitCompletionRows.rows,
        moodTrend,
        goalCompletion,
        lettersByDay,
        totalLetters: letters.length,
        conversationCount,
      },
    });
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ success: false, error: "Could not load analytics." });
  }
});

module.exports = router;
