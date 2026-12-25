import type { Field } from "../db/schema.ts"

type Job = { field: Field; ssyk: string | null }

const TITLES: Record<Field, string> = {
  it: "Mjukvaruutvecklare 2512|Webbutvecklare 2512|Dataingenjör 2512|Spelutvecklare 2513|DevOps-ingenjör 2519|Molningenjör 2519|Dataanalytiker 2511|Datavetare 2511|IT-arkitekt 2511|Lösningsarkitekt 2511|Systemingenjör 2511|IT-säkerhetsspecialist 2516|IT-konsult 2519|IT-tekniker 3512|Supporttekniker 3512|Drifttekniker IT 3511|Nätverkstekniker 3514|Systemadministratör 3513|IT-förvaltare 2515|Testare 2514|Produktägare 2519|IT-chef 1312|Teknikchef 1312|IT-projektledare 2519|Webbredaktör 3515",
  engineering: "Ingenjör|Civilingenjör|Automationsingenjör 2143|Automationstekniker 3113|Elkraftsingenjör 2143|Elingenjör 3113|Elkonstruktör 3113|Elektronikutvecklare 2143|Maskiningenjör 2144|Konstruktör 3114|Mekanikingenjör 2144|Byggnadskonstruktör 2142|Civilingenjör bygg 2142|VA-projektör 3112|Radioingenjör 2143|Projektingenjör 3119|Projektledare|Underhållsingenjör 3114|Serviceingenjör 3114|Servicetekniker 7233|Besiktningsingenjör 3119|Dokumentationsansvarig 3119|Driftingenjör 3119|Drifttekniker 8191|Vindkraftstekniker 7411|Teknisk expert 3119|Processingenjör 2145|Kvalitetsingenjör 3111|Undervattenstekniker",
  finance: "Ekonom 2419|Controller 2412|Redovisningskonsult 3313|Redovisningsekonom 3313|Ekonomiassistent 4111|Revisor 2411|Revisorsassistent 2411|Finansanalytiker 2413|Investmentbankir 2413|Lönekonsult 4112|Försäkringsadministratör 3353|Bankrådgivare 3312|Ekonomichef 1212|Försäkringsrådgivare 3321|Aktuarie 2121|Nationalekonom 2415|Skattejurist 2614",
  healthcare: "Sjuksköterska 2221|Ambulanssjuksköterska 2226|Intensivvårdssjuksköterska 2228|Specialistsjuksköterska 2239|Barnmorska 2222|Distriktssköterska 2224|Undersköterska 5323|Vårdbiträde 5330|Läkare 2219|AT-läkare 2213|ST-läkare 2212|Specialistläkare 2211|Fysioterapeut 2272|Arbetsterapeut 2273|Psykolog 2241|Tandläkare 2260|Tandhygienist 3250|Apotekare 2281|Receptarie 3213|Dietist 2282|Logoped 2283|Sjukhusfysiker 2111|Biomedicinsk analytiker 3212|Steriltekniker 5349|Optiker 2284|Veterinär 2250|Skötare 5341|Medicinsk sekreterare 4117",
  education: "Lärare 2341|Gymnasielärare 2330|Yrkeslärare 2320|Förskollärare 2343|Barnskötare 5311|Fritidspedagog 2342|Lärarvikarie|Förskolevikarie|Elevassistent 5312|Kulturskolelärare|Speciallärare 2351|Rektor 1412|Universitetslektor 2312|Professor 2311|Doktorand 2314|Trafiklärare 3441|Studievägledare 2352",
  sales: "Säljare 3322|IT-säljare 3322|Key account manager 3322|Säljingenjör 3322|Bilsäljare 5223|Telefonförsäljare 5242|Försäljningschef 1252|Customer success manager 3322|Läkemedelssäljare 3322|Kundtjänstmedarbetare 4222|Fastighetsmäklare 3334",
  marketing: "Marknadsförare 2431|Kommunikatör 2432|Journalist 2642|Marknadschef 1252",
  hr: "HR-specialist 2423|Rekryterare 2423|HR-chef 1222|Löneadministratör 4112",
  legal: "Jurist 2614|Advokat 2611|Complianceansvarig 2614|Åklagare 2613|Domare 2612",
  management: "VD 1120|Verksamhetschef|Servicechef|Verkstadschef|Teamledare|Supply chain-chef 1322|Utvecklingschef 1332|Managementkonsult 2421|Projektchef|Programledare|Avdelningschef|Produktchef 1252",
  design: "UX-designer 2173|Produktdesigner 2171|Grafisk formgivare 2172|Arkitekt 2161|Fotograf 3431",
  construction: "Elektriker 7411|Elmontör 7413|Snickare 7111|Murare 7112|Målare 7131|Takläggare 7121|Rörmokare 7125|Ventilationsmontör 7213|Kyltekniker 7126|Hisstekniker 7411|Anläggare 7114|Bantekniker 7114|Reliningstekniker 7125|Saneringstekniker 7134|Ställningsbyggare 7116|Platschef 3121|Arbetsledare 3121|Byggkalkylator 3112|Projektledare bygg 3112|Plåtslagare 7213|Betongarbetare 7113|Golvläggare 7122|Maskinförare 8342|Hantverkare|Beläggningsarbetare 7114|Brandtekniker",
  manufacturing: "Processoperatör|Maskinoperatör|CNC-operatör 7223|Svetsare 7212|Smed 7221|Montör|Fordonsmontör 8211|Fabriksarbetare 9320|Produktionstekniker 3111|Produktionsledare 3122|Produktionschef 1372|Fabrikschef 1371|Industrielektriker 7412|Industrimekaniker 7233|Underhållstekniker 7233|Mekaniker 7233|Provberedare|Sågverksarbetare 8173|Slaktare 7611|Bagare 7612|Gruvarbetare 8111|Kvalitetskontrollant|Tryckare 7322|Livsmedelsarbetare",
  transport: "Lastbilschaufför 8332|Bussförare 8331|Lokförare 8311|Taxiförare 8321|Budbilsförare 8329|Lagerarbetare 4322|Terminalarbetare 4322|Truckförare 8344|Brevbärare 4420|Matbud|Bilmekaniker 7231|Fordonsmekaniker 7231|Däckmontör 7231|Bärgare|Flygtekniker 3155|Flygmekaniker 7232|Flygplatsarbetare 9332|Hamnarbetare 9331|Speditör 3331|Trafikledare 4323|Transportledare 4323|Signaltekniker 7420|Eltekniker järnväg 7413|Fartygsbefäl 3152|Maskinbefäl 3151|Pilot 3153|Tågvärd 5112|Tågstädare 9120|Kabinpersonal 5111|Åkare|Flygledare 3154",
  retail: "Butikssäljare 5222|Avdelningsansvarig butik 5221|Butikschef 1732|Bensinstationsbiträde 5225|Kassör 5230|Inköpare 3323",
  hospitality: "Kock 5120|Souschef 3451|Kökschef 1722|Köksbiträde 9412|Restaurangbiträde 9412|Cafébiträde 9413|Servitör 5131|Bartender 5132|Restaurangchef 1722|Receptionist 4224|Croupier 4211|Pistmaskinsförare",
  public_safety: "Polis 3360|Brandman 5411|Väktare 5413|Skyddsvakt 5413|Ordningsvakt 5413|Kriminalvårdare 5412|Arrestvakt 5419|Officer 0110|Specialistofficer 0210|Soldat 0310|Värnpliktig|Vakthavande befäl|Tulltjänsteman 3351",
  social_work: "Socialsekreterare 2661|Socionom|Kurator 2662|Biståndshandläggare 2663|Behandlingsassistent 3411|Stödassistent 5342|Personlig assistent 5343|Fritidsledare 3423|Enhetschef omsorg 1522",
  administration: "Handläggare 3359|Utredare 2422|Verksamhetsutvecklare 2421|Förvaltningsledare|Upphandlare 3323|Administratör 4119|Arkivarie|Bibliotekarie|Miljöinspektör 2182|Skattehandläggare 3352|Arbetsförmedlare 3333|Samhällsplanerare 2163|Politiker 1111",
  science: "Laboratorieingenjör 3215|Forskare|Kemist 2113|Biolog|Statistiker 2122|Laboratorietekniker",
  real_estate: "Fastighetsskötare 5152|Fastighetsförvaltare 3335|Fastighetskoordinator 3335|Vaktmästare 9622",
  agriculture: "Arborist|Skogsarbetare 6210|Lantbrukare|Trädgårdsarbetare 6113",
  other: "Städare 9111|Eventtekniker 3522|Musiker 2652|Körledare 2652|Tennistränare 3422|Gruppträningsinstruktör 3422|Krematorietekniker 5161|Frisör 5141|Präst 2671|Tränare 3422|Konsult|Egenföretagare"
}

const OTHER_NAMES: Record<string, string> = {
  "Mjukvaruutvecklare": "Systemutvecklare|Programmerare|Mjukvaruingenjör|Fullstackutvecklare|Backendutvecklare|Frontendutvecklare|Software engineer|Utvecklare|Apputvecklare|Inbyggda system-utvecklare",
  "IT-säkerhetsspecialist": "Cybersäkerhetsspecialist|Cybersäkerhetsrådgivare|Informationssäkerhetsspecialist|Penetrationstestare",
  "IT-tekniker": "IT-supporttekniker|IT-ansvarig|IT-support",
  "Dataanalytiker": "Data scientist|BI-utvecklare|Analytiker|Data engineer|Dataingenjör (data)",
  "IT-konsult": "IT-företagare",
  "Mekaniker": "Underhållsmekaniker|Fältmekaniker|Reparatör",
  "Industrimekaniker": "Fältmekaniker industri",
  "Fabriksarbetare": "Industriarbetare|Produktionsmedarbetare|Paketeringsoperatör",
  "Taxiförare": "Taxichaufför",
  "Rörmokare": "Rörläggare|Rörmontör|VVS-montör",
  "Gruvarbetare": "Bergarbetare",
  "Smed": "Smidestekniker",
  "Städare": "Hemstädare|Lokalvårdare",
  "Tågstädare": "Tågstädare",
  "Läkemedelssäljare": "Läkemedelskonsulent",
  "Specialistläkare": "Distriktsläkare|Kirurg|Överläkare",
  "Konstruktör": "Maskinkonstruktör",
  "Byggkalkylator": "Kalkylator",
  "Saneringstekniker": "Asbestsanerare",
  "Drifttekniker": "Maskinist|Verksmaskinist",
  "Fartygsbefäl": "Befälhavare",
  "Undervattenstekniker": "AUV-tekniker",
  "Avdelningsansvarig butik": "Avdelningsansvarig",
  "Elmontör": "Ställverksmontör",
  "Eltekniker järnväg": "Eltekniker",
  "Flygplatsarbetare": "Bagagelastare|Rampagent",
  "Lastbilschaufför": "Transportör|Lastbilsförare|Chaufför",
  "Lönekonsult": "Lönespecialist",
  "Redovisningskonsult": "Ekonomikonsult",
  "Lärare": "Grundskollärare|Högstadielärare|Ämneslärare|Mellanstadielärare|Låg- och mellanstadielärare",
  "Enhetschef omsorg": "Enhetschef",
  "Officer": "Yrkesofficer",
  "Beläggningsarbetare": "Trafikarbetare",
  "Stödassistent": "Stödpedagog|Boendestödjare",
  "Bussförare": "Busschaufför",
  "Polis": "Polisassistent|Poliskommissarie",
  "Pilot": "Trafikpilot",
  "HR-specialist": "HR-generalist|HR-partner|HR Business Partner|Personalvetare",
  "Kommunikatör": "Informatör",
  "Marknadsförare": "Digital marknadsförare|Marknadskoordinator",
  "Inköpare": "Strategisk inköpare",
  "Teknikchef": "CTO|Utvecklingschef IT",
  "Säljare": "Företagssäljare|Account manager|B2B-säljare|Innesäljare|Utesäljare",
  "Butikssäljare": "Butiksmedarbetare|Butiksbiträde|Butiksanställd|Säljare i butik",
  "Kundtjänstmedarbetare": "Kundservicemedarbetare|Kundtjänst",
  "Lagerarbetare": "Lagermedarbetare|Orderplockare",
  "Undersköterska": "Undersköterska natt",
  "Underhållstekniker": "Servicetekniker industri",
  "Investmentbankir": "Investment banker",
  "Forskare": "Postdoktor|Postdoc",
  "Jurist": "Bolagsjurist|Biträdande jurist|Förvaltningsjurist",
  "Kriminalvårdare": "Kriminalvårdstjänsteman",
  "Personlig assistent": "Assistent",
  "Lärarvikarie": "Vikarie|Lärarassistent",
  "Soldat": "Militär|Gruppbefäl",
  "Matbud": "Matleverantör|Cykelbud",
  "Tränare": "Personlig tränare"
}

const jobs = (Object.entries(TITLES) as [Field, string][]).flatMap(([field, titles]) =>
  titles.split("|").map((entry): [string, Job] => {
    const [, title, ssyk] = entry.match(/^(.+?)(?: (\d{4}))?$/)!
    return [title, { field, ssyk: ssyk ?? null }]
  }),
)

const known = new Map(
  [...jobs.map(([title]) => [title, title]), ...Object.entries(OTHER_NAMES).flatMap(([title, names]) => names.split("|").map((name) => [name, title]))].map(
    ([name, title]) => [name.toLowerCase(), title],
  ),
)

export const JOBS: Record<string, Job> = Object.fromEntries(jobs)

export const canonicalTitle = (title: string) => known.get(title.trim().toLowerCase()) ?? title.trim()
