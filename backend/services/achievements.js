const Achievement = require("../models/Achievement");
const Habit = require("../models/Habit");
const Goal = require("../models/Goal");
const ChatMessage = require("../models/ChatMessage");
const FutureLetter = require("../models/FutureLetter");
const pool = require("../db/pool");

/**
 * Phase 15: Gamification.
 * Checks all achievement triggers for a user and awards any newly-earned ones.
 * Cheap to run after any relevant action since data volumes per user are small.
 * Returns an array of newly-awarded achievements (for a toast/animation on the frontend).
 */
async function checkAndAwardAll(userId) {
  const newlyAwarded = [];

  const [habits, goals, conversationCount, letters] = await Promise.all([
    Habit.listWithStats(userId),
    Goal.listByUser(userId),
    ChatMessage.countByUser(userId),
    FutureLetter.listByUser(userId, 1),
  ]);

  // Streaks
  if (habits.some((h) => h.currentStreak >= 7)) {
    const awarded = await Achievement.award(userId, "streak-7");
    if (awarded) newlyAwarded.push(awarded);
  }
  if (habits.some((h) => h.currentStreak >= 30)) {
    const awarded = await Achievement.award(userId, "streak-30");
    if (awarded) newlyAwarded.push(awarded);
  }

  // Habit Master: at least 3 habits each with a 7+ day streak
  if (habits.filter((h) => h.currentStreak >= 7).length >= 3) {
    const awarded = await Achievement.award(userId, "habit-master");
    if (awarded) newlyAwarded.push(awarded);
  }

  // Goal completed
  if (goals.some((g) => g.status === "completed")) {
    const awarded = await Achievement.award(userId, "goal-completed");
    if (awarded) newlyAwarded.push(awarded);
  }

  // 100 conversations (chat turns, both sides counted)
  if (conversationCount >= 100) {
    const awarded = await Achievement.award(userId, "conversations-100");
    if (awarded) newlyAwarded.push(awarded);
  }

  // Future Builder: generated at least one Future Letter
  if (letters.length > 0) {
    const awarded = await Achievement.award(userId, "future-builder");
    if (awarded) newlyAwarded.push(awarded);
  }

  // Learning Champion: completed at least 10 roadmap tasks across all goals
  const { rows: completedTaskRows } = await pool.query(
    `SELECT COUNT(*)::int AS count FROM roadmap_tasks t
     JOIN goal_roadmaps r ON r.id = t.roadmap_id
     WHERE r.user_id = $1 AND t.completed = TRUE`,
    [userId]
  );
  if (completedTaskRows[0].count >= 10) {
    const awarded = await Achievement.award(userId, "learning-champion");
    if (awarded) newlyAwarded.push(awarded);
  }

  return newlyAwarded;
}

module.exports = { checkAndAwardAll };
