-- Child profiles: a family account holds up to 4 children, and all progress
-- belongs to a child instead of the account. The app is still in development,
-- so the old account-level progress tables are dropped, not migrated.

DROP TABLE IF EXISTS unlocked_rewards;
DROP TABLE IF EXISTS user_game_state;
DROP TABLE IF EXISTS user_progress;
DROP TABLE IF EXISTS exercise_attempts;

CREATE TABLE IF NOT EXISTS children (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  hero TEXT NOT NULL,
  skin TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_children_user ON children(user_id);

CREATE TABLE IF NOT EXISTS exercise_attempts (
  attempt_id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id),
  seed INTEGER NOT NULL,
  difficulty INTEGER NOT NULL,
  submitted_answer TEXT NOT NULL,
  server_verified_correct INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'trainer',
  lesson_id TEXT,
  check_index INTEGER,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_child_topic ON exercise_attempts(child_id, topic_id);
CREATE INDEX IF NOT EXISTS idx_attempts_child_lesson ON exercise_attempts(child_id, lesson_id);

CREATE TABLE IF NOT EXISTS child_progress (
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id),
  solved_count INTEGER NOT NULL DEFAULT 0,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  guardian_defeated INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (child_id, topic_id)
);

CREATE TABLE IF NOT EXISTS child_game_state (
  child_id TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  energy INTEGER NOT NULL DEFAULT 20,
  stars INTEGER NOT NULL DEFAULT 1,
  current_planet_id TEXT NOT NULL DEFAULT 'planet-suma',
  equipped_hat TEXT,
  equipped_suit TEXT,
  equipped_accessory TEXT,
  state_json TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS child_rewards (
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('cosmetic', 'planet', 'vehicle')),
  reward_id TEXT NOT NULL,
  unlocked_at TEXT NOT NULL,
  PRIMARY KEY (child_id, reward_type, reward_id)
);
