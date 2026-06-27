const pool = require("../db/pool");

const ChatMessage = {
  async create(userId, letterId, role, message) {
    const { rows } = await pool.query(
      `INSERT INTO chat_messages (user_id, letter_id, role, message)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, letterId, role, message]
    );
    return rows[0];
  },

  async listByLetter(letterId, userId) {
    const { rows } = await pool.query(
      `SELECT * FROM chat_messages WHERE letter_id = $1 AND user_id = $2 ORDER BY created_at ASC`,
      [letterId, userId]
    );
    return rows;
  },

  async countByUser(userId) {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS count FROM chat_messages WHERE user_id = $1`,
      [userId]
    );
    return rows[0].count;
  },

  async recentByUser(userId, limit = 5) {
    const { rows } = await pool.query(
      `SELECT * FROM chat_messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },
};

module.exports = ChatMessage;
