import { catalogOf, overviewOf, pathOf, topicOf } from '@/data/catalog'
import { kronor } from '@/lib/format'
import { joinPath, splitPath, strings, type Language } from '@/strings'
import { render } from 'app-html'
import { cardPath } from './card'
import { readSalaries } from './salaries'

export async function page(request: Request, env: Env) {
  const { origin, pathname } = new URL(request.url)
  const { language: asked, path } = splitPath(pathname)
  const language = asked ?? preferred(request)
  const text = strings[language]
  const [shell, wire] = await Promise.all([env.ASSETS.fetch(new URL('/', origin)), readSalaries(env.DB)])
  const catalog = catalogOf(wire, text)
  const topic = topicOf(path, catalog)
  const { label, summary, official } = overviewOf(topic, catalog)
  const pay = summary.count ? summary.middle : official?.middle
  const title = label && pay ? text.pageTitle(label, kronor(pay)) : text.title
  const tags = {
    'og:type': 'website',
    'og:site_name': text.name,
    'og:title': title,
    'og:description': text.pageLine,
    'og:url': origin + joinPath(language, pathOf(topic)),
    'og:image': origin + cardPath(topic, language),
    'og:image:width': '1200',
    'og:image:height': '630',
  }

  const headers = new Headers(shell.headers)
  headers.set('vary', 'accept-language')
  const found = topic !== null || path === '/'

  return new HTMLRewriter()
    .on('html', {
      element: (element) => {
        element.setAttribute('lang', language)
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
        for (const other of ['sv', 'en'] as const) element.append(`<link rel="alternate" hreflang="${other}" href="${origin + joinPath(other, pathOf(topic))}" />`, { html: true })
        element.append(tag('name', 'description', text.pageLine), { html: true })
        element.append(tag('name', 'twitter:card', 'summary_large_image'), { html: true })
      },
    })
    .on('#root', {
      element: (element) => {
        element.setInnerContent(render(wire, pathname, language), { html: true })
        element.after(`<script type="application/json" id="wire">${JSON.stringify(wire).replaceAll('<', '\\u003c')}</script>`, { html: true })
      },
    })
    .transform(new Response(shell.body, { status: found ? 200 : 404, headers }))
}

const preferred = (request: Request): Language => {
  const wanted = request.headers.get('accept-language')
  return !wanted || wanted.toLowerCase().startsWith('sv') ? 'sv' : 'en'
}

const safe = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const tag = (kind: 'name' | 'property', key: string, content: string) => `<meta ${kind}="${key}" content="${safe(content)}" />`
