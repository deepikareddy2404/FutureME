const pool = require("../db/pool");

const HORIZONS = ["30 Days", "3 Months", "6 Months", "1 Year", "3 Years", "5 Years", "10 Years"];

const FutureTimeline = {
  HORIZONS,

  /**
   * Saves a generated timeline + its milestones in one transaction.
   * milestones: array aligned with HORIZONS order, each shaped like
   * { identity, achievements: [], skills: [], challenges: [], habits: [],
   *   financialGrowth, careerGrowth, health, relationships, motivation }
   */
  async create(userId, { goal, tone, milestones }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const { rows: timelineRows } = await client.query(
        `INSERT INTO future_timelines (user_id, goal, tone) VALUES ($1, $2, $3) RETURNING *`,
        [userId, goal, tone]
      );
      const timeline = timelineRows[0];

      const savedMilestones = [];
      for (let i = 0; i < milestones.length; i++) {
        const m = milestones[i];
        const horizon = m.horizon || HORIZONS[i] || `Step ${i + 1}`;
        const { rows } = await client.query(
          `INSERT INTO timeline_milestones
            (timeline_id, horizon, sort_order, identity, achievements, skills, challenges, habits,
             financial_growth, career_growth, health, relationships, motivation)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           RETURNING *`,
          [
            timeline.id,
            horizon,
            i,
            m.identity || null,
            JSON.stringify(m.achievements || []),
            JSON.stringify(m.skills || []),
            JSON.stringify(m.challenges || []),
            JSON.stringify(m.habits || []),
            m.financialGrowth || null,
            m.careerGrowth || null,
            m.health || null,
            m.relationships || null,
            m.motivation || null,
          ]
        );
        savedMilestones.push(rows[0]);
      }

      await client.query("COMMIT");
      return { ...timeline, milestones: savedMilestones };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async latestByUser(userId) {
    const { rows: timelines } = await pool.query(
      `SELECT * FROM future_timelines WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );
    if (timelines.length === 0) return null;

    const timeline = timelines[0];
    const { rows: milestones } = await pool.query(
      `SELECT * FROM timeline_milestones WHERE timeline_id = $1 ORDER BY sort_order ASC`,
      [timeline.id]
    );
    return { ...timeline, milestones };
  },

  async findById(id, userId) {
    const { rows: timelines } = await pool.query(
      `SELECT * FROM future_timelines WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    if (timelines.length === 0) return null;

    const timeline = timelines[0];
    const { rows: milestones } = await pool.query(
      `SELECT * FROM timeline_milestones WHERE timeline_id = $1 ORDER BY sort_order ASC`,
      [timeline.id]
    );
    return { ...timeline, milestones };
  },

  async listByUser(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM future_timelines WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },
};

module.exports = FutureTimeline;
