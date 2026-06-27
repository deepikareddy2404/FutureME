const express = require("express");
const Habit = require("../models/Habit");
const { requireAuth } = require("../middleware/auth");
const { checkAndAwardAll } = require("../services/achievements");

const router = express.Router();
router.use(requireAuth);

// GET /api/habits
router.get("/", async (req, res) => {
  try {
    const habits = await Habit.listWithStats(req.user.id);
    res.json({ success: true, habits });
  } catch (err) {
    console.error("List habits error:", err);
    res.status(500).json({ success: false, error: "Could not load habits." });
  }
});

// POST /api/habits  Body: { name, frequency? }
router.post("/", async (req, res) => {
  try {
    const { name, frequency } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: "A habit name is required." });
    }
    const habit = await Habit.create(req.user.id, { name: name.trim(), frequency });
    res.status(201).json({ success: true, habit });
  } catch (err) {
    console.error("Create habit error:", err);
    res.status(500).json({ success: false, error: "Could not create habit." });
  }
});

// PATCH /api/habits/:id  Body: { name?, frequency? }
router.patch("/:id", async (req, res) => {
  try {
    const ok = await Habit.belongsToUser(req.params.id, req.user.id);
    if (!ok) return res.status(404).json({ success: false, error: "Habit not found." });

    const habit = await Habit.update(req.params.id, req.user.id, req.body);
    res.json({ success: true, habit });
  } catch (err) {
    console.error("Update habit error:", err);
    res.status(500).json({ success: false, error: "Could not update habit." });
  }
});

// DELETE /api/habits/:id
router.delete("/:id", async (req, res) => {
  try {
    await Habit.remove(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete habit error:", err);
    res.status(500).json({ success: false, error: "Could not delete habit." });
  }
});

// POST /api/habits/:id/toggle  - marks/unmarks today as complete for this habit
router.post("/:id/toggle", async (req, res) => {
  try {
    const ok = await Habit.belongsToUser(req.params.id, req.user.id);
    if (!ok) return res.status(404).json({ success: false, error: "Habit not found." });

    const result = await Habit.toggleToday(req.params.id, req.user.id);
    checkAndAwardAll(req.user.id).catch((e) => console.error("Achievement check failed (non-fatal):", e));
    res.json({ success: true, ...result });
  } catch (err) {
    console.error("Toggle habit error:", err);
    res.status(500).json({ success: false, error: "Could not update habit completion." });
  }
});

module.exports = router;
