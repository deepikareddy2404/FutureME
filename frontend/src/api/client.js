const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

// Store token in localStorage instead of relying on cross-domain cookies
const TOKEN_KEY = "futureme_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers,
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

  logMood: (payload) => request("/api/mood", { method: "POST", body: payload }),
  getMood: () => request("/api/mood"),

  getReflections: () => request("/api/reflections"),
  saveReflection: (payload) => request("/api/reflections", { method: "POST", body: payload }),

  getFutureScore: () => request("/api/future-score"),
  computeFutureScore: () => request("/api/future-score/compute", { method: "POST" }),

  getAnalytics: () => request("/api/analytics"),

  getJournal: () => request("/api/journal"),
  addJournalEntry: (payload) => request("/api/journal", { method: "POST", body: payload }),
  generateJournalSummary: () => request("/api/journal/summary", { method: "POST" }),

  getVisionItems: () => request("/api/vision"),
  addVisionItem: (payload) => request("/api/vision", { method: "POST", body: payload }),
  deleteVisionItem: (id) => request(`/api/vision/${id}`, { method: "DELETE" }),

  getCareerAdvice: (payload) => request("/api/career-coach", { method: "POST", body: payload }),

  getAchievements: () => request("/api/achievements"),
  checkAchievements: () => request("/api/achievements/check", { method: "POST" }),

  getNotifications: () => request("/api/notifications"),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: "POST" }),
  markAllNotificationsRead: () => request("/api/notifications/read-all", { method: "POST" }),

  getSettings: () => request("/api/settings"),
  updateProfile: (payload) => request("/api/settings/profile", { method: "PATCH", body: payload }),
  updatePreferences: (payload) => request("/api/settings/preferences", { method: "PATCH", body: payload }),
  exportData: () => request("/api/settings/export"),
  resetAIMemory: () => request("/api/settings/reset-memory", { method: "POST" }),
  deleteAccount: () => request("/api/settings/account", { method: "DELETE" }),
};