const pool = require("../db/pool");

const CATALOG = {
  "streak-7": "7-Day Streak",
  "streak-30": "30-Day Streak",
  "goal-completed": "Goal Completed",
  "conversations-100": "100 Conversations",
  "habit-master": "Habit Master",
  "future-builder": "Future Builder",
  "learning-champion": "Learning Champion",
};

const Achievement = {
  CATALOG,

  async listByUser(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM achievements WHERE user_id = $1 ORDER BY earned_at DESC`,
      [userId]
    );
    return rows;
  },

  /** Awards an achievement if not already earned. Returns the row if newly awarded, else null. */
  async award(userId, code) {
    if (!CATALOG[code]) throw new Error(`Unknown achievement code: ${code}`);
    const { rows } = await pool.query(
      `INSERT INTO achievements (user_id, code, title) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, code) DO NOTHING
       RETURNING *`,
      [userId, code, CATALOG[code]]
    );
    return rows[0] || null;
  },
};

module.exports = Achievement;
