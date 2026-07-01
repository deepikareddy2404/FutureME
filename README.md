# FutureMe AI

A full-stack AI-powered personal growth SaaS application.

**Live Demo:** https://future-me-flax.vercel.app

---

## What it does

FutureMe lets users connect with their future self through AI. You describe your current goals, struggles, and vision — and the app generates a personalized message, roadmap, and ongoing coaching from the version of you who already made it.

## Features

- **Future Letters** — AI-generated letters from your future self, saved to your profile
- **Chat with FutureMe** — ongoing conversation with your future self using full context memory
- **Goal Roadmap** — AI breaks your goal into milestones, monthly goals, weekly tasks, and daily tasks with progress tracking
- **Future Timeline** — 7-stage milestone map (30 days → 10 years) showing your full evolution
- **Habit Tracker** — daily habit completion with streak tracking and completion percentages
- **Mood Tracker** — daily mood logging with 7-day trend analysis
- **Weekly Reflection** — structured weekly check-in with AI-generated comparison summary
- **Future Score** — computed score (0–100) across 8 real factors: discipline, consistency, learning, health, confidence, productivity, mindset, career progress
- **AI Journal** — private journal with sentiment analysis and weekly AI summaries
- **Vision Board** — visual board for goals, dreams, and inspirations
- **AI Career Coach** — role-specific career advice, skills, certifications, projects, and interview prep
- **Analytics Dashboard** — charts for mood trends, habit completions, and goal progress
- **Achievements** — 7 gamification badges with real trigger logic
- **Notifications** — contextual reminders for missed habits and upcoming goal deadlines
- **Settings** — profile management, preferences, full data export, AI memory reset, account deletion

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (with raw SQL, no ORM) |
| AI | Google Gemini API |
| Auth | JWT, bcrypt, httpOnly cookies |
| Security | Helmet, rate limiting, input validation |
| Deployment | Vercel (frontend), Render (backend + database) |

## Architecture
frontend/          React SPA — lazy-loaded routes, global auth context
backend/
routes/          One file per feature (auth, goals, habits, mood, etc.)
models/          Raw SQL queries per entity
services/        Cross-cutting logic (AI memory context, achievements)
db/
migrations/    5 SQL migration files, run in order via npm run migrate

## Running locally

**Prerequisites:** Node.js v18+, PostgreSQL

```bash
# 1. Clone the repo
git clone https://github.com/deepikareddy2404/FutureME.git
cd FutureME

# 2. Backend setup
cd backend
cp .env.example .env
# Fill in: GEMINI_API_KEY, DATABASE_URL, JWT_SECRET
npm install
npm run migrate
npm run dev

# 3. Frontend setup (new terminal)
cd frontend
cp .env.example .env
# Set VITE_API_BASE=http://localhost:5000
npm install
npm run dev
```

Open `http://localhost:5173`

## Environment Variables

**Backend**
| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing session tokens |
| `CLIENT_ORIGIN` | Frontend URL (for CORS) |
| `NODE_ENV` | `development` or `production` |

**Frontend**
| Variable | Purpose |
|---|---|
| `VITE_API_BASE` | Backend API URL |
