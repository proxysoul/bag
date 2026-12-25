import { z } from "zod"
import { jobKey } from "../db/rows.ts"
import { officialPaySchema, type OfficialPay } from "../db/schema.ts"
import { JOBS } from "./jobs.ts"

const API = "https://api.scb.se/OV0104/v1/doris/sv/ssd/AM/AM0110/AM0110A"
const PAGES = "https://www.statistikdatabasen.scb.se/pxweb/sv/ssd/START__AM__AM0110__AM0110A"
const FIRST_YEAR = 2021
const SOURCE_NAME = "SCB och Medlingsinstitutet"
const TABLES = [
  { id: "LoneSpridSektorYrk4A", contents: ["000000C6", "000000C7", "000000C8", "000000C9", "000000CA"] },
  { id: "LoneSpridSektYrk4AN", contents: ["000007CE", "000007CF", "000007CG", "000007CH", "000007CI"] },
]

const answerSchema = z.object({ data: z.array(z.object({ key: z.array(z.string()), values: z.array(z.string()) })) })
const amount = (value: string) => (/^\d+$/.test(value) ? Number(value) : null)
const ALL_JOBS = { job_key: "all", job_title: "Alla jobb", job_title_en: "All jobs", field: "other", ssyk: "0000" } as const
const jobs = [
  ALL_JOBS,
  ...Object.entries(JOBS).flatMap(([job_title, { field, ssyk, english }]) => (ssyk ? [{ job_key: jobKey(job_title), job_title, job_title_en: english, field, ssyk }] : [])),
]
const jobsByCode = Map.groupBy(jobs, ({ ssyk }) => ssyk)

const readTable = async ({ id, contents }: (typeof TABLES)[number]) => {
  const only = (code: string, values: string[]) => ({ code, selection: { filter: "item", values } })
  const response = await fetch(`${API}/${id}`, {
    method: "POST",
    body: JSON.stringify({
      query: [only("Sektor", ["0"]), only("Kon", ["1+2"]), only("Yrke2012", [...jobsByCode.keys()]), only("ContentsCode", contents)],
      response: { format: "json" },
    }),
  })
  if (!response.ok) throw new Error(`${id}: ${response.status} ${await response.text()}`)
  const { data } = answerSchema.parse(await response.json())
  return data.flatMap(({ key: [, ssyk, , year], values }): OfficialPay[] => {
    const [monthly_sek, p10_sek, lower_sek, upper_sek, p90_sek] = values.map(amount)
    if (Number(year) < FIRST_YEAR || !monthly_sek) return []
    return jobsByCode.get(ssyk)!.map((job) =>
      officialPaySchema.parse({ ...job, year: Number(year), monthly_sek, p10_sek, lower_sek, upper_sek, p90_sek, source_name: SOURCE_NAME, source_url: `${PAGES}/${id}/` }),
    )
  })
}

const rows = (await Promise.all(TABLES.map(readTable))).flat().sort((a, b) => a.job_key.localeCompare(b.job_key) || a.year - b.year)
await Bun.write("data/official-pay.json", `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`)
console.log(`${rows.length} rows, ${new Set(rows.map((row) => row.job_key)).size} jobs`)
