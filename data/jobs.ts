import type { Field } from "../db/schema.ts"

type Job = { field: Field; ssyk: string | null; english: string }

const TITLES: Record<Field, string> = {
  it: "Mjukvaruutvecklare/Software developer 2512|Webbutvecklare/Web developer 2512|Dataingenjör/Computer engineer 2512|Spelutvecklare/Game developer 2513|DevOps-ingenjör/DevOps engineer 2519|Molningenjör/Cloud engineer 2519|Dataanalytiker/Data analyst 2511|Datavetare/Computer scientist 2511|IT-arkitekt/IT architect 2511|Lösningsarkitekt/Solutions architect 2511|Systemingenjör/Systems engineer 2511|IT-säkerhetsspecialist/IT security specialist 2516|IT-konsult/IT consultant 2519|IT-tekniker/IT technician 3512|Supporttekniker/Support technician 3512|Drifttekniker IT/IT operations technician 3511|Nätverkstekniker/Network technician 3514|Systemadministratör/System administrator 3513|IT-förvaltare/IT service manager 2515|Testare/Tester 2514|Produktägare/Product owner 2519|IT-chef/Head of IT 1312|Teknikchef/Chief technology officer 1312|IT-projektledare/IT project manager 2519|Webbredaktör/Web editor 3515|IT-specialist/IT specialist 2519|Speldesigner/Game designer 2513|IT-utbildare/IT trainer|Datacentertekniker/Data centre technician 3511|Applikationskonsult/Application consultant 2519",
  engineering:
    "Ingenjör/Engineer|Civilingenjör/Graduate engineer|Automationsingenjör/Automation engineer 2143|Automationstekniker/Automation technician 3113|Elkraftsingenjör/Electric power engineer 2143|Elingenjör/Electrical engineer 3113|Elkonstruktör/Electrical designer 3113|Elektronikutvecklare/Electronics developer 2143|Maskiningenjör/Mechanical engineer 2144|Konstruktör/Design engineer 3114|Mekanikingenjör/Mechanics engineer 2144|Byggnadskonstruktör/Structural engineer 2142|Civilingenjör bygg/Civil engineer 2142|VA-projektör/Water and sewage designer 3112|Radioingenjör/Radio engineer 2143|Projektingenjör/Project engineer 3119|Projektledare/Project manager|Underhållsingenjör/Maintenance engineer 3114|Serviceingenjör/Service engineer 3114|Servicetekniker/Service technician 7233|Besiktningsingenjör/Inspection engineer 3119|Dokumentationsansvarig/Documentation manager 3119|Driftingenjör/Operations engineer 3119|Drifttekniker/Operations technician 8191|Vindkraftstekniker/Wind turbine technician 7411|Teknisk expert/Technical expert 3119|Processingenjör/Process engineer 2145|Kvalitetsingenjör/Quality engineer 3111|Undervattenstekniker/Underwater vehicle technician|Tekniker/Technician|Projektör/Design engineer in construction 3112|Kemiingenjör/Chemical engineer 2145|Medicinteknisk ingenjör/Medical device engineer 3211|Brandingenjör/Fire protection engineer 3355|Energiingenjör/Energy engineer|Miljökonsult/Environmental consultant 2183|Teknikinformatör/Technical writer|Telekomingenjör/Telecoms engineer 2143|Skogsingenjör/Forestry engineer 2135|Geolog/Geologist 2114|Instrumenttekniker/Instrument technician 3113|Miljöingenjör/Environmental engineer 2183|Trafikplanerare/Traffic planner 2163|Teknisk designer/Technical designer|Produktutvecklare/Product developer|Underhållschef/Maintenance manager",
  finance:
    "Ekonom/Economist 2419|Controller/Controller 2412|Redovisningskonsult/Accounting consultant 3313|Redovisningsekonom/Accountant 3313|Ekonomiassistent/Accounting assistant 4111|Revisor/Auditor 2411|Revisorsassistent/Audit assistant 2411|Finansanalytiker/Financial analyst 2413|Investmentbankir/Investment banker 2413|Lönekonsult/Payroll consultant 4112|Försäkringsadministratör/Insurance administrator 3353|Bankrådgivare/Bank adviser 3312|Ekonomichef/Finance manager 1212|Försäkringsrådgivare/Insurance adviser 3321|Aktuarie/Actuary 2121|Nationalekonom/Macroeconomist 2415|Skattejurist/Tax lawyer 2614|Riskanalytiker/Risk analyst|KYC-analytiker/KYC analyst|Skadereglerare/Claims adjuster 3314|Kredithandläggare/Credit officer 3312|Elhandlare/Energy trader|Företagsrådgivare/Business adviser|Kvantanalytiker/Quantitative analyst|Internrevisor/Internal auditor 2411|Kapitalförvaltare/Asset manager 2414|Skattekonsult/Tax consultant 2411|Finansspecialist/Finance specialist",
  healthcare:
    "Sjuksköterska/Nurse 2221|Ambulanssjuksköterska/Ambulance nurse 2226|Intensivvårdssjuksköterska/Intensive care nurse 2228|Specialistsjuksköterska/Specialist nurse 2239|Barnmorska/Midwife 2222|Distriktssköterska/District nurse 2224|Undersköterska/Assistant nurse 5323|Vårdbiträde/Care assistant 5330|Läkare/Doctor 2219|AT-läkare/Foundation doctor 2213|ST-läkare/Resident doctor 2212|Specialistläkare/Specialist doctor 2211|Fysioterapeut/Physiotherapist 2272|Arbetsterapeut/Occupational therapist 2273|Psykolog/Psychologist 2241|Tandläkare/Dentist 2260|Tandhygienist/Dental hygienist 3250|Apotekare/Pharmacist 2281|Receptarie/Dispensing pharmacist 3213|Dietist/Dietitian 2282|Logoped/Speech therapist 2283|Sjukhusfysiker/Hospital physicist 2111|Biomedicinsk analytiker/Biomedical scientist 3212|Steriltekniker/Sterile services technician 5349|Optiker/Optician 2284|Veterinär/Veterinarian 2250|Skötare/Psychiatric care worker 5341|Medicinsk sekreterare/Medical secretary 4117|Tandsköterska/Dental nurse 5350|Röntgensjuksköterska/Radiographer 2235|Operationssjuksköterska/Theatre nurse 2231|Anestesisjuksköterska/Nurse anaesthetist 2223|Ergonom/Ergonomist|Dosplanerare/Dosimetrist|Egenvårdsrådgivare/Self-care adviser|Massör/Massage therapist 5143|Vaccinatör/Vaccinator|Läkemedelstekniker/Pharmacy technician 5227",
  education:
    "Lärare/Teacher 2341|Gymnasielärare/Upper secondary teacher 2330|Yrkeslärare/Vocational teacher 2320|Förskollärare/Preschool teacher 2343|Barnskötare/Childcare worker 5311|Fritidspedagog/After-school teacher 2342|Lärarvikarie/Substitute teacher|Förskolevikarie/Preschool substitute|Elevassistent/Pupil assistant 5312|Kulturskolelärare/Arts school teacher|Speciallärare/Special needs teacher 2351|Rektor/Headteacher 1412|Universitetslektor/Senior lecturer 2312|Professor/Professor 2311|Doktorand/PhD student 2314|Trafiklärare/Driving instructor 3441|Studievägledare/Study counsellor 2352|Biträdande rektor/Deputy headteacher|Utbildningsledare/Training manager|Instruktör/Instructor 3449|Musiklärare/Music teacher",
  sales:
    "Säljare/Salesperson 3322|IT-säljare/IT salesperson 3322|Key account manager/Key account manager 3322|Säljingenjör/Sales engineer 3322|Bilsäljare/Car salesperson 5223|Telefonförsäljare/Telemarketer 5242|Försäljningschef/Sales manager 1252|Customer success manager/Customer success manager 3322|Läkemedelssäljare/Pharmaceutical sales representative 3322|Kundtjänstmedarbetare/Customer service agent 4222|Fastighetsmäklare/Estate agent 3334",
  marketing:
    "Marknadsförare/Marketer 2431|Kommunikatör/Communications officer 2432|Journalist/Journalist 2642|Marknadschef/Marketing manager 1252|Grafiker/Graphics artist 2172|Merchandiser/Merchandiser|Redaktör/Editor 2642|Översättare/Translator 2643|Art director/Art director|Illustratör/Illustrator 2172|Skribent/Writer 2642|Annonsspecialist/Advertising specialist 2431",
  hr: "HR-specialist/HR specialist 2423|Rekryterare/Recruiter 2423|HR-chef/HR manager 1222|Löneadministratör/Payroll administrator 4112|Konsultchef/Consultant manager|Arbetsmiljösamordnare/Work environment coordinator",
  legal: "Jurist/Lawyer 2614|Advokat/Attorney 2611|Complianceansvarig/Compliance officer 2614|Åklagare/Prosecutor 2613|Domare/Judge 2612|Patentombud/Patent attorney|Juridisk rådgivare/Legal adviser 2619",
  management:
    "VD/CEO 1120|Verksamhetschef/Operations manager|Servicechef/Service manager|Verkstadschef/Workshop manager|Teamledare/Team leader|Supply chain-chef/Supply chain manager 1322|Utvecklingschef/Head of development 1332|Managementkonsult/Management consultant 2421|Projektchef/Senior project manager|Programledare/Programme manager|Avdelningschef/Head of department|Produktchef/Product manager 1252|Mellanchef/Middle manager|Gruppchef/Group manager|Tjänsteman/White-collar worker|Lagerchef/Warehouse manager|Landschef/Country manager|Affärsutvecklare/Business development manager|Affärsområdeschef/Business area manager|Projektkoordinator/Project coordinator|Hotellchef/Hotel manager 1712|Kasinochef/Casino manager|Driftchef/Head of operations|Logistikchef/Logistics manager 1322|Skiftledare/Shift leader|Strateg/Strategist|Säkerhetschef/Head of security",
  design: "UX-designer/UX designer 2173|Produktdesigner/Product designer 2171|Grafisk formgivare/Graphic designer 2172|Arkitekt/Architect 2161|Fotograf/Photographer 3431",
  construction:
    "Elektriker/Electrician 7411|Elmontör/Electrical fitter 7413|Snickare/Carpenter 7111|Murare/Bricklayer 7112|Målare/Painter 7131|Takläggare/Roofer 7121|Rörmokare/Plumber 7125|Ventilationsmontör/Ventilation fitter 7213|Kyltekniker/Refrigeration technician 7126|Hisstekniker/Lift technician 7411|Anläggare/Groundworker 7114|Bantekniker/Railway track technician 7114|Reliningstekniker/Pipe relining technician 7125|Saneringstekniker/Decontamination technician 7134|Ställningsbyggare/Scaffolder 7116|Platschef/Site manager 3121|Arbetsledare/Site supervisor 3121|Byggkalkylator/Construction estimator 3112|Projektledare bygg/Construction project manager 3112|Plåtslagare/Sheet metal worker 7213|Betongarbetare/Concrete worker 7113|Golvläggare/Floor layer 7122|Maskinförare/Heavy equipment operator 8342|Hantverkare/Tradesperson|Beläggningsarbetare/Paving worker 7114|Brandtekniker/Fire safety technician|Byggingenjör/Construction engineer 3112|Fibertekniker/Fibre technician|Solcellsmontör/Solar panel installer 7411|Plattsättare/Tiler 7112|Sotare/Chimney sweep 7133|Larmtekniker/Alarm technician|Grävmaskinist/Excavator operator 8342|Byggledare/Construction manager 3121|Byggchef/Head of construction 1362|Rivningsarbetare/Demolition worker 7119|Glasmästare/Glazier 7124|Stenhuggare/Stonemason 8116|Byggnadsarbetare/Construction worker 7119|Järnvägstekniker/Railway technician|Kranförare/Crane operator 8343|Bergsprängare/Rock blaster 8115|Sprinklermontör/Sprinkler fitter 7125|Svagströmstekniker/Low-voltage technician|Anläggningsdykare/Commercial diver 7115|Läcksökare/Leak detection technician|Skadetekniker/Damage restoration technician",
  manufacturing:
    "Processoperatör/Process operator|Maskinoperatör/Machine operator|CNC-operatör/CNC operator 7223|Svetsare/Welder 7212|Smed/Metalworker 7221|Montör/Fitter|Fordonsmontör/Vehicle assembler 8211|Fabriksarbetare/Factory worker 9320|Produktionstekniker/Production technician 3111|Produktionsledare/Production supervisor 3122|Produktionschef/Production manager 1372|Fabrikschef/Factory manager 1371|Industrielektriker/Industrial electrician 7412|Industrimekaniker/Industrial mechanic 7233|Underhållstekniker/Maintenance technician 7233|Mekaniker/Mechanic 7233|Provberedare/Sample preparer|Sågverksarbetare/Sawmill worker 8173|Slaktare/Butcher 7611|Bagare/Baker 7612|Gruvarbetare/Miner 8111|Kvalitetskontrollant/Quality inspector|Tryckare/Printer 7322|Livsmedelsarbetare/Food production worker|Verktygsmakare/Toolmaker 7222|Bryggare/Brewer|Mejeriarbetare/Dairy worker 8162|Offshorearbetare/Offshore worker|Kvalitetsansvarig/Quality manager|Produktionsplanerare/Production planner|Båtmontör/Boat builder|Elektronikreparatör/Electronics repairer 7420|Sömmerska/Seamstress 7532|Varvsarbetare/Shipyard worker|Laseroperatör/Laser operator 7223|Kantpressare/Press brake operator 7223",
  transport:
    "Lastbilschaufför/Lorry driver 8332|Bussförare/Bus driver 8331|Lokförare/Train driver 8311|Taxiförare/Taxi driver 8321|Budbilsförare/Delivery driver 8329|Lagerarbetare/Warehouse worker 4322|Terminalarbetare/Terminal worker 4322|Truckförare/Forklift driver 8344|Brevbärare/Postal worker 4420|Matbud/Food courier|Bilmekaniker/Car mechanic 7231|Fordonsmekaniker/Vehicle mechanic 7231|Däckmontör/Tyre fitter 7231|Bärgare/Tow truck driver|Flygtekniker/Aircraft technician 3155|Flygmekaniker/Aircraft mechanic 7232|Flygplatsarbetare/Airport worker 9332|Hamnarbetare/Dock worker 9331|Speditör/Freight forwarder 3331|Trafikledare/Traffic controller 4323|Transportledare/Transport manager 4323|Signaltekniker/Signal technician 7420|Eltekniker järnväg/Railway electrical technician 7413|Fartygsbefäl/Ship's officer 3152|Maskinbefäl/Ship's engineer 3151|Pilot/Pilot 3153|Tågvärd/Train attendant 5112|Tågstädare/Train cleaner 9120|Kabinpersonal/Cabin crew 5111|Åkare/Haulier|Flygledare/Air traffic controller 3154|Logistiker/Logistics specialist|Renhållningsarbetare/Refuse collector 9610|Matros/Seaman 8350|Flyttarbetare/Mover 9332|Spårvagnsförare/Tram driver 8331|Bilplåtslagare/Car body repairer|Tågtekniker/Train technician|Billackerare/Car painter 7132|Slamsugare/Vacuum truck operator|Logistikkoordinator/Logistics coordinator 4323",
  retail:
    "Butikssäljare/Shop assistant 5222|Avdelningsansvarig butik/Shop department manager 5221|Butikschef/Shop manager 1732|Bensinstationsbiträde/Petrol station attendant 5225|Kassör/Cashier 5230|Inköpare/Buyer 3323|Orderadministratör/Order administrator 4115|Inköpschef/Purchasing manager 1322|Florist/Florist|Optikerassistent/Optical assistant 5224|Köksplanerare/Kitchen planner",
  hospitality:
    "Kock/Cook 5120|Souschef/Sous chef 3451|Kökschef/Head chef 1722|Köksbiträde/Kitchen assistant 9412|Restaurangbiträde/Restaurant assistant 9412|Cafébiträde/Café assistant 9413|Servitör/Waiter 5131|Bartender/Bartender 5132|Restaurangchef/Restaurant manager 1722|Receptionist/Receptionist 4224|Croupier/Croupier 4211|Pistmaskinsförare/Piste machine driver|Barista/Barista|Måltidsbiträde/Meal services assistant 9412|Resesäljare/Travel agent 4221|Diskare/Dishwasher 9412|Guide/Guide 5113",
  public_safety:
    "Polis/Police officer 3360|Brandman/Firefighter 5411|Väktare/Security guard 5413|Skyddsvakt/Protective security guard 5413|Ordningsvakt/Public order guard 5413|Kriminalvårdare/Prison officer 5412|Arrestvakt/Custody officer 5419|Officer/Military officer 0110|Specialistofficer/Specialist officer 0210|Soldat/Soldier 0310|Värnpliktig/Conscript|Vakthavande befäl/Duty commander|Tulltjänsteman/Customs officer 3351|Larmoperatör/Emergency operator 5414|Säkerhetssamordnare/Security coordinator|Badvakt/Lifeguard",
  social_work:
    "Socialsekreterare/Social worker 2661|Socionom/Social work graduate|Kurator/Counsellor 2662|Biståndshandläggare/Care needs assessor 2663|Behandlingsassistent/Treatment assistant 3411|Stödassistent/Support assistant 5342|Personlig assistent/Personal assistant 5343|Fritidsledare/Youth recreation leader 3423|Enhetschef omsorg/Care unit manager 1522|Socialpedagog/Social pedagogue 3411|Familjebehandlare/Family therapist",
  administration:
    "Handläggare/Case officer 3359|Utredare/Investigator 2422|Verksamhetsutvecklare/Business developer 2421|Förvaltningsledare/Administration manager|Upphandlare/Procurement officer 3323|Administratör/Administrator 4119|Arkivarie/Archivist 2622|Bibliotekarie/Librarian 2622|Miljöinspektör/Environmental inspector 2182|Skattehandläggare/Tax officer 3352|Arbetsförmedlare/Employment officer 3333|Samhällsplanerare/Urban planner 2163|Politiker/Politician 1111|Koordinator/Coordinator|Telefonist/Telephone operator 4223|Chefsassistent/Executive assistant 3343|Biblioteksassistent/Library assistant 4410",
  science: "Laboratorieingenjör/Laboratory engineer 3215|Forskare/Researcher|Kemist/Chemist 2113|Biolog/Biologist|Statistiker/Statistician 2122|Laboratorietekniker/Laboratory technician|Laborant/Laboratory assistant",
  real_estate: "Fastighetsskötare/Property caretaker 5152|Fastighetsförvaltare/Property manager 3335|Fastighetskoordinator/Property coordinator 3335|Vaktmästare/Janitor 9622|Fastighetstekniker/Property technician 5152|Facility manager/Facility manager",
  agriculture: "Arborist/Arborist|Skogsarbetare/Forestry worker 6210|Lantbrukare/Farmer|Trädgårdsarbetare/Gardener 6113|Djurskötare/Animal keeper 6129|Skogsförvaltare/Forest manager 1380|Skogsmaskinförare/Forestry machine operator 8341",
  other:
    "Städare/Cleaner 9111|Eventtekniker/Event technician 3522|Musiker/Musician 2652|Körledare/Choir leader 2652|Tennistränare/Tennis coach 3422|Gruppträningsinstruktör/Group fitness instructor 3422|Krematorietekniker/Crematorium technician 5161|Frisör/Hairdresser 5141|Präst/Priest 2671|Tränare/Coach 3422|Konsult/Consultant|Egenföretagare/Business owner|Ljudtekniker/Sound engineer 3522|Ljuddesigner/Sound designer|Diversearbetare/Odd-job worker|Kulturarbetare/Culture worker|Organist/Organist|Tatuerare/Tattoo artist|Kyrkogårdsarbetare/Cemetery worker 5161|Artist/Performing artist|AV-tekniker/AV technician 3522|Ljusdesigner/Lighting designer|Filmfotograf/Cinematographer",
}

const OTHER_NAMES: Record<string, string> = {
  Affärsutvecklare: "Strategiutvecklare",
  Instruktör: "Teknisk instruktör|Utbildningskonsult",
  Universitetslektor: "Universitetslärare",
  Vårdbiträde: "Omsorgsassistent",
  Guide: "Fiskeguide",
  Slamsugare: "Slamsugningsoperatör",
  Bilplåtslagare: "Bilskadereparatör",
  Svetsare: "Spårsvetsare",
  "Medicinteknisk ingenjör": "Medicintekniker",
  Patentombud: "Patentkonsult",
  Miljökonsult: "Klimatkonsult",
  Trafikplanerare: "Trafikingenjör",
  Skogsingenjör: "Skogsbruksingenjör",
  Orderadministratör: "Orderhandläggare|Orderläggare",
  Skiftledare: "Skiftchef|Underhållsledare",
  Platschef: "Arbetschef",
  "Grafisk formgivare": "Designkonsult",
  Försäkringsadministratör: "Försäkringstjänsteman",
  Ekonomichef: "Ekonomiansvarig",
  Controller: "Business controller|Financial controller",
  Automationsingenjör: "Robotingenjör",
  Mjukvaruutvecklare: "Systemutvecklare|Programmerare|Mjukvaruingenjör|Fullstackutvecklare|Backendutvecklare|Frontendutvecklare|Software engineer|Utvecklare|Apputvecklare|Inbyggda system-utvecklare|Data warehouse-utvecklare|PLC-programmerare|Technical Artist|Systemvetare|Mjukvaruarkitekt|Maskininlärningsingenjör",
  "IT-säkerhetsspecialist": "Cybersäkerhetsspecialist|Cybersäkerhetsrådgivare|Informationssäkerhetsspecialist|Penetrationstestare|IT-säkerhetskonsult|IT-säkerhetsingenjör|IT-säkerhetsarkitekt|SOC-analytiker",
  "IT-tekniker": "IT-supporttekniker|IT-ansvarig|IT-support|IT-koordinator|Infrastrukturtekniker|Kommunikationstekniker",
  Dataanalytiker: "Data scientist|BI-utvecklare|Analytiker|Data engineer|Dataingenjör (data)|Webbanalytiker|Affärsanalytiker",
  "IT-konsult": "IT-företagare|AI-konsult|IT-konsultchef",
  Mekaniker: "Underhållsmekaniker|Fältmekaniker|Reparatör|Underhållsberedare|Tågmekaniker",
  Industrimekaniker: "Fältmekaniker industri",
  Fabriksarbetare: "Industriarbetare|Produktionsmedarbetare|Paketeringsoperatör|Metallarbetare|Operatör",
  Taxiförare: "Taxichaufför",
  Rörmokare: "Rörläggare|Rörmontör|VVS-montör",
  Gruvarbetare: "Bergarbetare|Gruvtruckförare",
  Smed: "Smidestekniker",
  Städare: "Hemstädare|Lokalvårdare",
  Tågstädare: "Tågstädare",
  Läkemedelssäljare: "Läkemedelskonsulent",
  Specialistläkare: "Distriktsläkare|Kirurg|Överläkare",
  Konstruktör: "Maskinkonstruktör|Mekanikkonstruktör|CAD-konstruktör|Ventilationskonstruktör|Beräkningsingenjör",
  Byggkalkylator: "Kalkylator",
  Saneringstekniker: "Asbestsanerare",
  Drifttekniker: "Maskinist|Verksmaskinist|Kraftverksoperatör|Driftansvarig|Rörnätstekniker",
  Fartygsbefäl: "Befälhavare|Styrman",
  Undervattenstekniker: "AUV-tekniker",
  "Avdelningsansvarig butik": "Avdelningsansvarig",
  Elmontör: "Ställverksmontör|Distributionselektriker|Linjemontör",
  "Eltekniker järnväg": "Eltekniker",
  Flygplatsarbetare: "Bagagelastare|Rampagent|Flygplatspersonal",
  Lastbilschaufför: "Transportör|Lastbilsförare|Chaufför",
  Lönekonsult: "Lönespecialist",
  Redovisningskonsult: "Ekonomikonsult",
  Lärare: "Grundskollärare|Högstadielärare|Ämneslärare|Mellanstadielärare|Låg- och mellanstadielärare",
  "Enhetschef omsorg": "Enhetschef",
  Officer: "Yrkesofficer",
  Beläggningsarbetare: "Trafikarbetare",
  Stödassistent: "Stödpedagog|Boendestödjare|Vårdare",
  Bussförare: "Busschaufför",
  Polis: "Polisassistent|Poliskommissarie",
  Pilot: "Trafikpilot",
  "HR-specialist": "HR-generalist|HR-partner|HR Business Partner|Personalvetare|HR-konsult",
  Kommunikatör: "Informatör|Kommunikationsrådgivare",
  Marknadsförare: "Digital marknadsförare|Marknadskoordinator|Marknadsföringskonsult|Marknadskommunikatör|Marketing automation-specialist|Content manager",
  Inköpare: "Strategisk inköpare|Inköpskoordinator|IT-inköpare",
  Teknikchef: "CTO|Utvecklingschef IT|Teknisk chef",
  Säljare: "Företagssäljare|Account manager|B2B-säljare|Innesäljare|Utesäljare|Fältsäljare|Exportsäljare|Butikskonsult|Kundansvarig|Produktspecialist|Eftermarknadsansvarig",
  Butikssäljare: "Butiksmedarbetare|Butiksbiträde|Butiksanställd|Säljare i butik",
  Kundtjänstmedarbetare: "Kundservicemedarbetare|Kundtjänst|Servicemedarbetare|Kundkoordinator",
  Lagerarbetare: "Lagermedarbetare|Orderplockare|Distributör",
  Undersköterska: "Undersköterska natt",
  Underhållstekniker: "Servicetekniker industri",
  Investmentbankir: "Investment banker|Investmentbanker",
  Forskare: "Postdoktor|Postdoc",
  Jurist: "Bolagsjurist|Biträdande jurist|Förvaltningsjurist",
  Kriminalvårdare: "Kriminalvårdstjänsteman",
  "Personlig assistent": "Assistent",
  Lärarvikarie: "Vikarie|Lärarassistent",
  Soldat: "Militär|Gruppbefäl",
  Matbud: "Matleverantör|Cykelbud",
  Tränare: "Personlig tränare|Fotbollstränare",
  "IT-specialist": "Systemspecialist|IT-strateg|IT-analytiker|Teknisk specialist|IT-samordnare|Digital konsult|Digitaliseringskonsult|CRM-administratör|Teknikkonsult",
  "IT-förvaltare": "Systemförvaltare|Systemägare",
  Testare: "Testledare|Mjukvarutestare|QA-konsult|Testingenjör|Speltestare",
  Nätverkstekniker: "Nätverksingenjör",
  "IT-arkitekt": "Nätverksarkitekt|Molnarkitekt|API-arkitekt|Systemarkitekt",
  "DevOps-ingenjör": "Site Reliability Engineer|Driftsäkerhetsingenjör",
  Systemadministratör: "Databasadministratör",
  "IT-chef": "BI-chef|IT-säkerhetschef",
  "UX-designer": "UI-designer|Interaktionsdesigner|Designer|Designchef",
  Grafiker: "3D-grafiker|3D-artist",
  Supporttekniker: "Supportansvarig",
  Elektronikutvecklare: "Hårdvaruingenjör|Elektronikingenjör|Hårdvaruutvecklare",
  Elingenjör: "Elektroingenjör",
  Elkraftsingenjör: "Elkraftingenjör",
  Byggnadskonstruktör: "Brokonstruktör",
  Byggingenjör: "Byggnadsingenjör|Anläggningsingenjör|Anläggningskonsult|Projekteringsledare|Entreprenadingenjör|Mättekniker",
  Produktionstekniker: "Produktionsingenjör",
  Driftingenjör: "Driftsättningsingenjör|Driftsättare",
  Vindkraftstekniker: "Vindkrafttekniker",
  Energiingenjör: "Energikonsult",
  Kvalitetsingenjör: "Kvalitetsspecialist|Kvalitetsanalytiker",
  "Teknisk expert": "Teknisk konsult|Teknisk ledare",
  Besiktningsingenjör: "Besiktningsman",
  Ingenjör: "Logistikingenjör",
  Projektkoordinator: "Projektadministratör",
  Bankrådgivare: "Banktjänsteman|Valutasäljare",
  Läkare: "Underläkare",
  Djurskötare: "Djurvårdare|Hunddagispersonal",
  Kurator: "Skolkurator",
  Rektor: "Skolledare",
  Utbildningsledare: "Utbildningsadministratör",
  Rekryterare: "Rekryteringskonsult|Rekryteringsassistent",
  Säljingenjör: "Försäljningsingenjör|Teknisk säljare",
  Försäljningschef: "Försäljningsledare",
  Mellanchef: "Chef",
  Teamledare: "Gruppledare|Lagledare|Serviceledare|IT-teamledare",
  Utvecklingschef: "FoU-chef",
  Verksamhetschef: "Operativ chef|Kundtjänstchef",
  Egenföretagare: "Företagare|Butiksägare",
  Handläggare: "Statstjänsteman|Passhandläggare|Arbetsmarknadskonsulent|Rättighetsansvarig",
  Administratör: "Kontorsarbetare|Kontorsservicemedarbetare|Sortimentsadministratör|Kontorist|Sekreterare|Supply chain-administratör",
  Tjänsteman: "Mood manager|Specialist inom läkemedel",
  Tekniker: "Skidservicetekniker",
  Koordinator: "Intendent|Assistanskoordinator|Internationell koordinator",
  Elektriker: "Serviceelektriker",
  Larmtekniker: "Säkerhetstekniker",
  Ventilationsmontör: "Ventilationstekniker|Byggnadsplåtslagare",
  Maskinförare: "Anläggningsmaskinförare|Traktorförare",
  Anläggare: "Anläggningsarbetare|Grundläggningsarbetare|Vägarbetare",
  Hisstekniker: "Liftmekaniker",
  Sågverksarbetare: "Sågverksoperatör",
  "CNC-operatör": "CNC-programmerare|Fräsare|Robotoperatör|Maskinställare",
  Slaktare: "Charkuterist",
  Produktionsledare: "Produktionsansvarig",
  Fordonsmekaniker: "Fordonstekniker|Fordonselektriker|Lastbilsmekaniker",
  Tågvärd: "Tågpersonal|Stationsvärd",
  Hamnarbetare: "Stuveriarbetare|Hamnoperatör",
  Matros: "Lättmatros|Jungman|Sjöman",
  Renhållningsarbetare: "Återvinningsarbetare|Renhållningschaufför",
  Transportledare: "Specialtransportledare|Fartygsplanerare",
  Lagerchef: "Lageransvarig",
  Receptionist: "Nattportier",
  Pistmaskinsförare: "Pistmaskinförare",
  Restaurangbiträde: "Snabbmatsbiträde|Snabbmatsmedarbetare",
  Inköpschef: "Inköps- och logistikchef",
  Väktare: "Säkerhetskontrollant",
  Badvakt: "Slangvakt",
  Fritidsledare: "Fritidsgårdsföreståndare",
  Fastighetstekniker: "Teknisk förvaltare|Fixare",
  Fastighetsförvaltare: "Fastighetssamordnare",
}

const readJob = (field: Field, entry: string): [string, Job][] => {
  const parts = entry.match(/^(?<title>.+?)\/(?<english>.+?)(?: (?<ssyk>\d{4}))?$/)?.groups
  return parts ? [[parts.title, { field, ssyk: parts.ssyk ?? null, english: parts.english }]] : []
}

const SCB_TITLES: Partial<Record<Field, string>> = {
  it: "IT-chef, nivå 1/Head of IT, level 1 1311",
  engineering:
    "Chef inom arkitekt- och ingenjörsverksamhet, nivå 1/Architecture and engineering manager, level 1 1341|Chef inom arkitekt- och ingenjörsverksamhet, nivå 2/Architecture and engineering manager, level 2 1342|Forsknings- och utvecklingschef, nivå 1/Head of research and development, level 1 1331|Civilingenjör logistik och produktionsplanering/Logistics and production planning engineer 2141|Civilingenjör gruvteknik och metallurgi/Mining and metallurgy engineer 2146|Civilingenjör, övriga/Graduate engineer, other 2149|Arbetsmiljöingenjör/Occupational health engineer 2181|Kemitekniker/Chemical engineering technician 3115|Gruv- och metallurgitekniker/Mining and metallurgy technician 3116|GIS-ingenjör/GIS engineer 3117|Lantmätare/Land surveyor 2164",
  finance:
    "Ekonomi- och finanschef, nivå 1/Finance manager, level 1 1211|Chef inom bank, finans och försäkring, nivå 1/Banking and insurance manager, level 1 1611|Chef inom bank, finans och försäkring, nivå 2/Banking and insurance manager, level 2 1612|Finansmäklare/Finance broker 3311|Backofficehandläggare/Back office officer 4113|Inkasserare/Debt collector 4212",
  healthcare:
    "Klinikchef, nivå 1/Head of clinic, level 1 1511|Avdelningschef inom sjukvård, nivå 2/Healthcare unit manager, level 2 1512|Farmakolog/Pharmacologist 2133|Psykiatrisjuksköterska/Psychiatric nurse 2225|Geriatriksjuksköterska/Geriatric nurse 2227|Barnsjuksköterska/Paediatric nurse 2232|Skolsköterska/School nurse 2233|Företagssköterska/Occupational health nurse 2234|Psykoterapeut/Psychotherapist 2242|Naprapat och kiropraktor/Naprapath and chiropractor 2271|Specialist inom hälso- och sjukvård, övriga/Health specialist, other 2289|Tandtekniker och ortopedingenjör/Dental technician and orthopaedic engineer 3214|Terapeut inom alternativmedicin/Alternative medicine therapist 3230|Djursjukskötare/Veterinary nurse 3240|Undersköterska, hemtjänst och äldreboende/Assistant nurse, home and elderly care 5321|Undersköterska, habilitering/Assistant nurse, habilitation 5322|Undersköterska, mottagning/Assistant nurse, outpatient clinic 5324|Barnsköterska/Children's nurse 5325|Ambulanssjukvårdare/Ambulance care assistant 5326",
  education:
    "Skolchef, nivå 1/Head of schools, level 1 1411|Förskolechef, nivå 1/Head of preschools, level 1 1421|Förskolerektor/Preschool headteacher 1422|Chef inom utbildning, övriga, nivå 1/Education manager, other, level 1 1491|Chef inom utbildning, övriga, nivå 2/Education manager, other, level 2 1492|Forskarassistent/Research assistant 2313|Universitets- och högskollärare, övriga/University teacher, other 2319|Pedagog, övriga/Teaching specialist, other 2359|Skolassistent/School assistant 4116",
  sales: "Försäljnings- och marknadschef, nivå 1/Sales and marketing manager, level 1 1251|Ordersamordnare/Order coordinator 3324|Eventsäljare/Event salesperson 5241|Marknads- och försäljningsassistent/Marketing and sales assistant 4114",
  marketing: "Kommunikationschef, nivå 1/Head of communications, level 1 1241|Kommunikationschef, nivå 2/Head of communications, level 2 1242|Marknadsundersökare/Market researcher 4226|Reklamutdelare och tidningsbud/Leaflet and newspaper distributor 9621",
  hr: "HR-chef, nivå 1/Head of HR, level 1 1221",
  legal: "Förvaltningsjurist/Administrative lawyer 2615|Domstolssekreterare/Court secretary 3342",
  management:
    "Kommundirektör/Municipal chief executive 1112|Chefstjänsteman i intresseorganisation/Senior official in an interest organisation 1113|Förvaltnings- och planeringschef/Administration and planning manager 1230|Administrations- och servicechef, nivå 1/Administrative services manager, level 1 1291|Administrations- och servicechef, nivå 2/Administrative services manager, level 2 1292|Inköps- och logistikchef, nivå 1/Purchasing and logistics manager, level 1 1321|Chef inom trossamfund/Leader in a faith community 1540|Chef inom samhällsservice, övriga, nivå 1/Community services manager, other, level 1 1591|Chef inom samhällsservice, övriga, nivå 2/Community services manager, other, level 2 1592|Chef inom servicenäring, övriga, nivå 1/Service industry manager, other, level 1 1791|Chef inom servicenäring, övriga, nivå 2/Service industry manager, other, level 2 1792",
  design: "Landskapsarkitekt/Landscape architect 2162|Designer, övriga/Designer, other 2179|Inredare och scenograf/Interior decorator and set designer 3432|Bild- och sändningstekniker/Broadcast technician 3521",
  construction: "Driftchef inom bygg och gruva, nivå 1/Construction and mining manager, level 1 1361|Isoleringsmontör/Insulation fitter 7123|Brunnsborrare/Well driller 8113|Grovarbetare/Construction labourer 9310",
  manufacturing:
    "Gjutare/Foundry worker 7211|Tunnplåtslagare/Sheet metal worker 7214|Stålkonstruktionsmontör/Structural steel fitter 7215|Slipare/Grinder 7224|Finmekaniker/Precision mechanic 7311|Guld- och silversmed/Goldsmith and silversmith 7312|Konsthantverkare/Craftsperson 7319|Prepresstekniker/Prepress technician 7321|Bokbindare/Bookbinder 7323|Ytbehandlare, trä/Wood finisher 7521|Möbelsnickare/Cabinet maker 7522|Maskinsnickare/Woodworking machinist 7523|Skräddare/Tailor 7531|Tapetserare/Upholsterer 7533|Skomakare/Shoemaker 7534|Kvalitetsbedömare, livsmedel/Food quality assessor 7613|Livsmedelsförädlare/Food processor 7619|Processoperatör, malm/Ore processing operator 8112|Maskinoperatör, betong och sten/Concrete and stone machine operator 8114|Maskinoperatör, ytbehandling/Surface treatment machine operator 8121|Valsverksoperatör/Rolling mill operator 8122|Processoperatör, stål/Steel process operator 8129|Maskinoperatör, läkemedel/Pharmaceutical machine operator 8131|Maskinoperatör, kemi/Chemical machine operator 8132|Maskinoperatör, gummi/Rubber machine operator 8141|Maskinoperatör, plast/Plastics machine operator 8142|Maskinoperatör, pappersvaror/Paper products machine operator 8143|Tvätterioperatör/Laundry machine operator 8151|Maskinoperatör, textil/Textile machine operator 8159|Maskinoperatör, kött och fisk/Meat and fish machine operator 8161|Maskinoperatör, bageri/Bakery machine operator 8163|Maskinoperatör, livsmedel/Food machine operator 8169|Processoperatör, pappersmassa/Pulp process operator 8171|Processoperatör, papper/Paper process operator 8172|Maskinoperatör, träytor/Wood surface machine operator 8174|Maskinoperatör, packning/Packing machine operator 8181|Processoperatör, övriga/Process operator, other 8189|Processövervakare, kemi/Chemical process controller 8192|Processövervakare, metall/Metal process controller 8193|Processövervakare, övriga/Process controller, other 8199|Elektronikmontör/Electronics assembler 8212|Montör, metall och plast/Metal and plastics assembler 8213|Montör, trä/Wood products assembler 8214|Montör, övriga/Assembler, other 8219",
  transport: "Arbetsledare inom lager/Warehouse supervisor 4321|Bangårdspersonal/Rail yard worker 8312",
  retail: "Handelschef, nivå 1/Retail manager, level 1 1731|Uthyrare/Rental clerk 5226|Torghandlare/Market trader 9520",
  hospitality: "Hotellchef, nivå 1/Hotel manager, level 1 1711|Restaurangchef, nivå 1/Restaurant manager, level 1 1721|Storhushållsföreståndare/Catering supervisor 3452|Evenemangs- och reseproducent/Event and travel producer 3332|Husfru och städledare/Housekeeping supervisor 5151|Pizzabagare/Pizza maker 9411",
  public_safety: "Säkerhetsinspektör/Safety inspector 3354",
  social_work: "Avdelningschef inom socialt arbete, nivå 1/Social work manager, level 1 1521|Avdelningschef inom äldreomsorg, nivå 1/Elderly care manager, level 1 1531|Enhetschef inom äldreomsorg/Elderly care unit manager 1532|Yrken inom socialt arbete, övriga/Social work, other 2669",
  administration: "Gruppledare för kontorspersonal/Office supervisor 3341|Kontorsreceptionist/Office receptionist 4225|Förtroendevald/Elected representative 4430",
  science: "Meteorolog/Meteorologist 2112|Molekylärbiolog/Molecular biologist 2131|Växt- och djurbiolog/Botanist and zoologist 2132|Arkeolog/Archaeologist 2623",
  real_estate: "Fastighetschef, nivå 1/Property manager, level 1 1351|Fastighetschef, nivå 2/Property manager, level 2 1352",
  agriculture:
    "Lantbruksrådgivare/Agricultural adviser 2134|Odlare, jordbruk och frukt/Crop and fruit grower 6111|Trädgårdsodlare/Horticultural grower 6112|Djurskötare, lantbruk/Livestock worker 6121|Djurskötare, sällskapsdjur/Pet animal carer 6122|Jordbrukare, blandad drift/Mixed farmer 6130|Fiskodlare/Fish farmer 6221|Fiskare/Fisher 6222|Bärplockare och plantör/Berry picker and planter 9210",
  other:
    "Chef inom sport och fritid, nivå 1/Sports and leisure manager, level 1 1741|Chef inom sport och fritid, nivå 2/Sports and leisure manager, level 2 1742|Museiintendent/Museum curator 2621|Författare/Author 2641|Bildkonstnär/Visual artist 2651|Dansare och koreograf/Dancer and choreographer 2653|Regissör och producent/Director and producer 2654|Skådespelare/Actor 2655|Diakon/Deacon 2672|Förmedlare, övriga/Agent, other 3339|Pastor/Pastor 3412|Idrottsutövare/Professional athlete 3421|Friskvårdskonsulent/Wellness consultant 3424|Inspicient/Stage manager 3433|Yrken inom kultur och underhållning, övriga/Culture and entertainment, other 3439|Hudterapeut/Skin therapist 5142|Fotterapeut/Podiatrist 5144|Skönhets- och kroppsterapeut/Beauty and body therapist 5149|Servicepersonal, övriga/Service worker, other 5169|Hemservicepersonal/Home service worker 9119|Servicearbetare, övriga/Service labourer, other 9629",
}

const jobs = [TITLES, SCB_TITLES].flatMap((titles) => (Object.entries(titles) as [Field, string][]).flatMap(([field, list]) => list.split("|").flatMap((entry) => readJob(field, entry))))

const known = new Map([...jobs.map(([title]) => [title, title]), ...Object.entries(OTHER_NAMES).flatMap(([title, names]) => names.split("|").map((name) => [name, title]))].map(([name, title]) => [name.toLowerCase(), title]))

export const JOBS: Record<string, Job> = Object.fromEntries(jobs)

export const canonicalTitle = (title: string) => known.get(title.trim().toLowerCase()) ?? title.trim()
