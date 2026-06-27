const pool = require("../db/pool");

const Goal = {
  async create(userId, { title, description, targetDate }) {
    const { rows } = await pool.query(
      `INSERT INTO goals (user_id, title, description, target_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, title, description || null, targetDate || null]
    );
    return rows[0];
  },

  async listByUser(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM goals WHERE user_id = $1 ORDER BY
         CASE status WHEN 'active' THEN 0 WHEN 'completed' THEN 1 ELSE 2 END,
         created_at DESC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await pool.query(`SELECT * FROM goals WHERE id = $1 AND user_id = $2`, [id, userId]);
    return rows[0] || null;
  },

  async update(id, userId, fields) {
    const allowed = ["title", "description", "target_date", "progress_percentage", "status"];
    const sets = [];
    const values = [];
    let i = 1;
    for (const key of Object.keys(fields)) {
      if (!allowed.includes(key)) continue;
      if (fields[key] === undefined) continue;
      sets.push(`${key} = $${i}`);
      values.push(fields[key]);
      i++;
    }
    if (sets.length === 0) return this.findById(id, userId);

    values.push(id, userId);
    const { rows } = await pool.query(
      `UPDATE goals SET ${sets.join(", ")} WHERE id = $${i} AND user_id = $${i + 1} RETURNING *`,
      values
    );
    return rows[0] || null;
  },

  async remove(id, userId) {
    await pool.query(`DELETE FROM goals WHERE id = $1 AND user_id = $2`, [id, userId]);
  },

  async primaryActive(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM goals WHERE user_id = $1 AND status = 'active' ORDER BY created_at ASC LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  },
};

module.exports = Goal;
