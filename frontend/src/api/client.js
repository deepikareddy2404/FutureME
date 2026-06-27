const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include", // sends/receives the httpOnly auth cookie
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }

  return data;
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  me: () => request("/api/auth/me"),
  generateFutureMe: (payload) => request("/api/generate-futureme", { method: "POST", body: payload }),
  chatFutureMe: (payload) => request("/api/chat-futureme", { method: "POST", body: payload }),

  dashboard: () => request("/api/dashboard"),

  listGoals: () => request("/api/goals"),
  createGoal: (payload) => request("/api/goals", { method: "POST", body: payload }),
  updateGoal: (id, payload) => request(`/api/goals/${id}`, { method: "PATCH", body: payload }),
  deleteGoal: (id) => request(`/api/goals/${id}`, { method: "DELETE" }),

  listHabits: () => request("/api/habits"),
  createHabit: (payload) => request("/api/habits", { method: "POST", body: payload }),
  deleteHabit: (id) => request(`/api/habits/${id}`, { method: "DELETE" }),
  toggleHabit: (id) => request(`/api/habits/${id}/toggle`, { method: "POST" }),

  listLetters: () => request("/api/letters"),
  getLetter: (id) => request(`/api/letters/${id}`),

  getTimeline: () => request("/api/timeline"),
  generateTimeline: (payload) => request("/api/timeline/generate", { method: "POST", body: payload }),

  getRoadmap: (goalId) => request(`/api/goals/${goalId}/roadmap`),
  generateRoadmap: (goalId) => request(`/api/goals/${goalId}/roadmap/generate`, { method: "POST" }),
  toggleRoadmapTask: (taskId) => request(`/api/roadmap-tasks/${taskId}/toggle`, { method: "POST" }),

  // Phase 9: Mood
  logMood: (payload) => request("/api/mood", { method: "POST", body: payload }),
  getMood: () => request("/api/mood"),

  // Phase 8: Weekly Reflection
  getReflections: () => request("/api/reflections"),
  saveReflection: (payload) => request("/api/reflections", { method: "POST", body: payload }),

  // Phase 10: Future Score
  getFutureScore: () => request("/api/future-score"),
  computeFutureScore: () => request("/api/future-score/compute", { method: "POST" }),

  // Phase 11: Analytics
  getAnalytics: () => request("/api/analytics"),

  // Phase 12: AI Journal
  getJournal: () => request("/api/journal"),
  addJournalEntry: (payload) => request("/api/journal", { method: "POST", body: payload }),
  generateJournalSummary: () => request("/api/journal/summary", { method: "POST" }),

  // Phase 13: Vision Board
  getVisionItems: () => request("/api/vision"),
  addVisionItem: (payload) => request("/api/vision", { method: "POST", body: payload }),
  deleteVisionItem: (id) => request(`/api/vision/${id}`, { method: "DELETE" }),

  // Phase 14: AI Career Coach
  getCareerAdvice: (payload) => request("/api/career-coach", { method: "POST", body: payload }),

  // Phase 15: Achievements
  getAchievements: () => request("/api/achievements"),
  checkAchievements: () => request("/api/achievements/check", { method: "POST" }),

  // Phase 16: Notifications
  getNotifications: () => request("/api/notifications"),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: "POST" }),
  markAllNotificationsRead: () => request("/api/notifications/read-all", { method: "POST" }),

  // Phase 18: Settings
  getSettings: () => request("/api/settings"),
  updateProfile: (payload) => request("/api/settings/profile", { method: "PATCH", body: payload }),
  updatePreferences: (payload) => request("/api/settings/preferences", { method: "PATCH", body: payload }),
  exportData: () => request("/api/settings/export"),
  resetAIMemory: () => request("/api/settings/reset-memory", { method: "POST" }),
  deleteAccount: () => request("/api/settings/account", { method: "DELETE" }),
};
