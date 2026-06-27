const pool = require("../db/pool");

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

const Journal = {
  async create(userId, content, sentiment) {
    const { rows } = await pool.query(
      `INSERT INTO journal_entries (user_id, entry_date, content, sentiment)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, toDateStr(new Date()), content, sentiment || null]
    );
    return rows[0];
  },

  async listByUser(userId, limit = 60) {
    const { rows } = await pool.query(
      `SELECT * FROM journal_entries WHERE user_id = $1 ORDER BY entry_date DESC, created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },

  async recent(userId, days = 7) {
    const { rows } = await pool.query(
      `SELECT * FROM journal_entries WHERE user_id = $1 AND entry_date >= (CURRENT_DATE - $2::int) ORDER BY entry_date ASC`,
      [userId, days]
    );
    return rows;
  },

  async saveSummary(userId, period, periodStart, summary, growthSuggestions) {
    const { rows } = await pool.query(
      `INSERT INTO journal_summaries (user_id, period, period_start, summary, growth_suggestions)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, period, period_start)
       DO UPDATE SET summary = $4, growth_suggestions = $5
       RETURNING *`,
      [userId, period, periodStart, summary, JSON.stringify(growthSuggestions || [])]
    );
    return rows[0];
  },

  async listSummaries(userId, limit = 12) {
    const { rows } = await pool.query(
      `SELECT * FROM journal_summaries WHERE user_id = $1 ORDER BY period_start DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },
};

module.exports = Journal;
