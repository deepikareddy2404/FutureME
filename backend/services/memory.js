const Goal = require("../models/Goal");
const Habit = require("../models/Habit");
const FutureLetter = require("../models/FutureLetter");

/**
 * Phase 4: AI Memory.
 * Pulls together everything we know about the user — active goal, habit
 * streaks, missed habits, and their most recent Future Letter — into a
 * compact text block that gets injected into every Gemini prompt so
 * FutureMe responds with awareness of real progress, not just whatever
 * was typed into the current form/chat.
 */
async function buildMemoryContext(userId) {
  const [goals, habits, latestLetter] = await Promise.all([
    Goal.listByUser(userId),
    Habit.listWithStats(userId),
    FutureLetter.latest(userId),
  ]);

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

  const completedToday = habits.filter((h) => h.completedToday);
  const missedToday = habits.filter((h) => !h.completedToday);
  const strongestHabit = habits.reduce(
    (best, h) => (h.currentStreak > (best?.currentStreak || 0) ? h : best),
    null
  );
  const brokenStreaks = habits.filter((h) => h.currentStreak === 0 && h.longestStreak > 0);

  const lines = [];

  if (activeGoals.length > 0) {
    lines.push(
      "Active goals: " +
        activeGoals.map((g) => `"${g.title}" (${g.progress_percentage}% progress)`).join(", ")
    );
  }
  if (completedGoals.length > 0) {
    lines.push(`Goals already completed: ${completedGoals.map((g) => `"${g.title}"`).join(", ")}.`);
  }

  if (habits.length > 0) {
    lines.push(
      `Habit check-in: ${completedToday.length}/${habits.length} habits completed today` +
        (missedToday.length > 0
          ? ` — missed today: ${missedToday.map((h) => h.name).join(", ")}.`
          : ".")
    );
  }
  if (strongestHabit && strongestHabit.currentStreak > 0) {
    lines.push(`Strongest current streak: "${strongestHabit.name}" at ${strongestHabit.currentStreak} day(s).`);
  }
  if (brokenStreaks.length > 0) {
    lines.push(
      `Recently broken streaks (longest before breaking, for context): ` +
        brokenStreaks.map((h) => `"${h.name}" (was ${h.longestStreak} days)`).join(", ") +
        "."
    );
  }

  if (latestLetter) {
    lines.push(
      `Most recent FutureMe letter was about the goal "${latestLetter.goal}", generated on ${new Date(
        latestLetter.created_at
      ).toLocaleDateString()}. Warning given then: "${latestLetter.warning}".`
    );
  }

  if (lines.length === 0) {
    return "No prior goals, habits, or letters recorded yet — this may be a new user with no tracked history.";
  }

  return lines.join("\n");
}

module.exports = { buildMemoryContext };
