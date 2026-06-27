const pool = require("../db/pool");

const FutureLetter = {
  async create(userId, { name, age, goal, struggle, oneYearVision, tone, data }) {
    const { rows } = await pool.query(
      `INSERT INTO future_letters
        (user_id, name, age, goal, struggle, one_year_vision, tone, message, future_identity, next_moves, habit, warning, mantra, daily_plan)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        userId,
        name,
        age,
        goal,
        struggle,
        oneYearVision,
        tone,
        data.message,
        data.futureIdentity,
        JSON.stringify(data.nextMoves || []),
        data.habit,
        data.warning,
        data.mantra,
        JSON.stringify(data.dailyPlan || []),
      ]
    );
    return rows[0];
  },

  async listByUser(userId, limit = 20) {
    const { rows } = await pool.query(
      `SELECT * FROM future_letters WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await pool.query(
      `SELECT * FROM future_letters WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return rows[0] || null;
  },

  async latest(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM future_letters WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  },
};

module.exports = FutureLetter;
