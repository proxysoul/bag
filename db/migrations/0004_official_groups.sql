CREATE TABLE official_groups (
  ssyk TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  employees INTEGER CHECK (employees > 0),
  years TEXT NOT NULL CHECK (json_valid(years)),
  detail TEXT NOT NULL CHECK (json_valid(detail))
);

CREATE TABLE official_jobs (
  job_key TEXT PRIMARY KEY,
  job_title TEXT NOT NULL,
  job_title_en TEXT NOT NULL,
  field TEXT NOT NULL,
  ssyk TEXT NOT NULL REFERENCES official_groups (ssyk)
);
