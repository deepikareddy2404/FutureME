const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Goal = require("../models/Goal");
const Roadmap = require("../models/Roadmap");
const { buildMemoryContext } = require("../services/memory");
const { checkAndAwardAll } = require("../services/achievements");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

function parseGeminiJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

// GET /api/goals/:id/roadmap
router.get("/goals/:id/roadmap", async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id, req.user.id);
    if (!goal) return res.status(404).json({ success: false, error: "Goal not found." });

    const roadmap = await Roadmap.findByGoal(req.params.id, req.user.id);
    res.json({ success: true, goal, roadmap });
  } catch (err) {
    console.error("Get roadmap error:", err);
    res.status(500).json({ success: false, error: "Could not load the roadmap." });
  }
});

// POST /api/goals/:id/roadmap/generate
router.post("/goals/:id/roadmap/generate", async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id, req.user.id);
    if (!goal) return res.status(404).json({ success: false, error: "Goal not found." });

    if (!genAI) {
      return res.status(500).json({ success: false, error: "AI service is not configured." });
    }

    const memoryContext = await buildMemoryContext(req.user.id).catch(() => "No prior history available.");

    const prompt = `You are an expert roadmap planner helping someone achieve this goal: "${goal.title}".
${goal.description ? `Additional context they gave: ${goal.description}` : ""}

What you already know about their real tracked progress (use it to make the roadmap realistic for where they actually are, not a generic beginner plan unless that's accurate):
${memoryContext}

Build a complete, specific, actionable roadmap for achieving this goal. Avoid generic filler — be concrete (name real skills, real resource types, real milestones for this specific goal).

Return only valid JSON in this exact format:
{
  "expectedTimeline": "A realistic overall timeframe, e.g. '12-18 months of consistent part-time effort.'",
  "requiredSkills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4"],
  "resources": ["Specific resource or resource type 1", "Specific resource or resource type 2", "Specific resource or resource type 3"],
  "milestones": [
    { "title": "Milestone name", "description": "1 sentence on what this milestone means." }
  ],
  "tasks": {
    "monthly": ["Monthly goal 1", "Monthly goal 2", "Monthly goal 3"],
    "weekly": ["Weekly task 1", "Weekly task 2", "Weekly task 3", "Weekly task 4"],
    "daily": ["Daily task 1", "Daily task 2", "Daily task 3"]
  }
}

Provide 4-6 milestones (chronological order), 3-5 monthly goals, 4-6 weekly tasks, and 3-5 daily tasks. Keep every string concise (under 20 words).`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const responseText = (await result.response).text();
    let parsed;
    try {
      parsed = parseGeminiJSON(responseText);
    } catch (e) {
      console.error("Failed to parse roadmap JSON:", responseText, e);
      return res.status(500).json({ success: false, error: "FutureMe returned an unreadable roadmap. Please try again." });
    }

    const saved = await Roadmap.createOrReplace(goal.id, req.user.id, parsed);
    res.json({ success: true, roadmap: saved });
  } catch (error) {
    console.error("Error generating roadmap:", error);
    res.status(500).json({ success: false, error: "FutureMe could not compile a roadmap right now. Try again." });
  }
});

// POST /api/roadmap-tasks/:taskId/toggle
router.post("/roadmap-tasks/:taskId/toggle", async (req, res) => {
  try {
    const result = await Roadmap.toggleTask(req.params.taskId, req.user.id);
    if (!result) return res.status(404).json({ success: false, error: "Task not found." });
    checkAndAwardAll(req.user.id).catch((e) => console.error("Achievement check failed (non-fatal):", e));
    res.json({ success: true, ...result });
  } catch (err) {
    console.error("Toggle roadmap task error:", err);
    res.status(500).json({ success: false, error: "Could not update this task." });
  }
});

module.exports = router;
