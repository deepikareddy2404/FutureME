# FutureMe — Phases 7–23 (Remaining Spec)

> Builds on Phases 1–6 below. This pass covers everything still outstanding
> from the original 23-phase spec, built honestly: real working features
> where they add real value, explicitly flagged as deferred where building
> them for real wasn't feasible in this pass.

## What's fully built and verified in this pass

**Phase 7 — Habit Tracker.** Already complete as of Phase 3 (CRUD, streaks,
completion %). No changes needed.

**Phase 8 — Weekly Reflection.** `POST/GET /api/reflections` — one entry per
ISO week (upsert), 6 reflection questions, plus a best-effort AI summary
comparing this week to last week. New page: `/app/reflections`.

**Phase 9 — Mood Tracker.** `POST/GET /api/mood` — one mood per day (😀🙂😐😔😢😡),
optional note, 7-day trend average. New page: `/app/mood`.

**Phase 10 — Future Score.** `GET /api/future-score`, `POST /api/future-score/compute`.
**Important: the score and its 8 factors (discipline, consistency, learning,
health, confidence, productivity, mindset, career progress) are computed
deterministically from real habit/goal/mood data — not invented by AI.**
AI is only used afterward to phrase 2-3 recommendations targeting the
weakest factors. New page: `/app/future-score`.

**Phase 11 — Analytics Dashboard.** `GET /api/analytics` — habit completions
(30-day), mood trend, goal completion breakdown, letters/conversation counts.
New page: `/app/analytics`, charted with `recharts` (lazy-loaded so it doesn't
bloat every other page's bundle).

**Phase 12 — AI Journal.** `POST/GET /api/journal`, `POST /api/journal/summary`.
Each entry gets a best-effort sentiment tag; the weekly summary endpoint reads
the last 7 days and returns a summary + growth suggestions. New page: `/app/journal`.

**Phase 13 — Vision Board.** Full CRUD at `/api/vision` — category, title,
optional image URL, note. New page: `/app/vision`.

**Phase 14 — AI Career Coach.** `POST /api/career-coach` — one Gemini call
(using the Phase 4 memory context) returning career advice, skills,
certifications, project ideas, target internships/roles, likely interview
questions, and learning resources for a stated target role. New page:
`/app/career-coach`.

**Phase 15 — Achievements (gamification).** 7 badges (7/30-Day Streak, Goal
Completed, 100 Conversations, Habit Master, Future Builder, Learning
Champion) with real deterministic triggers, checked after every relevant
action (habit toggle, goal update, roadmap task toggle, letter generation,
chat). Verified: backfilling a 7-day streak correctly and immediately awards
`streak-7`, and re-checking doesn't double-award. New page: `/app/achievements`.

**Phase 16 — Notifications (in-app only).** Missed-habit and upcoming-goal-
deadline reminders are generated lazily whenever `/api/notifications` is
called (there's no background scheduler in this environment), with
duplicate-suppression within a 20h window — verified via direct testing.
New page: `/app/notifications`, plus a 🔔 link in the navbar.

**Phase 18 — Settings.** Profile name update, preferences (theme/language/
notifications toggle, stored as JSON on the user), full JSON data export
(downloads everything stored about the user across all 13 tables), AI memory
reset (clears letters/chat/timelines, keeps goals/habits), and account
deletion (cascades through every table, clears the session cookie) — all
verified end-to-end including a real account deletion test. New page:
`/app/settings`, plus a ⚙️ link in the navbar.

**Phase 20 — Security, additional hardening.** Added `helmet` for security
headers on top of the existing JWT/bcrypt/rate-limiting/input-validation from
Phase 1. Confirmed the server still starts and all routes work with it enabled.

**Phase 21 — Performance.** Every route is now lazy-loaded (`React.lazy` +
`Suspense`). This cut the main JS bundle from 687KB to 241KB and isolated the
`recharts` dependency into its own chunk that only loads when Analytics is
visited — confirmed via the production build output.

## New backend pieces (file map)

| Phase | Model | Route(s) |
|---|---|---|
| 8 | `models/Reflection.js` | `routes/reflections.js` |
| 9 | `models/Mood.js` | `routes/mood.js` |
| 10 | `models/FutureScore.js` | `routes/futureScore.js` |
| 11 | — | `routes/analytics.js` |
| 12 | `models/Journal.js` | `routes/journal.js` |
| 13 | `models/VisionItem.js` | `routes/vision.js` |
| 14 | — | `routes/careerCoach.js` |
| 15 | `models/Achievement.js` | `routes/achievements.js`, `services/achievements.js` |
| 16 | `models/Notification.js` | `routes/notifications.js` |
| 18 | `models/Settings.js` | `routes/settings.js` |

New migration: `db/migrations/005_remaining_phases.sql` (mood, reflections,
future scores, journal + summaries, vision items, achievements, notifications,
and a `preferences` JSONB column on `users`).

## Deliberately NOT built for real in this pass — and why

Building all 23 phases to the same verified depth as Phases 1–6 in one pass
isn't realistic — some of what's left either needs infrastructure this
environment doesn't have, or is genuinely weeks of UI/design work rather than
data-and-API work. Specifically:

- **PDF/DOCX export of letters/roadmaps/reports (part of Phase 17).** JSON
  export (Phase 18's "Export Data") is fully built and verified; generating
  styled PDF/DOCX documents per-letter is a real feature that deserves its
  own pass with the docx/pdf skills rather than a rushed bolt-on here.
- **Real notification delivery (email/push, part of Phase 16).** In-app
  notification generation is fully built and verified; actual email/push
  delivery needs a mail provider and/or push service credentials this
  environment doesn't have.
- **Phase 19 (dedicated UI overhaul: calendar heatmap, AI typing animation,
  light mode, etc.).** The existing glass theme is consistently reused for
  every new page, but no new bespoke visual components were built — that's
  real design work, not something to fake.
- **Phase 22 (deep refactor) and Phase 23 (full test suite).** The codebase
  is already organized into models/routes/services with no duplication, but
  there's no automated test runner (Jest/supertest) wired up — every
  verification in this build was a manual, real, logged smoke test against
  live Postgres + HTTP rather than a checked-in suite. Adding real automated
  tests is a legitimate next task if you want CI confidence going forward.

## Verified working (this pass)

Every new GET endpoint confirmed returning 200 after login. Specifically
tested and confirmed via real Postgres + real HTTP:
- Mood logging/upsert + 7-day trend average
- Weekly reflection upsert + graceful AI-failure fallback (saves fine, `ai_summary: null`)
- Future Score computed from real data (not faked) — confirmed factor math
- Journal entry save + graceful sentiment-failure fallback
- Vision board CRUD
- Achievement triggers — backfilled a real 7-day streak and confirmed
  `streak-7` was awarded immediately, and confirmed re-checking doesn't
  double-award
- Notification auto-generation + 20h dedup + mark-read/mark-all-read
- Settings: preference updates, full data export (all 13 tables present),
  AI memory reset, and a real account deletion (cascade + cookie clear)
  confirmed on a throwaway account
- Auth protection (401) confirmed across every new route
- Production build succeeds with route-based code-splitting confirmed via
  the build output (per-route chunks, recharts isolated to Analytics)

## Run it

One more migration on top of everything before:

```bash
cd futureme/backend
npm install
npm run migrate     # now also runs 005_remaining_phases.sql
npm run dev
```

Frontend setup unchanged: `npm install && npm run dev`.

---

# FutureMe — Phase 6 (Goal Roadmap)

> Builds on Phases 1–5 below.

## What's new

Goals now generate a real, AI-built roadmap instead of just manual progress
tracking. From any goal's page (`/app/goals/:id/roadmap`), you can generate:

- An **expected timeline** (e.g. "12-18 months of consistent part-time effort")
- **Required skills** and **resources** specific to that goal
- **4-6 milestones** in chronological order
- **Monthly goals**, **weekly tasks**, and **daily tasks** — each individually checkable

Checking off any task automatically recomputes the parent goal's progress %
(completed tasks ÷ total tasks across the whole roadmap) and saves it — so
the Dashboard's "Current Goal" progress bar and the Goals page stay in sync
with real roadmap completion. Regenerating a roadmap replaces it cleanly
(old tasks/milestones are deleted first, in the same transaction).

Like Phases 4 and 5, roadmap generation uses the memory context (your active
goals, habit streaks, etc.) so it's tailored to where you actually are, not
a generic beginner plan.

## New backend pieces

| What | Where |
|---|---|
| `goal_roadmaps`, `roadmap_milestones`, `roadmap_tasks` tables | `db/migrations/004_goal_roadmap.sql` |
| `Roadmap` model — `createOrReplace`, `findByGoal`, `toggleTask` (recomputes goal progress %) | `models/Roadmap.js` |
| `GET /api/goals/:id/roadmap` | fetch a goal + its roadmap (milestones + tasks) |
| `POST /api/goals/:id/roadmap/generate` | one Gemini call → full roadmap, persisted |
| `POST /api/roadmap-tasks/:taskId/toggle` | toggle a task, recompute goal progress |

## New frontend pieces

- `pages/GoalRoadmap.jsx` at `/app/goals/:id/roadmap` — overview cards
  (timeline, progress), required skills/resources, milestones, and three
  task sections (Monthly/Weekly/Daily) with one-tap toggles.
- "View Roadmap →" link added to each goal on the Goals page.

## Verified working (smoke-tested against real Postgres + real HTTP)

- `Roadmap.createOrReplace` saves a roadmap + milestones + tasks
  transactionally; confirmed correct grouping/order by period.
- Toggling a task correctly recomputed goal progress (1/6 tasks → 17%,
  matching `Math.round(1/6*100)`).
- Regenerating a roadmap for the same goal wipes old tasks and creates fresh
  ones, all uncompleted — confirmed via direct model test.
- Full HTTP round-trip confirmed: `GET roadmap` returns exact field shapes
  the frontend expects (`expected_timeline`, `required_skills`, `milestones`,
  `tasks` grouped by `period`).
- 401 without a session, 404 for a goal that doesn't belong to the user,
  and a graceful (non-crashing) failure message when the Gemini call itself
  fails — all confirmed.

## Run it

One more migration on top of previous phases:

```bash
cd futureme/backend
npm install
npm run migrate     # now also runs 004_goal_roadmap.sql
npm run dev
```

Frontend setup is unchanged. Visit any goal's roadmap from `/app/goals`.

## Deliberately not done in this pass

- No "mark milestone complete" separate from tasks — milestones are
  descriptive checkpoints, not yet checkable themselves.
- No automatic re-prioritization of tasks based on habit/mood data; the
  roadmap is generated once and only changes when you explicitly regenerate it.

## Next phase suggestion

**Phase 9 (Mood Tracker)** is still the smallest remaining piece and would
further enrich the memory context that now powers letters, timelines, and
roadmaps alike. **Phase 8 (Weekly Reflection)** is a good pairing with it —
both are small, and both feed the same memory pipeline. Let me know which
you'd like next, or if you'd rather jump to something else entirely (Mood
Tracker, Weekly Reflection, Future Score, Analytics Dashboard, etc.).

---

# FutureMe — Phase 5 (Future Timeline)

> Builds on Phases 1–4 below.

## What's new

Instead of generating a single FutureMe letter, you can now generate a full
**timeline of 7 milestones** in one go: 30 Days, 3 Months, 6 Months, 1 Year,
3 Years, 5 Years, 10 Years. Each milestone includes identity, achievements,
skills, challenges, habits, financial growth, career growth, health,
relationships, and motivation — and later milestones are explicitly prompted
to build on earlier ones rather than repeat them.

This uses the same Phase 4 memory context (active goals, habit streaks, etc.)
so the timeline reflects real progress, not just the form inputs.

New page: `/app/timeline` — an interactive horizontal stepper. Click any
milestone dot to expand its full detail card below.

## New backend pieces

| What | Where |
|---|---|
| `future_timelines` + `timeline_milestones` tables | `db/migrations/003_future_timeline.sql` |
| `FutureTimeline` model (create/latestByUser/findById/listByUser) | `models/FutureTimeline.js` — saves the timeline + all 7 milestones in a single DB transaction |
| `POST /api/timeline/generate` | `routes/timeline.js` — one Gemini call returns all 7 milestones as JSON, validated, then persisted |
| `GET /api/timeline` | most recent timeline for the user |
| `GET /api/timeline/:id` | a specific saved timeline |

## Verified working

- `FutureTimeline.create` confirmed to save a timeline + 7 milestones
  transactionally, with `latestByUser` returning them back in the correct
  chronological order (30 Days → 10 Years), not insertion order.
- `/api/timeline` (GET) returns the correct shape and ordering over real HTTP.
- `/api/timeline/generate` reaches Gemini with the full prompt (including
  memory context) and fails gracefully on a bad/placeholder API key rather
  than crashing — confirmed via the live server logs.
- Auth protection confirmed: unauthenticated requests get 401.
- Frontend builds clean with the new Timeline page wired into routing,
  navbar, and the dashboard's quick actions.

## Run it

One more migration on top of the previous phases:

```bash
cd futureme/backend
npm install
npm run migrate     # now also runs 003_future_timeline.sql
npm run dev
```

Frontend is unchanged in setup — `npm install && npm run dev`. Visit
`/app/timeline` once logged in.

## Deliberately not done in this pass

- Phase 6 (Goal Roadmap generation with monthly/weekly/daily tasks) is still
  separate from this — goals today are progress-tracked manually, not
  auto-broken-down by AI yet.
- The timeline is generated as a snapshot; there's no "regenerate just one
  milestone" or versioning across multiple timelines per user yet (the model
  supports multiple timelines via `listByUser`, but the UI only shows the
  latest one for now).

## Next phase suggestion

**Phase 9 (Mood Tracker)** is still the smallest, highest-leverage piece left
(and would enrich the Phase 4 memory context further). **Phase 6 (Goal
Roadmap)** is the other natural next step since it would make the "Goals"
page genuinely AI-assisted instead of just manual progress tracking. Let me
know which you'd like.

---

# FutureMe — Phase 4 (AI Memory)

> Builds on Phase 1 (Auth), Phase 2 (Database), and Phase 3 (Dashboard) below.

## What's new

FutureMe now actually remembers you. Every call to `generate-futureme` and
`chat-futureme` pulls a fresh memory context from the database — your active
goals and their progress %, today's habit check-in (including which ones you
missed), your strongest current streak, any streaks you recently broke, and
the goal/warning from your most recent letter — and injects it into the
Gemini prompt.

Concretely, instead of only reacting to "What should I focus on this week?",
FutureMe's prompt now also contains things like:

```
Active goals: "Ship Phase 3" (35% progress)
Habit check-in: 0/1 habits completed today — missed today: Deep work block.
Recently broken streaks: "Deep work block" (was 4 days).
Most recent FutureMe letter was about "Ship Phase 3", generated 6/25/2026.
```

So the future self can call out a missed habit or a stalled goal instead of
giving generic advice.

## New file

`backend/services/memory.js` — exports `buildMemoryContext(userId)`, which
queries goals, habits (with streaks), and the latest letter, and returns a
plain-text summary. Both `/api/generate-futureme` and `/api/chat-futureme`
call this and inject the result into their prompts. It's wrapped in try/catch
so a memory-lookup failure degrades gracefully instead of breaking the
AI response.

## Verified working

- Confirmed `buildMemoryContext` returns the correct active goal/progress,
  correct "missed today" habit list, and correct broken-streak detection
  against real data in Postgres.
- Confirmed `chat-futureme` builds the memory context and reaches the Gemini
  API with it (failure path tested is intentionally just the placeholder
  API key — the request construction itself works end to end).

## Deliberately not done in this pass

Mood Tracker (Phase 9) and Weekly Reflection (Phase 8) aren't built yet, so
mood/reflection history isn't part of the memory context yet — once those
exist, they're natural additions to `buildMemoryContext`.

## Next phase suggestion

**Phase 5 (Future Timeline)** or **Phase 9 (Mood Tracker)** are the next
logical pieces — Mood Tracker is small and would immediately enrich the
memory context above; Future Timeline is a bigger, more visual feature
(multiple milestone letters instead of one). Let me know which you'd
rather have next.

---

# FutureMe — Phase 2 (continued) + Phase 3 (Dashboard) Upgrade

> Builds on the Phase 1 (Auth) + Phase 2 (initial DB) pass. See that section below for the
> auth setup; this section covers what's new in this pass.

## What's new

**Phase 2 — Database, continued.** New tables (all scoped to `user_id`, cascade-deleted with the user):
- `future_letters` — every generated FutureMe transmission, saved automatically when you generate one
- `chat_messages` — chat turns, linked to the letter they belong to
- `goals` — title, description, target date, progress %, status (active/completed/archived)
- `habits` + `habit_logs` — one row per day a habit is completed; streaks and completion % are computed from this

**Phase 3 — Dashboard.** `/app` is now a real dashboard pulling live data:
- Current streak, habits completed today, weekly completion %, conversation count
- Current active goal with a progress bar
- Today's habits with one-tap complete/undo
- Recent Future Letters
- Quick actions to create a new letter, or manage goals/habits

New pages: `/app` (Dashboard), `/app/create` (the original Create + Chat experience,
now saves its output), `/app/goals`, `/app/habits`.

## New backend routes

| Route | Methods | Notes |
|---|---|---|
| `/api/goals` | GET, POST | List / create goals |
| `/api/goals/:id` | PATCH, DELETE | Update progress/status/etc, or delete |
| `/api/habits` | GET, POST | List (with computed streaks) / create |
| `/api/habits/:id` | PATCH, DELETE | Update or delete |
| `/api/habits/:id/toggle` | POST | Toggle today's completion on/off |
| `/api/letters` | GET | List your saved Future Letters |
| `/api/letters/:id` | GET | One letter + its chat history |
| `/api/dashboard` | GET | Single aggregated payload for the dashboard screen |

`generate-futureme` now also saves the result to `future_letters` and returns a
`letterId`; `chat-futureme` accepts that `letterId` and saves each turn to `chat_messages`.
Both are best-effort (a save failure won't break the user-facing response).

## Run it

Same setup as before, plus one more migration:

```bash
cd futureme/backend
npm install
npm run migrate     # now runs 001_init.sql AND 002_core_tables.sql
npm run dev
```

```bash
cd futureme/frontend
npm install
npm run dev
```

## Verified working (smoke-tested against real local Postgres)

- Create/list/update(progress)/delete goals
- Create/list/toggle(today)/delete habits — streak and 30-day completion % computed correctly
  (confirmed: toggling a fresh habit gives `currentStreak: 1`, `longestStreak: 1`)
- `/api/dashboard` correctly reflects goal progress, habit completion, and streaks
- All new routes return 401 without a session

## Deliberately not done in this pass

- AI Memory (Phase 4), Future Timeline (Phase 5), full Goal Roadmap generation (Phase 6
  beyond manual progress tracking), Weekly Reflection (Phase 8), Mood Tracker (Phase 9),
  Future Score (Phase 10), Analytics charts (Phase 11), AI Journal (Phase 12), Vision
  Board (Phase 13), Career Coach (Phase 14), Achievements/gamification (Phase 15),
  Notifications (Phase 16), Exports (Phase 17).

## Next phase suggestion

With goals/habits/letters in place, **AI Memory (Phase 4)** is the highest-leverage next
step: feed the user's active goal, recent habit streaks, and last few letters into the
`chat-futureme` prompt so FutureMe actually references your real progress instead of just
the static profile you typed in once. After that, Mood Tracker + Weekly Reflection are
natural complements since they feed the same memory context.

---

# FutureMe — Phase 1 (Auth) + Phase 2 (Database) Upgrade

> This section documents what changed in this pass. The original product README follows below, unchanged.

## What's new

- **Phase 1 — Authentication**: Register, Login, Logout, JWT (httpOnly cookie),
  bcrypt password hashing, protected backend routes, session restore on reload.
- **Phase 2 — Database (foundation)**: Postgres `users` table + a tiny migration runner.
  (Conversations/goals/habits tables come in the next pass.)
- **Frontend migrated to React** (Vite), same dark glassmorphism theme/visual identity,
  with client-side routing: `/` (landing), `/login`, `/register`, `/app` (protected).

Nothing about the original AI features changed — `generate-futureme` and
`chat-futureme` work exactly as before, they just now require a logged-in user.

## Deliberately not done in this pass

- Email verification, "Forgot password" / reset flow, Google OAuth — left out for now;
  the scaffolding (auth routes, JWT, user table) is built so these slot in cleanly later.
- Dashboard, AI memory, habits, mood tracker, analytics, gamification, etc. (the rest of
  the 23-phase spec) — not started. That spec describes a multi-month SaaS build; we're
  doing it in real phases instead of faking it in one pass.

## New folder structure

```
futureme/
  backend/
    db/
      pool.js               # Postgres connection pool
      migrate.js             # tiny migration runner -> npm run migrate
      migrations/001_init.sql
    middleware/auth.js       # requireAuth — verifies JWT from cookie or Bearer header
    models/User.js           # findByEmail / findById / create
    routes/auth.js           # POST /register, /login, /logout, GET /me
    utils/jwt.js             # sign/verify helpers
    server.js                # existing Gemini endpoints, now behind requireAuth
    .env.example
  frontend/                  # Vite + React (replaces the old static HTML/CSS/JS)
    src/
      api/client.js          # fetch wrapper, credentials: "include"
      context/AuthContext.jsx
      components/Navbar.jsx, ProtectedRoute.jsx
      pages/Landing.jsx, Login.jsx, Register.jsx, AppPage.jsx
    .env.example
```

## Running it locally

### 1. Database
```bash
createdb futureme   # or: psql -c "CREATE DATABASE futureme;"
```

### 2. Backend
```bash
cd futureme/backend
cp .env.example .env
# edit .env: set GEMINI_API_KEY, DATABASE_URL, and a real JWT_SECRET
npm install
npm run migrate     # creates the users table
npm run dev          # http://localhost:5000
```

### 3. Frontend
```bash
cd futureme/frontend
cp .env.example .env   # points VITE_API_BASE at http://localhost:5000
npm install
npm run dev              # http://localhost:5173
```

Open http://localhost:5173, register an account, and you'll land on `/app` with the
same Create/Chat experience as before — now tied to your account.

## Environment variables

**Backend** (`futureme/backend/.env`)
| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (unchanged from before) |
| `PORT` | Backend port, default 5000 |
| `DATABASE_URL` | Postgres connection string |
| `JWT_SECRET` | Long random string used to sign sessions — **change this in production** |
| `JWT_EXPIRES_IN` | Session length, default `7d` |
| `CLIENT_ORIGIN` | Frontend origin, for credentialed CORS |
| `NODE_ENV` | `development` / `production` (controls secure cookie flag) |

**Frontend** (`futureme/frontend/.env`)
| Variable | Purpose |
|---|---|
| `VITE_API_BASE` | URL of the backend API |

## Verified working (smoke-tested against a real local Postgres)

- Register → sets cookie → `/api/auth/me` returns the user
- Logout → clears cookie → `/api/auth/me` returns 401
- Login with correct password → succeeds; wrong password → 401
- Duplicate email on register → 409
- Weak password (<8 chars) → 400
- `generate-futureme` / `chat-futureme` without a session → 401 (correctly protected)

## Next phase suggestion

Once you've confirmed login/register/logout feel right, the natural next step is
**Phase 2 continued** (conversations, goals, habits tables) + **Phase 3** (the dashboard
shell), since the dashboard needs real data to display. Happy to keep going whenever
you're ready — just say the word.

---

# FutureMe — AI Personal Reflection Mirror

FutureMe is a premium, AI-powered personal reflection application built under the **Deepika’s Projects** brand. Users input details about their current life, ultimate ambitions, fears, and struggles. The application interfaces with the Gemini API to compile an emotional, personal, and highly actionable message from the user's "future self" who already achieved their goals. Users can then chat in a live interactive window with their future self to obtain ongoing advice.

---

## Folder Structure

```
futureme/
  frontend/
    index.html     # Premium Apple-style UI layout
    style.css      # Custom stylesheet with glassmorphism and animations
    script.js      # Frontend state engine, forms, and chat handlers
  backend/
    server.js      # Express server & API endpoints
    package.json   # Node package manager configuration
    .env.example   # Environment template
    .env           # Active environment configurations (ignored in git)
  README.md        # Documentation
```

---

## Getting Started

### 1. Configure the API Key

1. Navigate to the `backend` folder.
2. The `.env` file has already been set up with the active Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=5000
   ```

### 2. Install Dependencies

In your terminal, navigate to the backend folder and run the installation script:

```bash
cd backend
npm install
```

### 3. Start the Backend Server

You can run the server in development mode (which utilizes `nodemon` for auto-reloading upon file modifications) or production mode:

*   **Development Mode:**
    ```bash
    npm run dev
    ```
*   **Production Mode:**
    ```bash
    npm start
    ```

The backend server runs on `http://localhost:5000`.

### 4. Open the Frontend

There are two ways to access the application:

1.  **Via Server (Recommended):** Navigate to `http://localhost:5000` in your web browser. The Express server serves the static frontend assets automatically.
2.  **Via File System:** Double-click the `futureme/frontend/index.html` file in your file explorer to open it directly in a browser. The frontend detects this and routes API calls to the local server running on port 5000 automatically.

---

## API Routes Explanation

### 1. `POST /api/generate-futureme`
Compiles parameters of the user's current situation and generates the initial response letter from the future self.

*   **Request Body:**
    ```json
    {
      "name": "Deepika",
      "age": 20,
      "goal": "Settle in a better position",
      "struggle": "Lack of clarity",
      "oneYearVision": "Ready to make a startUp",
      "tone": "Brutally Honest"
    }
    ```
*   **Response Body (JSON):**
    ```json
    {
      "success": true,
      "data": {
        "message": "...",
        "futureIdentity": "...",
        "nextMoves": ["Action 1", "Action 2", "Action 3"],
        "habit": "...",
        "warning": "...",
        "mantra": "..."
      }
    }
    ```

### 2. `POST /api/chat-futureme`
Facilitates ongoing interactive chat sessions between the user and their future self, utilizing history and profile parameters.

*   **Request Body:**
    ```json
    {
      "userProfile": {
        "name": "Deepika",
        "age": 20,
        "goal": "Settle in a better position",
        "struggle": "Lack of clarity",
        "oneYearVision": "Ready to make a startUp",
        "tone": "Brutally Honest"
      },
      "chatHistory": [
        { "role": "futureme", "message": "..." },
        { "role": "user", "message": "Will I actually make it?" }
      ],
      "question": "What should I focus on this week?"
    }
    ```
*   **Response Body (JSON):**
    ```json
    {
      "success": true,
      "reply": "..."
    }
    ```
