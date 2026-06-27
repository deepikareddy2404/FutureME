const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { buildMemoryContext } = require("../services/memory");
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

// POST /api/career-coach  Body: { targetRole }
router.post("/", async (req, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({ success: false, error: "Please describe the role or career direction." });
    }
    if (!genAI) return res.status(500).json({ success: false, error: "AI service is not configured." });

    const memoryContext = await buildMemoryContext(req.user.id).catch(() => "No prior history available.");

    const prompt = `You are an AI career coach. The user wants advice for this target role/direction: "${targetRole}".

What you know about their real tracked progress so far:
${memoryContext}

Return only valid JSON in this exact format:
{
  "careerAdvice": "3-4 sentences of direct, specific career advice for this exact role.",
  "skillRecommendations": ["Skill 1", "Skill 2", "Skill 3", "Skill 4"],
  "certifications": ["Certification or credential 1", "Certification or credential 2"],
  "projects": ["Project idea 1 to build a portfolio", "Project idea 2"],
  "internships": ["Type of internship/entry role to target 1", "Type 2"],
  "interviewQuestions": ["Likely interview question 1", "Likely interview question 2", "Likely interview question 3"],
  "learningResources": ["Resource or resource type 1", "Resource or resource type 2"]
}

Be specific to "${targetRole}" — avoid generic career advice that could apply to any job.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const text = (await result.response).text();

    let parsed;
    try {
      parsed = parseGeminiJSON(text);
    } catch (e) {
      console.error("Failed to parse career coach JSON:", text, e);
      return res.status(500).json({ success: false, error: "FutureMe returned an unreadable response. Please try again." });
    }

    res.json({ success: true, advice: parsed });
  } catch (error) {
    console.error("Career coach error:", error);
    res.status(500).json({ success: false, error: "FutureMe could not generate career advice right now." });
  }
});

module.exports = router;
