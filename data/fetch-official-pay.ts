import { z } from "zod"
import { type OfficialGroup, officialGroupSchema } from "../db/schema.ts"

const API = "https://api.scb.se/OV0104/v1/doris"
const FOLDER = "ssd/AM/AM0110/AM0110A"
const ALL_CODES = "0000"
const UNSORTED = ["0001", "0002"]
const LATEST = "2025"
const PAUSE = 400

const SPREAD_TABLES = [
  { id: "LoneSpridSektorYrk4A", contents: ["000000C7", "000000C8", "000000C6", "000000C9", "000000CA"] },
  { id: "LoneSpridSektYrk4AN", contents: ["000007CF", "000007CG", "000007CE", "000007CH", "000007CI"] },
]
const EVERY_SECTOR = ["0"]
const BOTH = ["1+2"]
const REGIONS = ["SE11", "SE12", "SE21", "SE22", "SE23", "SE31", "SE32", "SE33"]
const AGES = ["18-24", "25-34", "35-44", "45-54", "55-64", "65-68"]
const EDUCATIONS = ["2", "3", "4", "5", "6", "7"]
const SECTORS = ["1", "2", "3", "4", "5"]
const SEXES = ["2", "1"]

const answerSchema = z.object({
  columns: z.array(z.object({ code: z.string() })),
  data: z.array(z.object({ key: z.array(z.string()), values: z.array(z.string()) })),
})
const namesSchema = z.object({ variables: z.array(z.object({ code: z.string(), values: z.array(z.string()), valueTexts: z.array(z.string()) })) })

const amount = (value: string) => (/^\d+$/.test(value) ? Number(value) : null)
const calm = () => new Promise((resolve) => setTimeout(resolve, PAUSE))

async function ask(url: string, options?: RequestInit) {
  await calm()
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`${url}: ${response.status} ${await response.text()}`)
  return response.json()
}

async function readTable(id: string, only: Record<string, string[]>) {
  const query = [{ code: "Yrke2012", selection: { filter: "all", values: ["*"] } }, ...Object.entries(only).map(([code, values]) => ({ code, selection: { filter: "item", values } }))]
  const { columns, data } = answerSchema.parse(await ask(`${API}/sv/${FOLDER}/${id}`, { method: "POST", body: JSON.stringify({ query, response: { format: "json" } }) }))
  const codes = columns.map(({ code }) => code)
  return data.map(({ key, values }) => {
    const numbers = new Map(values.map((value, place) => [codes[key.length + place], amount(value)]))
    return { at: Object.fromEntries(key.map((value, place) => [codes[place], value])), values: only.ContentsCode.map((code) => numbers.get(code) ?? null) }
  })
}

async function readNames(language: "sv" | "en") {
  const { variables } = namesSchema.parse(await ask(`${API}/${language}/${FOLDER}/LonYrkeAlder4AN`))
  const jobs = variables.find(({ code }) => code === "Yrke2012")
  if (!jobs) throw new Error("No job names")
  return new Map(jobs.values.map((code, place) => [code, jobs.valueTexts[place]]))
}

const names = { sv: await readNames("sv"), en: await readNames("en") }
const groups = new Map<string, OfficialGroup>()
for (const [ssyk, name] of names.sv) if (!UNSORTED.includes(ssyk)) groups.set(ssyk, { ssyk, name, name_en: names.en.get(ssyk) ?? name, employees: null, years: [], detail: { region: {}, age: {}, education: {}, sector: {}, sex: {} } })

for (const { id, contents } of SPREAD_TABLES)
  for (const { at, values } of await readTable(id, { Sektor: EVERY_SECTOR, Kon: BOTH, ContentsCode: contents })) {
    const [p10, lower, middle, upper, p90] = values
    if (middle) groups.get(at.Yrke2012)?.years.push([Number(at.Tid), p10, lower, middle, upper, p90])
  }

for (const { at, values } of await readTable("LonYrkeAlder4AN", { Sektor: EVERY_SECTOR, Kon: BOTH, Alder: ["tot"], ContentsCode: ["000007BK"], Tid: [LATEST] })) {
  const group = groups.get(at.Yrke2012)
  if (group) group.employees = values[0] || null
}

const DETAILS = [
  { kind: "region", by: "Region", id: "LonYrkeRegion4AN", only: { Region: REGIONS, Sektor: EVERY_SECTOR, Kon: BOTH, ContentsCode: ["000007AS"] } },
  { kind: "age", by: "Alder", id: "LonYrkeAlder4AN", only: { Alder: AGES, Sektor: EVERY_SECTOR, Kon: BOTH, ContentsCode: ["000007BN"] } },
  { kind: "education", by: "UtbildningsNiva", id: "LonYrkeUtbildning4AN", only: { UtbildningsNiva: EDUCATIONS, Sektor: EVERY_SECTOR, Kon: BOTH, ContentsCode: ["000007BH"] } },
  { kind: "sector", by: "Sektor", id: "LoneSpridSektYrk4AN", only: { Sektor: SECTORS, Kon: BOTH, ContentsCode: ["000007CE"] } },
  { kind: "sex", by: "Kon", id: "LoneSpridSektYrk4AN", only: { Sektor: EVERY_SECTOR, Kon: SEXES, ContentsCode: ["000007CE"] } },
] as const

for (const { kind, by, id, only } of DETAILS)
  for (const { at, values } of await readTable(id, { ...Object.fromEntries(Object.entries(only).map(([code, list]) => [code, [...list]])), Tid: [LATEST] })) {
    const group = groups.get(at.Yrke2012)
    if (group && values[0]) group.detail[kind][at[by]] = values[0]
  }

const rows = [...groups.values()].filter(({ years }) => years.length).map((group) => officialGroupSchema.parse({ ...group, years: group.years.toSorted(([a], [b]) => a - b) }))
await Bun.write("data/official-pay.json", `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`)
const numbers = rows.reduce((sum, { years, detail }) => sum + years.length * 5 + Object.values(detail).reduce((all, kind) => all + Object.keys(kind).length, 0), 0)
console.log(`${rows.length} groups, ${numbers} numbers, ${groups.get(ALL_CODES)?.employees} employees`)
