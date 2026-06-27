const express = require("express");
const FutureLetter = require("../models/FutureLetter");
const ChatMessage = require("../models/ChatMessage");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/letters - list this user's past Future Letters (most recent first)
router.get("/", async (req, res) => {
  try {
    const letters = await FutureLetter.listByUser(req.user.id);
    res.json({ success: true, letters });
  } catch (err) {
    console.error("List letters error:", err);
    res.status(500).json({ success: false, error: "Could not load your Future Letters." });
  }
});

// GET /api/letters/:id - a single letter plus its chat history
router.get("/:id", async (req, res) => {
  try {
    const letter = await FutureLetter.findById(req.params.id, req.user.id);
    if (!letter) return res.status(404).json({ success: false, error: "Letter not found." });

    const messages = await ChatMessage.listByLetter(req.params.id, req.user.id);
    res.json({ success: true, letter, messages });
  } catch (err) {
    console.error("Get letter error:", err);
    res.status(500).json({ success: false, error: "Could not load this Future Letter." });
  }
});

module.exports = router;
