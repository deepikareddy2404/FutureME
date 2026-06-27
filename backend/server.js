const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const authRoutes = require("./routes/auth");
const goalsRoutes = require("./routes/goals");
const habitsRoutes = require("./routes/habits");
const lettersRoutes = require("./routes/letters");
const dashboardRoutes = require("./routes/dashboard");
const timelineRoutes = require("./routes/timeline");
const roadmapRoutes = require("./routes/roadmap");
const moodRoutes = require("./routes/mood");
const reflectionsRoutes = require("./routes/reflections");
const futureScoreRoutes = require("./routes/futureScore");
const journalRoutes = require("./routes/journal");
const visionRoutes = require("./routes/vision");
const achievementsRoutes = require("./routes/achievements");
const notificationsRoutes = require("./routes/notifications");
const careerCoachRoutes = require("./routes/careerCoach");
const settingsRoutes = require("./routes/settings");
const analyticsRoutes = require("./routes/analytics");
const helmet = require("helmet");
const { requireAuth } = require("./middleware/auth");
const FutureLetter = require("./models/FutureLetter");
const ChatMessage = require("./models/ChatMessage");
const { buildMemoryContext } = require("./services/memory");
const { checkAndAwardAll } = require("./services/achievements");

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers (Phase 20). CSP is disabled here since the frontend is served
// from a separate origin in dev (Vite) — re-enable/configure a strict CSP once
// frontend+backend are served from the same origin in production.
app.use(helmet({ contentSecurityPolicy: false }));

// Middleware
// Credentialed CORS is required so the React dev server (different origin)
// can send/receive the httpOnly auth cookie.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Authentication routes (register, login, logout, me)
app.use("/api/auth", authRoutes);

// Phase 2/3 feature routes
app.use("/api/goals", goalsRoutes);
app.use("/api/habits", habitsRoutes);
app.use("/api/letters", lettersRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/timeline", timelineRoutes);
app.use("/api", roadmapRoutes);
app.use("/api/mood", moodRoutes);
app.use("/api/reflections", reflectionsRoutes);
app.use("/api/future-score", futureScoreRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/vision", visionRoutes);
app.use("/api/achievements", achievementsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/career-coach", careerCoachRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/analytics", analyticsRoutes);

// Serve static frontend build (production React build output)
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// Initialize Gemini API
const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error("CRITICAL: GEMINI_API_KEY is not defined in the environment.");
  process.exit(1);
}
const genAI = new GoogleGenerativeAI(geminiApiKey);

// Helper function to clean and parse Gemini JSON responses safely
function parseGeminiJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

// Helper to define tone instructions
function getToneInstruction(tone) {
  switch (tone) {
    case "Motivational":
      return "Write in a warm, inspiring, and highly supportive tone. Focus on encouragement, growth, and lifting the user's spirits.";
    case "Brutally Honest":
      return "Write in a direct, sharp, and no-excuses tone. Cut through the excuses, highlight potential self-sabotage, and force the user to face reality.";
    case "Calm Mentor":
      return "Write in a peaceful, wise, and grounded tone. Emphasize patience, mindfulness, long-term perspective, and inner stillness.";
    case "CEO Mode":
      return "Write in a strategic, highly focused, and execution-heavy tone. Emphasize metrics, systems, efficiency, leverage, and tactical execution.";
    default:
      return "Write with emotional intelligence and deep understanding.";
  }
}

/**
 * Endpoint: POST /api/generate-futureme
 * Body: { name, age, goal, struggle, oneYearVision, tone }
 */
app.post("/api/generate-futureme", requireAuth, async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "All fields are required to compile your future identity."
      });
    }

    const toneInstruction = getToneInstruction(tone);
    const memoryContext = await buildMemoryContext(req.user.id).catch((err) => {
      console.error("Could not build memory context:", err);
      return "No prior history available right now.";
    });

    const prompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}
Tone Instruction: ${toneInstruction}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

What you (the future self) already know about this person's real tracked progress — use this to make the message feel earned and specific, not generic:
${memoryContext}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily.",
  "dailyPlan": [
    {
      "time": "e.g., Morning Focus (First 2 hours)",
      "action": "A clear, actionable step aligned with goals",
      "nudge": "A short, motivating reminder tailored to tone"
    },
    {
      "time": "e.g., Mid-day Momentum (Focus Block)",
      "action": "Next action details",
      "nudge": "Motivational nudge"
    },
    {
      "time": "e.g., Evening Alignment (Wind down)",
      "action": "Next action details",
      "nudge": "Motivational nudge"
    }
  ]
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const response = await result.response;
    const responseText = response.text();
    
    let parsedData;
    try {
      parsedData = parseGeminiJSON(responseText);
    } catch (e) {
      console.error("Failed to parse Gemini JSON. Response was:", responseText, e);
      return res.status(500).json({
        success: false,
        error: "FutureMe returned an unreadable response format. Please try again."
      });
    }

    let letterId = null;
    try {
      const saved = await FutureLetter.create(req.user.id, {
        name, age, goal, struggle, oneYearVision, tone, data: parsedData,
      });
      letterId = saved.id;
    } catch (saveErr) {
      // Saving is best-effort: the user still gets their result even if persistence fails.
      console.error("Could not save future letter:", saveErr);
    }
    checkAndAwardAll(req.user.id).catch((e) => console.error("Achievement check failed (non-fatal):", e));

    res.json({
      success: true,
      data: parsedData,
      letterId,
    });
  } catch (error) {
    console.error("Error generating FutureMe:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

/**
 * Endpoint: POST /api/chat-futureme
 * Body: { userProfile: { name, age, goal, struggle, oneYearVision, tone }, chatHistory: [{ role, message }], question }
 */
app.post("/api/chat-futureme", requireAuth, async (req, res) => {
  try {
    const { userProfile, chatHistory, question, letterId } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: "User profile context and current question are required."
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;
    const chatToneInstruction = getToneInstruction(tone);
    const memoryContext = await buildMemoryContext(req.user.id).catch((err) => {
      console.error("Could not build memory context:", err);
      return "No prior history available right now.";
    });

    // Format chat history
    let historyText = "";
    if (chatHistory && chatHistory.length > 0) {
      historyText = chatHistory.map(msg => {
        const speaker = msg.role === 'user' ? 'User' : 'FutureMe';
        return `${speaker}: ${msg.message}`;
      }).join("\n");
    } else {
      historyText = "No previous messages. This is the start of the chat.";
    }

    const prompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${name}
Age: ${age}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}
Tone: ${tone}
Tone Instruction: ${chatToneInstruction}

What you (the future self) already know about this person's real tracked progress since they started — weave this in naturally where it's relevant, especially missed habits, broken streaks, or stalled goals:
${memoryContext}

Recent chat history:
${historyText}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear action.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const replyText = response.text().trim();

    if (letterId) {
      ChatMessage.create(req.user.id, letterId, "user", question).catch((err) =>
        console.error("Could not save chat message (user):", err)
      );
      ChatMessage.create(req.user.id, letterId, "futureme", replyText).catch((err) =>
        console.error("Could not save chat message (futureme):", err)
      );
      checkAndAwardAll(req.user.id).catch((e) => console.error("Achievement check failed (non-fatal):", e));
    }

    res.json({
      success: true,
      reply: replyText
    });
  } catch (error) {
    console.error("Error in FutureMe Chat:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// Fallback serve frontend index.html for undefined GET routes (SPA routing)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FutureMe server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
