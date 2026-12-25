CREATE TABLE ratings (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL DEFAULT (date('now')),
  data_score INTEGER NOT NULL CHECK (data_score BETWEEN 1 AND 5),
  app_score INTEGER NOT NULL CHECK (app_score BETWEEN 1 AND 5)
);
