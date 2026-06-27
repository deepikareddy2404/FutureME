const pool = require("../db/pool");

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

const Mood = {
  /** Upserts today's mood (one entry per user per day). */
  async logToday(userId, mood, note) {
    const today = toDateStr(new Date());
    const { rows } = await pool.query(
      `INSERT INTO mood_logs (user_id, mood, note, logged_date)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, logged_date)
       DO UPDATE SET mood = $2, note = $3
       RETURNING *`,
      [userId, mood, note || null, today]
    );
    return rows[0];
  },

  async listByUser(userId, days = 90) {
    const { rows } = await pool.query(
      `SELECT *, logged_date::text AS logged_date_str FROM mood_logs
       WHERE user_id = $1 AND logged_date >= (CURRENT_DATE - $2::int)
       ORDER BY logged_date ASC`,
      [userId, days]
    );
    return rows;
  },

  async recentAverage(userId, days = 7) {
    // Map moods to a 1-5 scale so we can average them for the Future Score / memory context.
    const scale = { great: 5, good: 4, okay: 3, low: 2, sad: 1.5, angry: 1 };
    const logs = await this.listByUser(userId, days);
    if (logs.length === 0) return null;
    const avg = logs.reduce((sum, l) => sum + (scale[l.mood] || 3), 0) / logs.length;
    return { average: Math.round(avg * 10) / 10, count: logs.length, mostRecent: logs[logs.length - 1].mood };
  },
};

module.exports = Mood;
