import { catalogOf, overviewOf, pathOf, topicOf } from '@/data/catalog'
import { kronor } from '@/lib/format'
import { text } from '@/strings'
import { render } from 'app-html'
import { cardPath } from './card'
import { readSalaries } from './salaries'

export async function page(request: Request, env: Env) {
  const { origin, pathname } = new URL(request.url)
  const [shell, wire] = await Promise.all([env.ASSETS.fetch(new URL('/', origin)), readSalaries(env.DB)])
  const catalog = catalogOf(wire)
  const topic = topicOf(pathname, catalog)
  const { label, summary, official } = overviewOf(topic, catalog)
  const pay = summary.count ? summary.middle : official?.middle
  const title = label && pay ? text.pageTitle(label, kronor(pay)) : text.title
  const tags = {
    'og:type': 'website',
    'og:site_name': text.name,
    'og:title': title,
    'og:description': text.pageLine,
    'og:url': origin + pathOf(topic),
    'og:image': origin + cardPath(topic),
    'og:image:width': '1200',
    'og:image:height': '630',
  }

  const found = topic !== null || pathname === '/'

  return new HTMLRewriter()
    .on('title', {
      element: (element) => {
        element.setInnerContent(title)
      },
    })
    .on('head', {
      element: (element) => {
        for (const [property, content] of Object.entries(tags)) element.append(tag('property', property, content), { html: true })
        element.append(tag('name', 'description', text.pageLine), { html: true })
        element.append(tag('name', 'twitter:card', 'summary_large_image'), { html: true })
      },
    })
    .on('#root', {
      element: (element) => {
        element.setInnerContent(render(wire, pathname), { html: true })
        element.after(`<script type="application/json" id="wire">${JSON.stringify(wire).replaceAll('<', '\\u003c')}</script>`, { html: true })
      },
    })
    .transform(new Response(shell.body, { status: found ? 200 : 404, headers: shell.headers }))
}

const safe = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const tag = (kind: 'name' | 'property', key: string, content: string) => `<meta ${kind}="${key}" content="${safe(content)}" />`
