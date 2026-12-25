CREATE TABLE added (
  id INTEGER PRIMARY KEY,
  salary_id TEXT NOT NULL UNIQUE,
  job_key TEXT NOT NULL,
  region TEXT,
  years REAL,
  amount INTEGER NOT NULL,
  month TEXT NOT NULL
);

CREATE INDEX added_job ON added (job_key, id);

CREATE INDEX salaries_source ON salaries (source, posted_month, id);

INSERT INTO added (salary_id, job_key, region, years, amount, month)
SELECT id, job_key, region, years_experience, monthly_sek, posted_month
FROM salaries
WHERE source = 'site' AND monthly_sek IS NOT NULL
ORDER BY posted_month, rowid;

CREATE TRIGGER salary_added AFTER INSERT ON salaries
WHEN NEW.source = 'site' AND NEW.monthly_sek IS NOT NULL
BEGIN
  INSERT INTO added (salary_id, job_key, region, years, amount, month)
  VALUES (NEW.id, NEW.job_key, NEW.region, NEW.years_experience, NEW.monthly_sek, NEW.posted_month);
  DELETE FROM added
  WHERE job_key = NEW.job_key
    AND id <= (SELECT id FROM added WHERE job_key = NEW.job_key ORDER BY id DESC LIMIT 1 OFFSET 100);
END;

CREATE TRIGGER salary_removed AFTER DELETE ON salaries
WHEN OLD.source = 'site'
BEGIN
  DELETE FROM added WHERE salary_id = OLD.id;
END;
