const pool = require("../db/pool");
const Goal = require("./Goal");
const Habit = require("./Habit");
const Mood = require("./Mood");

const FutureScore = {
  /**
   * Computes the score from real tracked data — not an AI guess. Each factor
   * is 0-100, the overall score is their average. AI is only used afterward
   * to phrase recommendations, never to invent the numbers.
   */
  async computeFactors(userId) {
    const [goals, habits, moodSummary] = await Promise.all([
      Goal.listByUser(userId),
      Habit.listWithStats(userId),
      Mood.recentAverage(userId, 14),
    ]);

    const activeGoals = goals.filter((g) => g.status === "active");
    const careerProgress = activeGoals.length
      ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress_percentage, 0) / activeGoals.length)
      : 0;

    const consistency = habits.length
      ? Math.round(habits.reduce((sum, h) => sum + Math.min(h.currentStreak, 30) / 30, 0) / habits.length * 100)
      : 0;

    const discipline = habits.length
      ? Math.round(habits.reduce((sum, h) => sum + h.completionPercentage, 0) / habits.length)
      : 0;

    // "Learning" approximated by roadmap task completion would need a join across all goals' roadmaps;
    // for now we use goal progress as a proxy signal until Phase 6 roadmaps are tied in more deeply.
    const learning = careerProgress;

    const health = moodSummary ? Math.round((moodSummary.average / 5) * 100) : 50;

    // Confidence/mindset proxied from mood + consistency (no separate survey data yet).
    const confidence = Math.round((health + consistency) / 2);
    const mindset = Math.round((health + discipline) / 2);
    const productivity = Math.round((discipline + consistency) / 2);

    const factors = {
      discipline,
      consistency,
      learning,
      health,
      confidence,
      productivity,
      mindset,
      careerProgress,
    };

    const score = Math.round(
      Object.values(factors).reduce((sum, v) => sum + v, 0) / Object.values(factors).length
    );

    return { score, factors };
  },

  async save(userId, { score, factors, recommendations }) {
    const { rows } = await pool.query(
      `INSERT INTO future_scores (user_id, score, factors, recommendations) VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, score, JSON.stringify(factors), recommendations || null]
    );
    return rows[0];
  },

  async history(userId, limit = 30) {
    const { rows } = await pool.query(
      `SELECT * FROM future_scores WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },

  async latest(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM future_scores WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  },
};

module.exports = FutureScore;
