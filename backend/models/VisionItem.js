const pool = require("../db/pool");

const VisionItem = {
  async create(userId, { category, title, imageUrl, note }) {
    const { rows: countRows } = await pool.query(
      `SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM vision_items WHERE user_id = $1`,
      [userId]
    );
    const { rows } = await pool.query(
      `INSERT INTO vision_items (user_id, category, title, image_url, note, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, category, title, imageUrl || null, note || null, countRows[0].next_order]
    );
    return rows[0];
  },

  async listByUser(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM vision_items WHERE user_id = $1 ORDER BY sort_order ASC`,
      [userId]
    );
    return rows;
  },

  async remove(id, userId) {
    await pool.query(`DELETE FROM vision_items WHERE id = $1 AND user_id = $2`, [id, userId]);
  },
};

module.exports = VisionItem;
