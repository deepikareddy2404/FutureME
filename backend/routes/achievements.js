const express = require("express");
const Achievement = require("../models/Achievement");
const { requireAuth } = require("../middleware/auth");
const { checkAndAwardAll } = require("../services/achievements");

const router = express.Router();
router.use(requireAuth);

// GET /api/achievements - earned achievements + the full catalog (so the frontend can show locked ones too)
router.get("/", async (req, res) => {
  try {
    const earned = await Achievement.listByUser(req.user.id);
    res.json({ success: true, earned, catalog: Achievement.CATALOG });
  } catch (err) {
    console.error("List achievements error:", err);
    res.status(500).json({ success: false, error: "Could not load your achievements." });
  }
});

// POST /api/achievements/check - re-runs all triggers (useful for the frontend to call on dashboard load)
router.post("/check", async (req, res) => {
  try {
    const newlyAwarded = await checkAndAwardAll(req.user.id);
    res.json({ success: true, newlyAwarded });
  } catch (err) {
    console.error("Check achievements error:", err);
    res.status(500).json({ success: false, error: "Could not check achievements." });
  }
});

module.exports = router;
