const pool = require("../db/pool");

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

/** Computes current and longest daily streaks from a sorted (desc) list of 'YYYY-MM-DD' dates. */
function computeStreaks(datesDesc) {
  if (datesDesc.length === 0) return { current: 0, longest: 0 };

  const dates = datesDesc.map((d) => new Date(d + "T00:00:00Z").getTime());
  const oneDay = 24 * 60 * 60 * 1000;

  // Current streak: consecutive days counting back from today or yesterday
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  let current = 0;
  let cursor = today.getTime();
  // allow the streak to "start" from today or yesterday (so missing today doesn't zero it out yet)
  if (dates[0] !== cursor && dates[0] !== cursor - oneDay) {
    current = 0;
  } else {
    cursor = dates[0];
    current = 1;
    for (let i = 1; i < dates.length; i++) {
      if (cursor - dates[i] === oneDay) {
        current++;
        cursor = dates[i];
      } else if (dates[i] === cursor) {
        continue; // duplicate safety
      } else {
        break;
      }
    }
  }

  // Longest streak: scan all dates ascending for the longest consecutive run
  const asc = [...dates].sort((a, b) => a - b);
  let longest = 1;
  let run = 1;
  for (let i = 1; i < asc.length; i++) {
    if (asc[i] - asc[i - 1] === oneDay) {
      run++;
    } else if (asc[i] === asc[i - 1]) {
      continue;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
  }

  return { current, longest };
}

const Habit = {
  async create(userId, { name, frequency }) {
    const { rows } = await pool.query(
      `INSERT INTO habits (user_id, name, frequency) VALUES ($1, $2, $3) RETURNING *`,
      [userId, name, frequency || "daily"]
    );
    return rows[0];
  },

  async update(id, userId, { name, frequency }) {
    const { rows } = await pool.query(
      `UPDATE habits SET name = COALESCE($1, name), frequency = COALESCE($2, frequency)
       WHERE id = $3 AND user_id = $4 RETURNING *`,
      [name, frequency, id, userId]
    );
    return rows[0] || null;
  },

  async remove(id, userId) {
    await pool.query(`DELETE FROM habits WHERE id = $1 AND user_id = $2`, [id, userId]);
  },

  /** Returns all non-archived habits for a user, each enriched with streaks, completion %, and today's status. */
  async listWithStats(userId) {
    const { rows: habits } = await pool.query(
      `SELECT * FROM habits WHERE user_id = $1 AND archived = FALSE ORDER BY created_at ASC`,
      [userId]
    );
    if (habits.length === 0) return [];

    const ids = habits.map((h) => h.id);
    const { rows: logs } = await pool.query(
      `SELECT habit_id, completed_date::text AS completed_date
       FROM habit_logs WHERE habit_id = ANY($1::int[]) ORDER BY completed_date DESC`,
      [ids]
    );

    const today = toDateStr(new Date());
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

    return habits.map((habit) => {
      const habitLogs = logs.filter((l) => l.habit_id === habit.id);
      const dates = habitLogs.map((l) => l.completed_date);
      const { current, longest } = computeStreaks(dates);
      const completedToday = dates.includes(today);
      const completionsLast30 = dates.filter((d) => new Date(d) >= thirtyDaysAgo).length;
      const completionPercentage = Math.round((completionsLast30 / 30) * 100);

      return {
        ...habit,
        completedToday,
        currentStreak: current,
        longestStreak: longest,
        completionPercentage,
      };
    });
  },

  async toggleToday(habitId, userId) {
    const today = toDateStr(new Date());
    const existing = await pool.query(
      `SELECT id FROM habit_logs WHERE habit_id = $1 AND completed_date = $2`,
      [habitId, today]
    );

    if (existing.rows.length > 0) {
      await pool.query(`DELETE FROM habit_logs WHERE id = $1`, [existing.rows[0].id]);
      return { completed: false };
    }

    await pool.query(
      `INSERT INTO habit_logs (habit_id, user_id, completed_date) VALUES ($1, $2, $3)`,
      [habitId, userId, today]
    );
    return { completed: true };
  },

  async belongsToUser(habitId, userId) {
    const { rows } = await pool.query(`SELECT id FROM habits WHERE id = $1 AND user_id = $2`, [habitId, userId]);
    return rows.length > 0;
  },
};

module.exports = Habit;
