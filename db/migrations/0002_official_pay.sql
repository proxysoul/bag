ALTER TABLE salaries ADD COLUMN community TEXT;

CREATE TABLE official_pay (
  job_key TEXT NOT NULL,
  job_title TEXT NOT NULL,
  field TEXT NOT NULL,
  ssyk TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  monthly_sek INTEGER NOT NULL CHECK (monthly_sek > 0),
  p10_sek INTEGER CHECK (p10_sek > 0),
  lower_sek INTEGER CHECK (lower_sek > 0),
  upper_sek INTEGER CHECK (upper_sek > 0),
  p90_sek INTEGER CHECK (p90_sek > 0),
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  PRIMARY KEY (job_key, year)
);

CREATE INDEX official_pay_field ON official_pay (field, year);
