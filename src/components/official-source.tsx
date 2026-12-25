const PAGE = 'https://www.scb.se/hitta-statistik/statistik-efter-amne/arbetsmarknad/loner-och-arbetskostnader/lonestrukturstatistik-hela-ekonomin/'

export const OfficialSource = ({ name }: { name: string }) => (
  <a href={PAGE} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
    {name}
  </a>
)
