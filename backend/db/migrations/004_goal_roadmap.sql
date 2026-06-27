-- Phase 6: Goal Roadmap
-- One roadmap per goal (regenerating replaces it). Milestones group tasks;
-- tasks carry a period (monthly/weekly/daily) so the UI can group them.

CREATE TABLE IF NOT EXISTS goal_roadmaps (
    id                  SERIAL PRIMARY KEY,
    goal_id             INTEGER NOT NULL UNIQUE REFERENCES goals(id) ON DELETE CASCADE,
    user_id             INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expected_timeline   TEXT,
    required_skills     JSONB,
    resources           JSONB,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roadmap_milestones (
    id            SERIAL PRIMARY KEY,
    roadmap_id    INTEGER NOT NULL REFERENCES goal_roadmaps(id) ON DELETE CASCADE,
    title         TEXT NOT NULL,
    description   TEXT,
    sort_order    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_roadmap_milestones_roadmap ON roadmap_milestones(roadmap_id, sort_order);

CREATE TABLE IF NOT EXISTS roadmap_tasks (
    id            SERIAL PRIMARY KEY,
    roadmap_id    INTEGER NOT NULL REFERENCES goal_roadmaps(id) ON DELETE CASCADE,
    period        VARCHAR(20) NOT NULL CHECK (period IN ('monthly', 'weekly', 'daily')),
    title         TEXT NOT NULL,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    completed     BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at  TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_roadmap_tasks_roadmap ON roadmap_tasks(roadmap_id, period, sort_order);
