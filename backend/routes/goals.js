const express = require("express");
const Goal = require("../models/Goal");
const { requireAuth } = require("../middleware/auth");
const { checkAndAwardAll } = require("../services/achievements");

const router = express.Router();
router.use(requireAuth);

// GET /api/goals
router.get("/", async (req, res) => {
  try {
    const goals = await Goal.listByUser(req.user.id);
    res.json({ success: true, goals });
  } catch (err) {
    console.error("List goals error:", err);
    res.status(500).json({ success: false, error: "Could not load goals." });
  }
});

// POST /api/goals  Body: { title, description?, targetDate? }
router.post("/", async (req, res) => {
  try {
    const { title, description, targetDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: "A goal title is required." });
    }
    const goal = await Goal.create(req.user.id, { title: title.trim(), description, targetDate });
    res.status(201).json({ success: true, goal });
  } catch (err) {
    console.error("Create goal error:", err);
    res.status(500).json({ success: false, error: "Could not create goal." });
  }
});

// PATCH /api/goals/:id  Body: any of { title, description, targetDate, progressPercentage, status }
router.patch("/:id", async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id, req.user.id);
    if (!goal) return res.status(404).json({ success: false, error: "Goal not found." });

    const { title, description, targetDate, progressPercentage, status } = req.body;
    const updated = await Goal.update(req.params.id, req.user.id, {
      title,
      description,
      target_date: targetDate,
      progress_percentage: progressPercentage,
      status,
    });
    checkAndAwardAll(req.user.id).catch((e) => console.error("Achievement check failed (non-fatal):", e));
    res.json({ success: true, goal: updated });
  } catch (err) {
    console.error("Update goal error:", err);
    res.status(500).json({ success: false, error: "Could not update goal." });
  }
});

// DELETE /api/goals/:id
router.delete("/:id", async (req, res) => {
  try {
    await Goal.remove(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete goal error:", err);
    res.status(500).json({ success: false, error: "Could not delete goal." });
  }
});

module.exports = router;
