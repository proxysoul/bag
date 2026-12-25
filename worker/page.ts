import { render } from 'app-html'
import { readAddress, writeAddress } from '@/data/address'
import { answerOf, rateOf } from '@/data/answer'
import { cardOf } from '@/data/card-address'
import { catalogOf, topicOf, withAdded } from '@/data/catalog'
import { KRONA, type Wire } from '@/data/types'
import { moneyIn } from '@/lib/format'
import { type Language, splitPath, strings } from '@/strings'
import { added } from './added'
import { homeCurrency } from './home'
import { salaries } from './salaries'
import { squeeze } from './squeeze'

export async function page(request: Request, env: Env) {
  const { origin, pathname, search } = new URL(request.url)
  const { language: asked, path } = splitPath(pathname)
  const language = asked ?? preferred(request)
  const text = strings[language]
  const [shell, { wire: known, details }] = await Promise.all([env.ASSETS.fetch(new URL('/', origin)), salaries.read(env.DB)])
  const base = catalogOf(known, text)
  const topic = topicOf(path, base)
  const home = homeCurrency(request, known.rates)
  const view = readAddress(pathname + search, base, home)
  const wire = { ...known, home, added: view.added ? await added.read(env.DB) : null, detail: null as Wire['detail'] }
  const catalog = wire.added ? withAdded(base, wire.added) : base
  const { label, searched, pay, only, group } = answerOf(catalog, view.filters, text, (code) => details.get(code) ?? null)
  wire.detail = (group && details.get(group.code)) ?? null
  const addressIn = (spoken: Language) => writeAddress({ ...view, currency: view.currency === KRONA ? null : view.currency }, only, spoken)
  const rate = rateOf(catalog.rates, view.currency)
  const title = searched && pay ? text.pageTitle(label, moneyIn(language, view.currency, rate, 'month').full(pay * rate)) : text.title
  const tags = {
    'og:type': 'website',
    'og:site_name': text.name,
    'og:title': title,
    'og:description': text.pageLine,
    'og:url': origin + addressIn(language),
    'og:image': origin + cardOf(addressIn(language), 'wide'),
    'og:image:width': '1200',
    'og:image:height': '630',
  }

  const headers = new Headers(shell.headers)
  headers.set('vary', 'accept-language')
  headers.set('cache-control', 'private, no-cache, no-transform')
  headers.delete('etag')
  const found = topic !== null || path === '/'

  const page = new HTMLRewriter()
    .on('link[rel="stylesheet"][href^="/assets/"]', {
      element: async (element) => {
        const style = await env.ASSETS.fetch(new URL(element.getAttribute('href') ?? '', origin))
        element.replace(`<style>${await style.text()}</style>`, { html: true })
      },
    })
    .on('html', {
      element: (element) => {
        element.setAttribute('lang', language)
        element.setAttribute('data-currency', view.currency)
      },
    })
    .on('title', {
      element: (element) => {
        element.setInnerContent(title)
      },
    })
    .on('head', {
      element: (element) => {
        for (const [property, content] of Object.entries(tags)) element.append(tag('property', property, content), { html: true })
        for (const other of ['sv', 'en'] as const)
          element.append(`<link rel="alternate" hreflang="${other}" href="${safe(origin + addressIn(other))}" />`, { html: true })
        element.append(tag('name', 'description', text.pageLine), { html: true })
        element.append(tag('name', 'twitter:card', 'summary_large_image'), { html: true })
      },
    })
    .on('#root', {
      element: (element) => {
        element.setInnerContent(render(wire, pathname + search, language), { html: true })
        element.after(`<script type="application/json" id="wire">${JSON.stringify(wire).replaceAll('<', '\\u003c')}</script>`, { html: true })
      },
    })
    .transform(new Response(shell.body, { status: found ? 200 : 404, headers }))

  return squeeze(request, page)
}

const preferred = (request: Request): Language => {
  const wanted = request.headers.get('accept-language')
  return !wanted || wanted.toLowerCase().startsWith('sv') ? 'sv' : 'en'
}

const safe = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const tag = (kind: 'name' | 'property', key: string, content: string) => `<meta ${kind}="${key}" content="${safe(content)}" />`
