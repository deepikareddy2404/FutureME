const pool = require("../db/pool");

/** Returns the Monday (ISO week start) for a given date, as 'YYYY-MM-DD'. */
function isoWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getUTCDay() || 7; // Sunday = 7
  d.setUTCDate(d.getUTCDate() - day + 1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

const Reflection = {
  isoWeekStart,

  async upsertCurrentWeek(userId, fields) {
    const weekStart = isoWeekStart();
    const { wentWell, notWell, biggestChallenge, biggestAchievement, mood, learned } = fields;
    const { rows } = await pool.query(
      `INSERT INTO weekly_reflections (user_id, week_start, went_well, not_well, biggest_challenge, biggest_achievement, mood, learned)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (user_id, week_start)
       DO UPDATE SET went_well = $3, not_well = $4, biggest_challenge = $5, biggest_achievement = $6, mood = $7, learned = $8
       RETURNING *`,
      [userId, weekStart, wentWell, notWell, biggestChallenge, biggestAchievement, mood, learned]
    );
    return rows[0];
  },

  async setSummary(id, userId, summary) {
    const { rows } = await pool.query(
      `UPDATE weekly_reflections SET ai_summary = $1 WHERE id = $2 AND user_id = $3 RETURNING *`,
      [summary, id, userId]
    );
    return rows[0] || null;
  },

  async listByUser(userId, limit = 12) {
    const { rows } = await pool.query(
      `SELECT * FROM weekly_reflections WHERE user_id = $1 ORDER BY week_start DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },

  async currentWeek(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM weekly_reflections WHERE user_id = $1 AND week_start = $2`,
      [userId, isoWeekStart()]
    );
    return rows[0] || null;
  },

  async previousWeek(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM weekly_reflections WHERE user_id = $1 AND week_start < $2 ORDER BY week_start DESC LIMIT 1`,
      [userId, isoWeekStart()]
    );
    return rows[0] || null;
  },
};

module.exports = Reflection;
