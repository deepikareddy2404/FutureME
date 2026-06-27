const pool = require("../db/pool");
const Goal = require("./Goal");

const Roadmap = {
  /**
   * Creates (or replaces, if one already exists for this goal) a full roadmap:
   * milestones + monthly/weekly/daily tasks, all in one transaction.
   * shape: { expectedTimeline, requiredSkills: [], resources: [],
   *          milestones: [{ title, description }],
   *          tasks: { monthly: [string], weekly: [string], daily: [string] } }
   */
  async createOrReplace(goalId, userId, { expectedTimeline, requiredSkills, resources, milestones, tasks }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // A goal has at most one roadmap — wipe any previous one so regenerating is clean.
      await client.query(`DELETE FROM goal_roadmaps WHERE goal_id = $1`, [goalId]);

      const { rows: roadmapRows } = await client.query(
        `INSERT INTO goal_roadmaps (goal_id, user_id, expected_timeline, required_skills, resources)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [goalId, userId, expectedTimeline || null, JSON.stringify(requiredSkills || []), JSON.stringify(resources || [])]
      );
      const roadmap = roadmapRows[0];

      const savedMilestones = [];
      for (let i = 0; i < (milestones || []).length; i++) {
        const m = milestones[i];
        const { rows } = await client.query(
          `INSERT INTO roadmap_milestones (roadmap_id, title, description, sort_order)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [roadmap.id, m.title, m.description || null, i]
        );
        savedMilestones.push(rows[0]);
      }

      const savedTasks = [];
      for (const period of ["monthly", "weekly", "daily"]) {
        const items = (tasks && tasks[period]) || [];
        for (let i = 0; i < items.length; i++) {
          const { rows } = await client.query(
            `INSERT INTO roadmap_tasks (roadmap_id, period, title, sort_order)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [roadmap.id, period, items[i], i]
          );
          savedTasks.push(rows[0]);
        }
      }

      await client.query("COMMIT");
      return { ...roadmap, milestones: savedMilestones, tasks: savedTasks };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async findByGoal(goalId, userId) {
    const { rows: roadmaps } = await pool.query(
      `SELECT * FROM goal_roadmaps WHERE goal_id = $1 AND user_id = $2`,
      [goalId, userId]
    );
    if (roadmaps.length === 0) return null;
    const roadmap = roadmaps[0];

    const { rows: milestones } = await pool.query(
      `SELECT * FROM roadmap_milestones WHERE roadmap_id = $1 ORDER BY sort_order ASC`,
      [roadmap.id]
    );
    const { rows: tasks } = await pool.query(
      `SELECT * FROM roadmap_tasks WHERE roadmap_id = $1 ORDER BY period, sort_order ASC`,
      [roadmap.id]
    );
    return { ...roadmap, milestones, tasks };
  },

  async taskBelongsToUser(taskId, userId) {
    const { rows } = await pool.query(
      `SELECT t.id FROM roadmap_tasks t
       JOIN goal_roadmaps r ON r.id = t.roadmap_id
       WHERE t.id = $1 AND r.user_id = $2`,
      [taskId, userId]
    );
    return rows.length > 0;
  },

  /** Toggles a task's completed flag, then recomputes and saves the parent goal's progress %. */
  async toggleTask(taskId, userId) {
    const { rows: taskRows } = await pool.query(
      `SELECT t.*, r.goal_id FROM roadmap_tasks t
       JOIN goal_roadmaps r ON r.id = t.roadmap_id
       WHERE t.id = $1 AND r.user_id = $2`,
      [taskId, userId]
    );
    if (taskRows.length === 0) return null;
    const task = taskRows[0];
    const newCompleted = !task.completed;

    await pool.query(
      `UPDATE roadmap_tasks SET completed = $1, completed_at = $2 WHERE id = $3`,
      [newCompleted, newCompleted ? new Date() : null, taskId]
    );

    // Recompute goal progress: % of all tasks across the roadmap that are completed.
    const { rows: allTasks } = await pool.query(
      `SELECT completed FROM roadmap_tasks t
       JOIN goal_roadmaps r ON r.id = t.roadmap_id
       WHERE r.goal_id = $1`,
      [task.goal_id]
    );
    const total = allTasks.length;
    const done = allTasks.filter((t) => t.completed).length;
    const progressPercentage = total > 0 ? Math.round((done / total) * 100) : 0;

    await Goal.update(task.goal_id, userId, { progress_percentage: progressPercentage });

    return { completed: newCompleted, progressPercentage };
  },
};

module.exports = Roadmap;
