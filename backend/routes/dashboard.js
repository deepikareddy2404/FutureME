const express = require("express");
const Goal = require("../models/Goal");
const Habit = require("../models/Habit");
const FutureLetter = require("../models/FutureLetter");
const ChatMessage = require("../models/ChatMessage");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/dashboard - the single aggregated payload the dashboard screen needs
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const [goals, habits, recentLetters, latestLetter, conversationCount] = await Promise.all([
      Goal.listByUser(userId),
      Habit.listWithStats(userId),
      FutureLetter.listByUser(userId, 5),
      FutureLetter.latest(userId),
      ChatMessage.countByUser(userId),
    ]);

    const activeGoals = goals.filter((g) => g.status === "active");
    const currentGoal = activeGoals[0] || null;

    const habitsCompletedToday = habits.filter((h) => h.completedToday).length;
    const longestCurrentStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);
    const avgCompletionPercentage = habits.length
      ? Math.round(habits.reduce((sum, h) => sum + h.completionPercentage, 0) / habits.length)
      : 0;

    res.json({
      success: true,
      dashboard: {
        currentGoal,
        activeGoalsCount: activeGoals.length,
        habits,
        habitsCompletedToday,
        habitsTotal: habits.length,
        currentStreak: longestCurrentStreak,
        weeklyProgressPercentage: avgCompletionPercentage,
        recentLetters,
        latestLetter,
        conversationCount,
      },
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ success: false, error: "Could not load your dashboard." });
  }
});

module.exports = router;
