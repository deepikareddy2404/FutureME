const express = require("express");
const VisionItem = require("../models/VisionItem");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/vision
router.get("/", async (req, res) => {
  try {
    const items = await VisionItem.listByUser(req.user.id);
    res.json({ success: true, items });
  } catch (err) {
    console.error("List vision items error:", err);
    res.status(500).json({ success: false, error: "Could not load your vision board." });
  }
});

// POST /api/vision  Body: { category, title, imageUrl?, note? }
router.post("/", async (req, res) => {
  try {
    const { category, title, imageUrl, note } = req.body;
    if (!category || !title) {
      return res.status(400).json({ success: false, error: "A category and title are required." });
    }
    const item = await VisionItem.create(req.user.id, { category, title, imageUrl, note });
    res.status(201).json({ success: true, item });
  } catch (err) {
    console.error("Create vision item error:", err);
    res.status(500).json({ success: false, error: "Could not add to your vision board." });
  }
});

// DELETE /api/vision/:id
router.delete("/:id", async (req, res) => {
  try {
    await VisionItem.remove(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete vision item error:", err);
    res.status(500).json({ success: false, error: "Could not remove this item." });
  }
});

module.exports = router;
