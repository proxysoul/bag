import { z } from "zod"

export const SOURCES = ["reddit", "site"] as const
export const PERIODS = ["hour", "day", "month", "year"] as const
export const CURRENCIES = ["SEK", "EUR", "NOK", "DKK", "USD", "GBP", "CHF"] as const
export const FIELDS = {
  it: "IT & software",
  engineering: "Engineering",
  finance: "Finance & accounting",
  healthcare: "Healthcare",
  education: "Education & research",
  sales: "Sales",
  marketing: "Marketing & communication",
  hr: "HR & recruitment",
  legal: "Legal",
  management: "Management",
  design: "Design & media",
  construction: "Construction & trades",
  manufacturing: "Manufacturing",
  transport: "Transport & logistics",
  retail: "Retail",
  hospitality: "Hotel & restaurant",
  public_safety: "Police, rescue & defence",
  social_work: "Social work",
  administration: "Administration & public service",
  science: "Science & lab",
  real_estate: "Real estate",
  agriculture: "Agriculture & forestry",
  other: "Other",
} as const
export const REGIONS = {
  blekinge: "Blekinge",
  dalarna: "Dalarna",
  gotland: "Gotland",
  gavleborg: "Gävleborg",
  halland: "Halland",
  jamtland: "Jämtland",
  jonkoping: "Jönköping",
  kalmar: "Kalmar",
  kronoberg: "Kronoberg",
  norrbotten: "Norrbotten",
  skane: "Skåne",
  stockholm: "Stockholm",
  sodermanland: "Södermanland",
  uppsala: "Uppsala",
  varmland: "Värmland",
  vasterbotten: "Västerbotten",
  vasternorrland: "Västernorrland",
  vastmanland: "Västmanland",
  vastra_gotaland: "Västra Götaland",
  orebro: "Örebro",
  ostergotland: "Östergötland",
  abroad: "Outside Sweden",
} as const
export const SENIORITIES = ["junior", "mid", "senior", "lead", "manager", "executive"] as const
export const WORK_MODES = ["onsite", "hybrid", "remote"] as const
export const EDUCATION_LEVELS = ["primary", "secondary", "vocational", "some_university", "bachelor", "master", "doctorate"] as const
export const SECTORS = ["private", "municipal", "regional", "state", "nonprofit"] as const
export const EMPLOYER_TYPES = ["startup", "consultancy", "staffing", "corporation", "small_business", "bank", "public_agency", "municipality", "region", "university", "own_company", "nonprofit", "other"] as const
export const EMPLOYER_SIZES = ["1-9", "10-49", "50-249", "250-999", "1000+"] as const
export const AGE_RANGES = ["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60+"] as const
export const GENDERS = ["man", "woman", "nonbinary"] as const
export const EMPLOYMENT_FORMS = ["permanent", "probation", "fixed_term", "hourly", "consultant", "self_employed", "internship", "summer"] as const
export const VARIABLE_PAY_KINDS = ["bonus", "commission", "overtime", "unsocial_hours", "on_call", "shift", "equity", "allowance", "profit_share", "tips"] as const
export const BENEFITS = ["wellness", "company_car", "occupational_pension", "extra_pension", "health_insurance", "extra_vacation", "reduced_hours", "parental_pay", "lunch", "phone", "shares", "home_internet", "bike", "travel"] as const
export const CHANGES = ["start", "annual_raise", "promotion", "new_job", "renegotiation", "other"] as const

const keys = <T extends Record<string, string>>(labels: T) => Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]]
const whole = z.number().int().positive()
const month = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/)

const money = {
  amount: whole,
  currency: z.enum(CURRENCIES).default("SEK"),
  period: z.enum(PERIODS).default("month"),
}

export const historySchema = z.object({
  ...money,
  year: z.number().int().min(1960).max(2100).nullable().default(null),
  years_experience: z.number().min(0).max(60).nullable().default(null),
  job_title: z.string().max(80).nullable().default(null),
  change: z.enum(CHANGES).nullable().default(null),
  unsure: z.boolean().default(false),
})

export const salarySchema = z.object({
  id: z.string(),
  source: z.enum(SOURCES),
  community: z
    .string()
    .regex(/^[a-z0-9_]+$/)
    .nullable()
    .default(null),
  posted_month: month,
  ...money,
  monthly_sek: whole.nullable().default(null),
  job_key: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  job_title: z.string().min(2).max(80),
  job_title_en: z.string().min(2).max(80).nullable().default(null),
  field: z.enum(keys(FIELDS)),
  seniority: z.enum(SENIORITIES).nullable().default(null),
  years_experience: z.number().min(0).max(60).nullable().default(null),
  region: z.enum(keys(REGIONS)).nullable().default(null),
  town: z.string().max(40).nullable().default(null),
  work_mode: z.enum(WORK_MODES).nullable().default(null),
  education_level: z.enum(EDUCATION_LEVELS).nullable().default(null),
  sector: z.enum(SECTORS).nullable().default(null),
  employer_type: z.enum(EMPLOYER_TYPES).nullable().default(null),
  employer_size: z.enum(EMPLOYER_SIZES).nullable().default(null),
  age: z.number().int().min(15).max(99).nullable().default(null),
  age_range: z.enum(AGE_RANGES).nullable().default(null),
  gender: z.enum(GENDERS).nullable().default(null),
  employment_form: z.enum(EMPLOYMENT_FORMS).nullable().default(null),
  hours_percent: z.number().int().min(1).max(100).nullable().default(null),
  variable_pay_monthly: z.number().int().min(0).nullable().default(null),
  variable_pay_kinds: z.array(z.enum(VARIABLE_PAY_KINDS)).default([]),
  gross_paid: z.number().int().min(0).nullable().default(null),
  net_paid: z.number().int().min(0).nullable().default(null),
  tax_paid: z.number().int().min(0).nullable().default(null),
  pension_percent: z.number().min(0).max(100).nullable().default(null),
  vacation_days: z.number().int().min(0).max(99).nullable().default(null),
  collective_agreement: z.boolean().nullable().default(null),
  benefits: z.array(z.enum(BENEFITS)).default([]),
  unsure: z.boolean().default(false),
  unsure_fields: z.array(z.string()).default([]),
  history: z.array(historySchema).default([]),
})

export const submissionSchema = salarySchema.omit({
  id: true,
  source: true,
  community: true,
  posted_month: true,
  monthly_sek: true,
  job_key: true,
  age_range: true,
  unsure: true,
  unsure_fields: true,
})

export const officialPaySchema = z.object({
  job_key: salarySchema.shape.job_key,
  job_title: salarySchema.shape.job_title,
  job_title_en: salarySchema.shape.job_title_en,
  field: salarySchema.shape.field,
  ssyk: z.string().regex(/^\d{4}$/),
  year: z.number().int().min(2000).max(2100),
  monthly_sek: whole,
  p10_sek: whole.nullable().default(null),
  lower_sek: whole.nullable().default(null),
  upper_sek: whole.nullable().default(null),
  p90_sek: whole.nullable().default(null),
  source_name: z.string(),
  source_url: z.url(),
})

export type OfficialPay = z.infer<typeof officialPaySchema>
export type SalaryHistory = z.infer<typeof historySchema>
export type Salary = z.infer<typeof salarySchema>
export type SalarySubmission = z.infer<typeof submissionSchema>
export type Field = keyof typeof FIELDS
export type Region = keyof typeof REGIONS
