const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const FutureTimeline = require("../models/FutureTimeline");
const { buildMemoryContext } = require("../services/memory");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

function getToneInstruction(tone) {
  switch (tone) {
    case "Motivational":
      return "Write in a warm, inspiring, and highly supportive tone.";
    case "Brutally Honest":
      return "Write in a direct, sharp, no-excuses tone.";
    case "Calm Mentor":
      return "Write in a peaceful, wise, grounded tone.";
    case "CEO Mode":
      return "Write in a strategic, execution-heavy, metrics-driven tone.";
    default:
      return "Write with emotional intelligence and deep understanding.";
  }
}

function parseGeminiJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

/**
 * POST /api/timeline/generate
 * Body: { name, age, goal, struggle, oneYearVision, tone }
 * Generates 7 milestones (30 Days -> 10 Years) in a single Gemini call and persists them.
 */
router.post("/generate", async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "All fields are required to compile your future timeline.",
      });
    }

    if (!genAI) {
      return res.status(500).json({ success: false, error: "AI service is not configured." });
    }

    const toneInstruction = getToneInstruction(tone);
    const memoryContext = await buildMemoryContext(req.user.id).catch(() => "No prior history available.");
    const horizons = FutureTimeline.HORIZONS;

    const prompt = `You are FutureMe, generating a multi-stage future timeline for the user — not one single letter, but a sequence of ${horizons.length} milestones showing how they evolve over time toward their goal.

Tone selected by user: ${tone}
Tone Instruction: ${toneInstruction}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Real tracked progress so far (use this to make milestones feel earned, not generic):
${memoryContext}

Generate exactly ${horizons.length} milestones, one for each of these time horizons in this exact order: ${horizons.join(", ")}.
Each milestone must show clear, believable PROGRESSION — later milestones should build on earlier ones, not repeat them. Early milestones (30 Days, 3 Months) should be modest and realistic; later ones (5 Years, 10 Years) can be transformative.

Return only valid JSON in this exact format, with exactly ${horizons.length} objects in the array, in the same order as the horizons listed above:
{
  "milestones": [
    {
      "horizon": "30 Days",
      "identity": "Who they are at this stage, 1-2 sentences.",
      "achievements": ["Achievement 1", "Achievement 2"],
      "skills": ["Skill 1", "Skill 2"],
      "challenges": ["Challenge 1", "Challenge 2"],
      "habits": ["Habit 1", "Habit 2"],
      "financialGrowth": "Brief financial state/change at this stage.",
      "careerGrowth": "Brief career state/change at this stage.",
      "health": "Brief health/physical state at this stage.",
      "relationships": "Brief relationship state at this stage.",
      "motivation": "A short, tone-appropriate line of motivation for this exact stage."
    }
  ]
}

Be specific to the user's actual goal and struggle. Avoid generic filler. Each field should be concise (1-2 sentences or 2-3 list items max).`;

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
      console.error("Failed to parse timeline JSON:", responseText, e);
      return res.status(500).json({ success: false, error: "FutureMe returned an unreadable timeline. Please try again." });
    }

    const milestones = parsed.milestones || [];
    if (milestones.length === 0) {
      return res.status(500).json({ success: false, error: "FutureMe did not return any milestones. Please try again." });
    }

    const saved = await FutureTimeline.create(req.user.id, { goal, tone, milestones });
    res.json({ success: true, timeline: saved });
  } catch (error) {
    console.error("Error generating future timeline:", error);
    res.status(500).json({ success: false, error: "FutureMe could not compile your timeline right now. Try again." });
  }
});

// GET /api/timeline - the most recent timeline for this user
router.get("/", async (req, res) => {
  try {
    const timeline = await FutureTimeline.latestByUser(req.user.id);
    res.json({ success: true, timeline });
  } catch (err) {
    console.error("Get timeline error:", err);
    res.status(500).json({ success: false, error: "Could not load your timeline." });
  }
});

// GET /api/timeline/:id - a specific saved timeline
router.get("/:id", async (req, res) => {
  try {
    const timeline = await FutureTimeline.findById(req.params.id, req.user.id);
    if (!timeline) return res.status(404).json({ success: false, error: "Timeline not found." });
    res.json({ success: true, timeline });
  } catch (err) {
    console.error("Get timeline by id error:", err);
    res.status(500).json({ success: false, error: "Could not load this timeline." });
  }
});

module.exports = router;
