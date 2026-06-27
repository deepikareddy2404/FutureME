const express = require("express");
const Notification = require("../models/Notification");
const Habit = require("../models/Habit");
const Goal = require("../models/Goal");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

/**
 * Phase 16: Notifications (in-app only — no email/push delivery in this pass).
 * There's no background scheduler in this environment, so instead of a cron job,
 * relevant notifications are generated lazily whenever the user checks their
 * notification list. createIfNotRecent() prevents duplicate spam within 20h.
 */
async function generateContextualNotifications(userId) {
  const [habits, goals] = await Promise.all([
    Habit.listWithStats(userId),
    Goal.listByUser(userId),
  ]);

  const missed = habits.filter((h) => !h.completedToday);
  if (missed.length > 0) {
    await Notification.createIfNotRecent(
      userId,
      "missed_habit",
      `You haven't completed ${missed.length === 1 ? `"${missed[0].name}"` : `${missed.length} habits`} yet today.`
    );
  }

  const today = new Date();
  for (const goal of goals.filter((g) => g.status === "active" && g.target_date)) {
    const daysLeft = Math.ceil((new Date(goal.target_date) - today) / (1000 * 60 * 60 * 24));
    if (daysLeft >= 0 && daysLeft <= 7) {
      await Notification.createIfNotRecent(
        userId,
        "goal_deadline",
        `"${goal.title}" is due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`
      );
    }
  }
}

// GET /api/notifications
router.get("/", async (req, res) => {
  try {
    await generateContextualNotifications(req.user.id).catch((e) =>
      console.error("Notification generation failed (non-fatal):", e)
    );
    const [items, unreadCount] = await Promise.all([
      Notification.listByUser(req.user.id),
      Notification.unreadCount(req.user.id),
    ]);
    res.json({ success: true, notifications: items, unreadCount });
  } catch (err) {
    console.error("List notifications error:", err);
    res.status(500).json({ success: false, error: "Could not load notifications." });
  }
});

// POST /api/notifications/:id/read
router.post("/:id/read", async (req, res) => {
  try {
    await Notification.markRead(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Mark notification read error:", err);
    res.status(500).json({ success: false, error: "Could not update notification." });
  }
});

// POST /api/notifications/read-all
router.post("/read-all", async (req, res) => {
  try {
    await Notification.markAllRead(req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Mark all notifications read error:", err);
    res.status(500).json({ success: false, error: "Could not update notifications." });
  }
});

module.exports = router;
