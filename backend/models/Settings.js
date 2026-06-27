const pool = require("../db/pool");

const Settings = {
  async updateProfile(userId, { name }) {
    const { rows } = await pool.query(
      `UPDATE users SET name = COALESCE($1, name) WHERE id = $2 RETURNING id, name, email, preferences`,
      [name, userId]
    );
    return rows[0] || null;
  },

  async getPreferences(userId) {
    const { rows } = await pool.query(`SELECT preferences FROM users WHERE id = $1`, [userId]);
    return rows[0]?.preferences || {};
  },

  async updatePreferences(userId, patch) {
    const current = await this.getPreferences(userId);
    const merged = { ...current, ...patch };
    const { rows } = await pool.query(
      `UPDATE users SET preferences = $1 WHERE id = $2 RETURNING preferences`,
      [JSON.stringify(merged), userId]
    );
    return rows[0].preferences;
  },

  async deleteAccount(userId) {
    // ON DELETE CASCADE on every child table handles cleanup.
    await pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
  },

  /** Full JSON export of everything we store about this user (Phase 17 / 18: Export Data). */
  async exportAllData(userId) {
    const tables = [
      ["profile", `SELECT id, name, email, created_at, preferences FROM users WHERE id = $1`],
      ["futureLetters", `SELECT * FROM future_letters WHERE user_id = $1 ORDER BY created_at`],
      ["chatMessages", `SELECT * FROM chat_messages WHERE user_id = $1 ORDER BY created_at`],
      ["goals", `SELECT * FROM goals WHERE user_id = $1 ORDER BY created_at`],
      ["habits", `SELECT * FROM habits WHERE user_id = $1 ORDER BY created_at`],
      ["habitLogs", `SELECT hl.* FROM habit_logs hl JOIN habits h ON h.id = hl.habit_id WHERE h.user_id = $1`],
      ["futureTimelines", `SELECT * FROM future_timelines WHERE user_id = $1 ORDER BY created_at`],
      ["moodLogs", `SELECT * FROM mood_logs WHERE user_id = $1 ORDER BY logged_date`],
      ["weeklyReflections", `SELECT * FROM weekly_reflections WHERE user_id = $1 ORDER BY week_start`],
      ["futureScores", `SELECT * FROM future_scores WHERE user_id = $1 ORDER BY created_at`],
      ["journalEntries", `SELECT * FROM journal_entries WHERE user_id = $1 ORDER BY entry_date`],
      ["visionItems", `SELECT * FROM vision_items WHERE user_id = $1 ORDER BY sort_order`],
      ["achievements", `SELECT * FROM achievements WHERE user_id = $1 ORDER BY earned_at`],
    ];

    const out = {};
    for (const [key, query] of tables) {
      const { rows } = await pool.query(query, [userId]);
      out[key] = rows;
    }
    return out;
  },

  /** Reset AI memory: clears generated letters + chat history, keeps goals/habits/etc. intact. */
  async resetAIMemory(userId) {
    await pool.query(`DELETE FROM chat_messages WHERE user_id = $1`, [userId]);
    await pool.query(`DELETE FROM future_letters WHERE user_id = $1`, [userId]);
    await pool.query(`DELETE FROM future_timelines WHERE user_id = $1`, [userId]);
  },
};

module.exports = Settings;
