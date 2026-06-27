-- Phase 8/9/10/12/13/15/16/18: remaining core tables

-- Phase 9: Mood Tracker — one entry per user per day (upsert on conflict)
CREATE TABLE IF NOT EXISTS mood_logs (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mood          VARCHAR(10) NOT NULL CHECK (mood IN ('great', 'good', 'okay', 'low', 'sad', 'angry')),
    note          TEXT,
    logged_date   DATE NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, logged_date)
);
CREATE INDEX IF NOT EXISTS idx_mood_logs_user ON mood_logs(user_id, logged_date DESC);

-- Phase 8: Weekly Reflection — one entry per user per ISO week (week_start = Monday)
CREATE TABLE IF NOT EXISTS weekly_reflections (
    id                  SERIAL PRIMARY KEY,
    user_id             INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week_start          DATE NOT NULL,
    went_well           TEXT,
    not_well            TEXT,
    biggest_challenge   TEXT,
    biggest_achievement TEXT,
    mood                VARCHAR(10),
    learned             TEXT,
    ai_summary          TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, week_start)
);
CREATE INDEX IF NOT EXISTS idx_weekly_reflections_user ON weekly_reflections(user_id, week_start DESC);

-- Phase 10: Future Score — snapshot history, one row per computation
CREATE TABLE IF NOT EXISTS future_scores (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score           INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    factors         JSONB NOT NULL,
    recommendations TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_future_scores_user ON future_scores(user_id, created_at DESC);

-- Phase 12: AI Journal
CREATE TABLE IF NOT EXISTS journal_entries (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entry_date    DATE NOT NULL,
    content       TEXT NOT NULL,
    sentiment     VARCHAR(20),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_journal_entries_user ON journal_entries(user_id, entry_date DESC);

CREATE TABLE IF NOT EXISTS journal_summaries (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    period        VARCHAR(10) NOT NULL CHECK (period IN ('weekly', 'monthly')),
    period_start  DATE NOT NULL,
    summary       TEXT NOT NULL,
    growth_suggestions JSONB,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, period, period_start)
);

-- Phase 13: Vision Board
CREATE TABLE IF NOT EXISTS vision_items (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category    VARCHAR(40) NOT NULL,
    title       TEXT NOT NULL,
    image_url   TEXT,
    note        TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_vision_items_user ON vision_items(user_id, sort_order);

-- Phase 15: Achievements (gamification)
CREATE TABLE IF NOT EXISTS achievements (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code        VARCHAR(60) NOT NULL,
    title       TEXT NOT NULL,
    earned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, code)
);

-- Phase 16: Notifications (in-app only — no email/push delivery in this pass)
CREATE TABLE IF NOT EXISTS notifications (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(40) NOT NULL,
    message     TEXT NOT NULL,
    read        BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC);

-- Phase 18: Settings — free-form preferences (theme, language, notification toggles, privacy)
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences JSONB NOT NULL DEFAULT '{}'::jsonb;
