CREATE TABLE salaries (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL CHECK (source IN ('reddit', 'site')),
  posted_month TEXT NOT NULL CHECK (posted_month GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'),
  amount INTEGER NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'SEK',
  period TEXT NOT NULL DEFAULT 'month' CHECK (period IN ('hour', 'day', 'month', 'year')),
  monthly_sek INTEGER CHECK (monthly_sek > 0),
  job_key TEXT NOT NULL,
  job_title TEXT NOT NULL,
  field TEXT NOT NULL,
  seniority TEXT,
  years_experience REAL CHECK (years_experience >= 0),
  region TEXT,
  town TEXT,
  work_mode TEXT,
  education_level TEXT,
  sector TEXT,
  employer_type TEXT,
  employer_size TEXT,
  age INTEGER CHECK (age BETWEEN 15 AND 99),
  age_range TEXT,
  gender TEXT,
  employment_form TEXT,
  hours_percent INTEGER CHECK (hours_percent BETWEEN 1 AND 100),
  variable_pay_monthly INTEGER CHECK (variable_pay_monthly >= 0),
  variable_pay_kinds TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(variable_pay_kinds)),
  gross_paid INTEGER CHECK (gross_paid >= 0),
  net_paid INTEGER CHECK (net_paid >= 0),
  tax_paid INTEGER CHECK (tax_paid >= 0),
  pension_percent REAL CHECK (pension_percent >= 0),
  vacation_days INTEGER CHECK (vacation_days BETWEEN 0 AND 99),
  collective_agreement INTEGER CHECK (collective_agreement IN (0, 1)),
  benefits TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(benefits)),
  unsure INTEGER NOT NULL DEFAULT 0 CHECK (unsure IN (0, 1)),
  unsure_fields TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(unsure_fields))
);

CREATE INDEX salaries_job ON salaries (job_key, posted_month);
CREATE INDEX salaries_field ON salaries (field, region);

CREATE TABLE salary_history (
  salary_id TEXT NOT NULL REFERENCES salaries (id) ON DELETE CASCADE,
  step INTEGER NOT NULL CHECK (step >= 0),
  year INTEGER CHECK (year BETWEEN 1960 AND 2100),
  years_experience REAL CHECK (years_experience >= 0),
  amount INTEGER NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'SEK',
  period TEXT NOT NULL DEFAULT 'month' CHECK (period IN ('hour', 'day', 'month', 'year')),
  job_title TEXT,
  change TEXT,
  unsure INTEGER NOT NULL DEFAULT 0 CHECK (unsure IN (0, 1)),
  PRIMARY KEY (salary_id, step)
);
