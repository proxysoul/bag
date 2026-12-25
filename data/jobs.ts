import type { Field } from "../db/schema.ts"

type Job = { field: Field; ssyk: string | null; english: string }

const TITLES: Record<Field, string> = {
  it: "Mjukvaruutvecklare/Software developer 2512|Webbutvecklare/Web developer 2512|Dataingenjör/Computer engineer 2512|Spelutvecklare/Game developer 2513|DevOps-ingenjör/DevOps engineer 2519|Molningenjör/Cloud engineer 2519|Dataanalytiker/Data analyst 2511|Datavetare/Computer scientist 2511|IT-arkitekt/IT architect 2511|Lösningsarkitekt/Solutions architect 2511|Systemingenjör/Systems engineer 2511|IT-säkerhetsspecialist/IT security specialist 2516|IT-konsult/IT consultant 2519|IT-tekniker/IT technician 3512|Supporttekniker/Support technician 3512|Drifttekniker IT/IT operations technician 3511|Nätverkstekniker/Network technician 3514|Systemadministratör/System administrator 3513|IT-förvaltare/IT service manager 2515|Testare/Tester 2514|Produktägare/Product owner 2519|IT-chef/Head of IT 1312|Teknikchef/Chief technology officer 1312|IT-projektledare/IT project manager 2519|Webbredaktör/Web editor 3515",
  engineering: "Ingenjör/Engineer|Civilingenjör/Graduate engineer|Automationsingenjör/Automation engineer 2143|Automationstekniker/Automation technician 3113|Elkraftsingenjör/Electric power engineer 2143|Elingenjör/Electrical engineer 3113|Elkonstruktör/Electrical designer 3113|Elektronikutvecklare/Electronics developer 2143|Maskiningenjör/Mechanical engineer 2144|Konstruktör/Design engineer 3114|Mekanikingenjör/Mechanics engineer 2144|Byggnadskonstruktör/Structural engineer 2142|Civilingenjör bygg/Civil engineer 2142|VA-projektör/Water and sewage designer 3112|Radioingenjör/Radio engineer 2143|Projektingenjör/Project engineer 3119|Projektledare/Project manager|Underhållsingenjör/Maintenance engineer 3114|Serviceingenjör/Service engineer 3114|Servicetekniker/Service technician 7233|Besiktningsingenjör/Inspection engineer 3119|Dokumentationsansvarig/Documentation manager 3119|Driftingenjör/Operations engineer 3119|Drifttekniker/Operations technician 8191|Vindkraftstekniker/Wind turbine technician 7411|Teknisk expert/Technical expert 3119|Processingenjör/Process engineer 2145|Kvalitetsingenjör/Quality engineer 3111|Undervattenstekniker/Underwater vehicle technician",
  finance: "Ekonom/Economist 2419|Controller/Controller 2412|Redovisningskonsult/Accounting consultant 3313|Redovisningsekonom/Accountant 3313|Ekonomiassistent/Accounting assistant 4111|Revisor/Auditor 2411|Revisorsassistent/Audit assistant 2411|Finansanalytiker/Financial analyst 2413|Investmentbankir/Investment banker 2413|Lönekonsult/Payroll consultant 4112|Försäkringsadministratör/Insurance administrator 3353|Bankrådgivare/Bank adviser 3312|Ekonomichef/Finance manager 1212|Försäkringsrådgivare/Insurance adviser 3321|Aktuarie/Actuary 2121|Nationalekonom/Macroeconomist 2415|Skattejurist/Tax lawyer 2614",
  healthcare: "Sjuksköterska/Nurse 2221|Ambulanssjuksköterska/Ambulance nurse 2226|Intensivvårdssjuksköterska/Intensive care nurse 2228|Specialistsjuksköterska/Specialist nurse 2239|Barnmorska/Midwife 2222|Distriktssköterska/District nurse 2224|Undersköterska/Assistant nurse 5323|Vårdbiträde/Care assistant 5330|Läkare/Doctor 2219|AT-läkare/Foundation doctor 2213|ST-läkare/Resident doctor 2212|Specialistläkare/Specialist doctor 2211|Fysioterapeut/Physiotherapist 2272|Arbetsterapeut/Occupational therapist 2273|Psykolog/Psychologist 2241|Tandläkare/Dentist 2260|Tandhygienist/Dental hygienist 3250|Apotekare/Pharmacist 2281|Receptarie/Dispensing pharmacist 3213|Dietist/Dietitian 2282|Logoped/Speech therapist 2283|Sjukhusfysiker/Hospital physicist 2111|Biomedicinsk analytiker/Biomedical scientist 3212|Steriltekniker/Sterile services technician 5349|Optiker/Optician 2284|Veterinär/Veterinarian 2250|Skötare/Psychiatric care worker 5341|Medicinsk sekreterare/Medical secretary 4117",
  education: "Lärare/Teacher 2341|Gymnasielärare/Upper secondary teacher 2330|Yrkeslärare/Vocational teacher 2320|Förskollärare/Preschool teacher 2343|Barnskötare/Childcare worker 5311|Fritidspedagog/After-school teacher 2342|Lärarvikarie/Substitute teacher|Förskolevikarie/Preschool substitute|Elevassistent/Pupil assistant 5312|Kulturskolelärare/Arts school teacher|Speciallärare/Special needs teacher 2351|Rektor/Headteacher 1412|Universitetslektor/Senior lecturer 2312|Professor/Professor 2311|Doktorand/PhD student 2314|Trafiklärare/Driving instructor 3441|Studievägledare/Study counsellor 2352",
  sales: "Säljare/Salesperson 3322|IT-säljare/IT salesperson 3322|Key account manager/Key account manager 3322|Säljingenjör/Sales engineer 3322|Bilsäljare/Car salesperson 5223|Telefonförsäljare/Telemarketer 5242|Försäljningschef/Sales manager 1252|Customer success manager/Customer success manager 3322|Läkemedelssäljare/Pharmaceutical sales representative 3322|Kundtjänstmedarbetare/Customer service agent 4222|Fastighetsmäklare/Estate agent 3334",
  marketing: "Marknadsförare/Marketer 2431|Kommunikatör/Communications officer 2432|Journalist/Journalist 2642|Marknadschef/Marketing manager 1252",
  hr: "HR-specialist/HR specialist 2423|Rekryterare/Recruiter 2423|HR-chef/HR manager 1222|Löneadministratör/Payroll administrator 4112",
  legal: "Jurist/Lawyer 2614|Advokat/Attorney 2611|Complianceansvarig/Compliance officer 2614|Åklagare/Prosecutor 2613|Domare/Judge 2612",
  management: "VD/CEO 1120|Verksamhetschef/Operations manager|Servicechef/Service manager|Verkstadschef/Workshop manager|Teamledare/Team leader|Supply chain-chef/Supply chain manager 1322|Utvecklingschef/Head of development 1332|Managementkonsult/Management consultant 2421|Projektchef/Senior project manager|Programledare/Programme manager|Avdelningschef/Head of department|Produktchef/Product manager 1252",
  design: "UX-designer/UX designer 2173|Produktdesigner/Product designer 2171|Grafisk formgivare/Graphic designer 2172|Arkitekt/Architect 2161|Fotograf/Photographer 3431",
  construction: "Elektriker/Electrician 7411|Elmontör/Electrical fitter 7413|Snickare/Carpenter 7111|Murare/Bricklayer 7112|Målare/Painter 7131|Takläggare/Roofer 7121|Rörmokare/Plumber 7125|Ventilationsmontör/Ventilation fitter 7213|Kyltekniker/Refrigeration technician 7126|Hisstekniker/Lift technician 7411|Anläggare/Groundworker 7114|Bantekniker/Railway track technician 7114|Reliningstekniker/Pipe relining technician 7125|Saneringstekniker/Decontamination technician 7134|Ställningsbyggare/Scaffolder 7116|Platschef/Site manager 3121|Arbetsledare/Site supervisor 3121|Byggkalkylator/Construction estimator 3112|Projektledare bygg/Construction project manager 3112|Plåtslagare/Sheet metal worker 7213|Betongarbetare/Concrete worker 7113|Golvläggare/Floor layer 7122|Maskinförare/Heavy equipment operator 8342|Hantverkare/Tradesperson|Beläggningsarbetare/Paving worker 7114|Brandtekniker/Fire safety technician",
  manufacturing: "Processoperatör/Process operator|Maskinoperatör/Machine operator|CNC-operatör/CNC operator 7223|Svetsare/Welder 7212|Smed/Metalworker 7221|Montör/Fitter|Fordonsmontör/Vehicle assembler 8211|Fabriksarbetare/Factory worker 9320|Produktionstekniker/Production technician 3111|Produktionsledare/Production supervisor 3122|Produktionschef/Production manager 1372|Fabrikschef/Factory manager 1371|Industrielektriker/Industrial electrician 7412|Industrimekaniker/Industrial mechanic 7233|Underhållstekniker/Maintenance technician 7233|Mekaniker/Mechanic 7233|Provberedare/Sample preparer|Sågverksarbetare/Sawmill worker 8173|Slaktare/Butcher 7611|Bagare/Baker 7612|Gruvarbetare/Miner 8111|Kvalitetskontrollant/Quality inspector|Tryckare/Printer 7322|Livsmedelsarbetare/Food production worker",
  transport: "Lastbilschaufför/Lorry driver 8332|Bussförare/Bus driver 8331|Lokförare/Train driver 8311|Taxiförare/Taxi driver 8321|Budbilsförare/Delivery driver 8329|Lagerarbetare/Warehouse worker 4322|Terminalarbetare/Terminal worker 4322|Truckförare/Forklift driver 8344|Brevbärare/Postal worker 4420|Matbud/Food courier|Bilmekaniker/Car mechanic 7231|Fordonsmekaniker/Vehicle mechanic 7231|Däckmontör/Tyre fitter 7231|Bärgare/Tow truck driver|Flygtekniker/Aircraft technician 3155|Flygmekaniker/Aircraft mechanic 7232|Flygplatsarbetare/Airport worker 9332|Hamnarbetare/Dock worker 9331|Speditör/Freight forwarder 3331|Trafikledare/Traffic controller 4323|Transportledare/Transport manager 4323|Signaltekniker/Signal technician 7420|Eltekniker järnväg/Railway electrical technician 7413|Fartygsbefäl/Ship's officer 3152|Maskinbefäl/Ship's engineer 3151|Pilot/Pilot 3153|Tågvärd/Train attendant 5112|Tågstädare/Train cleaner 9120|Kabinpersonal/Cabin crew 5111|Åkare/Haulier|Flygledare/Air traffic controller 3154",
  retail: "Butikssäljare/Shop assistant 5222|Avdelningsansvarig butik/Shop department manager 5221|Butikschef/Shop manager 1732|Bensinstationsbiträde/Petrol station attendant 5225|Kassör/Cashier 5230|Inköpare/Buyer 3323",
  hospitality: "Kock/Cook 5120|Souschef/Sous chef 3451|Kökschef/Head chef 1722|Köksbiträde/Kitchen assistant 9412|Restaurangbiträde/Restaurant assistant 9412|Cafébiträde/Café assistant 9413|Servitör/Waiter 5131|Bartender/Bartender 5132|Restaurangchef/Restaurant manager 1722|Receptionist/Receptionist 4224|Croupier/Croupier 4211|Pistmaskinsförare/Piste machine driver",
  public_safety: "Polis/Police officer 3360|Brandman/Firefighter 5411|Väktare/Security guard 5413|Skyddsvakt/Protective security guard 5413|Ordningsvakt/Public order guard 5413|Kriminalvårdare/Prison officer 5412|Arrestvakt/Custody officer 5419|Officer/Military officer 0110|Specialistofficer/Specialist officer 0210|Soldat/Soldier 0310|Värnpliktig/Conscript|Vakthavande befäl/Duty commander|Tulltjänsteman/Customs officer 3351",
  social_work: "Socialsekreterare/Social worker 2661|Socionom/Social work graduate|Kurator/Counsellor 2662|Biståndshandläggare/Care needs assessor 2663|Behandlingsassistent/Treatment assistant 3411|Stödassistent/Support assistant 5342|Personlig assistent/Personal assistant 5343|Fritidsledare/Youth recreation leader 3423|Enhetschef omsorg/Care unit manager 1522",
  administration: "Handläggare/Case officer 3359|Utredare/Investigator 2422|Verksamhetsutvecklare/Business developer 2421|Förvaltningsledare/Administration manager|Upphandlare/Procurement officer 3323|Administratör/Administrator 4119|Arkivarie/Archivist|Bibliotekarie/Librarian|Miljöinspektör/Environmental inspector 2182|Skattehandläggare/Tax officer 3352|Arbetsförmedlare/Employment officer 3333|Samhällsplanerare/Urban planner 2163|Politiker/Politician 1111",
  science: "Laboratorieingenjör/Laboratory engineer 3215|Forskare/Researcher|Kemist/Chemist 2113|Biolog/Biologist|Statistiker/Statistician 2122|Laboratorietekniker/Laboratory technician",
  real_estate: "Fastighetsskötare/Property caretaker 5152|Fastighetsförvaltare/Property manager 3335|Fastighetskoordinator/Property coordinator 3335|Vaktmästare/Janitor 9622",
  agriculture: "Arborist/Arborist|Skogsarbetare/Forestry worker 6210|Lantbrukare/Farmer|Trädgårdsarbetare/Gardener 6113",
  other: "Städare/Cleaner 9111|Eventtekniker/Event technician 3522|Musiker/Musician 2652|Körledare/Choir leader 2652|Tennistränare/Tennis coach 3422|Gruppträningsinstruktör/Group fitness instructor 3422|Krematorietekniker/Crematorium technician 5161|Frisör/Hairdresser 5141|Präst/Priest 2671|Tränare/Coach 3422|Konsult/Consultant|Egenföretagare/Business owner"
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
    const [, title, english, ssyk] = entry.match(/^(.+?)\/(.+?)(?: (\d{4}))?$/)!
    return [title, { field, ssyk: ssyk ?? null, english }]
  }),
)

const known = new Map(
  [...jobs.map(([title]) => [title, title]), ...Object.entries(OTHER_NAMES).flatMap(([title, names]) => names.split("|").map((name) => [name, title]))].map(
    ([name, title]) => [name.toLowerCase(), title],
  ),
)

export const JOBS: Record<string, Job> = Object.fromEntries(jobs)

export const canonicalTitle = (title: string) => known.get(title.trim().toLowerCase()) ?? title.trim()
