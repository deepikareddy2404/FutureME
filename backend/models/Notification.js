const pool = require("../db/pool");

const Notification = {
  async create(userId, type, message) {
    const { rows } = await pool.query(
      `INSERT INTO notifications (user_id, type, message) VALUES ($1, $2, $3) RETURNING *`,
      [userId, type, message]
    );
    return rows[0];
  },

  /** Avoids spamming duplicate notifications of the same type within the given window. */
  async createIfNotRecent(userId, type, message, hours = 20) {
    const { rows } = await pool.query(
      `SELECT id FROM notifications WHERE user_id = $1 AND type = $2 AND created_at > NOW() - ($3 || ' hours')::interval`,
      [userId, type, hours]
    );
    if (rows.length > 0) return null;
    return this.create(userId, type, message);
  },

  async listByUser(userId, limit = 30) {
    const { rows } = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },

  async unreadCount(userId) {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS count FROM notifications WHERE user_id = $1 AND read = FALSE`,
      [userId]
    );
    return rows[0].count;
  },

  async markRead(id, userId) {
    await pool.query(`UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2`, [id, userId]);
  },

  async markAllRead(userId) {
    await pool.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1`, [userId]);
  },
};

module.exports = Notification;
