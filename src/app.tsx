import { Add } from '@/components/add'
import { AddedSwitch } from '@/components/added-switch'
import { Answer } from '@/components/answer'
import { CurrencySwitch } from '@/components/currency-switch'
import { Filter } from '@/components/filters'
import { GithubLink } from '@/components/github-link'
import { Here } from '@/components/here'
import { Logo } from '@/components/logo'
import { Privacy } from '@/components/privacy'
import { Rate } from '@/components/rate'
import { SearchField } from '@/components/search-field'
import { LanguageSwitch, ThemeSwitch } from '@/components/switches'
import { Tables } from '@/components/tables'
import { Trends } from '@/components/trends'
import { Visitors } from '@/components/visitors'
import { useViewers } from '@/live/use-viewers'
import { useText } from '@/strings/language'

const filter =
  'bg-card px-3 max-lg:w-full max-lg:gap-1.5 max-lg:px-2.5 max-lg:text-[0.8125rem] max-lg:data-[size=default]:h-11 lg:rounded-md lg:border-0 lg:bg-transparent lg:hover:bg-accent lg:data-[size=default]:h-11 dark:lg:bg-transparent dark:lg:hover:bg-accent'

export function App() {
  const text = useText()
  const viewers = useViewers()

  return (
    <div className="isolate overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <header className="flex h-18 items-center gap-3">
          <Logo />
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3 lg:gap-5">
            <Here viewers={viewers} />
            <div className="flex">
              <GithubLink className="max-sm:hidden" />
              <CurrencySwitch />
              <LanguageSwitch />
              <ThemeSwitch />
            </div>
            <Add />
          </div>
        </header>

        <h1 className="pt-12 text-4xl font-semibold tracking-tight text-balance lg:pt-20 lg:text-6xl">{text.title}</h1>

        <div
          data-search
          className="sticky top-3 z-10 mt-6 scroll-mt-3 rounded-xl border bg-card shadow-[0_6px_24px_-12px_rgb(20_40_80/0.35)] transition-colors focus-within:border-foreground/50 lg:mt-9 lg:flex lg:items-center lg:pr-2"
        >
          <SearchField className="h-14 lg:h-15 lg:flex-1" />
          <div className="hidden gap-1 lg:flex">
            <Filters />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:hidden">
          <Filters />
        </div>

        <AddedSwitch />

        <main className="grid gap-16 lg:gap-20">
          <div className="relative pt-5 pb-12 lg:pt-7 lg:pb-16">
            <div className="absolute inset-x-[-100vmax] -top-[100rem] bottom-0 -z-10 border-b bg-hero" />
            <Answer />
          </div>
          <Trends />
          <Tables />
          <div id="visitors">
            <Visitors viewers={viewers} />
          </div>
        </main>

        <footer className="mt-16 flex h-20 items-center border-t">
          <Privacy className="-ml-3 font-normal text-muted-foreground" />
          <GithubLink className="ml-auto sm:hidden" />
        </footer>
        <Rate />
      </div>
    </div>
  )
}

const Filters = () => (
  <>
    <Filter icon name="field" className={filter} />
    <Filter icon name="region" className={filter} />
    <Filter icon name="band" className={filter} />
    <Filter icon name="year" className={filter} />
  </>
)
