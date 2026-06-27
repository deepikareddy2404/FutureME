-- Phase 5: Future Timeline
-- A "timeline" is one generated batch of milestones (30 Days -> 10 Years) for a goal.
-- Each milestone is a row so the frontend can render/expand them independently.

CREATE TABLE IF NOT EXISTS future_timelines (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    goal        TEXT NOT NULL,
    tone        VARCHAR(40),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_future_timelines_user ON future_timelines(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS timeline_milestones (
    id                SERIAL PRIMARY KEY,
    timeline_id       INTEGER NOT NULL REFERENCES future_timelines(id) ON DELETE CASCADE,
    horizon           VARCHAR(40) NOT NULL,   -- e.g. "30 Days", "1 Year", "10 Years"
    sort_order        INTEGER NOT NULL,       -- preserves chronological order regardless of horizon label
    identity          TEXT,
    achievements      JSONB,
    skills            JSONB,
    challenges        JSONB,
    habits            JSONB,
    financial_growth  TEXT,
    career_growth     TEXT,
    health            TEXT,
    relationships     TEXT,
    motivation        TEXT
);
CREATE INDEX IF NOT EXISTS idx_timeline_milestones_timeline ON timeline_milestones(timeline_id, sort_order);
