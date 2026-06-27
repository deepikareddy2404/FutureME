const express = require("express");
const Settings = require("../models/Settings");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const COOKIE_NAME = "token";

// GET /api/settings - current profile + preferences
router.get("/", async (req, res) => {
  try {
    const preferences = await Settings.getPreferences(req.user.id);
    res.json({ success: true, preferences });
  } catch (err) {
    console.error("Get settings error:", err);
    res.status(500).json({ success: false, error: "Could not load your settings." });
  }
});

// PATCH /api/settings/profile  Body: { name }
router.patch("/profile", async (req, res) => {
  try {
    const updated = await Settings.updateProfile(req.user.id, { name: req.body.name });
    res.json({ success: true, user: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ success: false, error: "Could not update your profile." });
  }
});

// PATCH /api/settings/preferences  Body: any of { theme, language, notifications, privacy }
router.patch("/preferences", async (req, res) => {
  try {
    const preferences = await Settings.updatePreferences(req.user.id, req.body);
    res.json({ success: true, preferences });
  } catch (err) {
    console.error("Update preferences error:", err);
    res.status(500).json({ success: false, error: "Could not update your preferences." });
  }
});

// GET /api/settings/export - full JSON export of everything stored about this user
router.get("/export", async (req, res) => {
  try {
    const data = await Settings.exportAllData(req.user.id);
    res.setHeader("Content-Disposition", "attachment; filename=futureme-export.json");
    res.json({ success: true, exportedAt: new Date().toISOString(), data });
  } catch (err) {
    console.error("Export data error:", err);
    res.status(500).json({ success: false, error: "Could not export your data." });
  }
});

// POST /api/settings/reset-memory - clears generated letters, chat history, and timelines
router.post("/reset-memory", async (req, res) => {
  try {
    await Settings.resetAIMemory(req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Reset AI memory error:", err);
    res.status(500).json({ success: false, error: "Could not reset your AI memory." });
  }
});

// DELETE /api/settings/account - permanently deletes the account and all data, logs out
router.delete("/account", async (req, res) => {
  try {
    await Settings.deleteAccount(req.user.id);
    res.clearCookie(COOKIE_NAME);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete account error:", err);
    res.status(500).json({ success: false, error: "Could not delete your account." });
  }
});

module.exports = router;
