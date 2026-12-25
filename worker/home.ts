import countries from '@/data/countries.json'
import { type Currency, KRONA, type Rates } from '@/data/types'

const ROBOTS = /bot|crawl|spider|slurp|preview|externalhit|facebook|whatsapp|telegram|discord|slack|skype|embed|curl|wget|python|headless.*lighthouse/i

export function homeCurrency(request: Request, rates: Rates): Currency {
  const agent = request.headers.get('user-agent')
  if (!agent || ROBOTS.test(agent)) return KRONA
  const code = (countries as Record<string, string>)[request.headers.get('cf-ipcountry') ?? '']
  return code && code in rates ? code : KRONA
}
