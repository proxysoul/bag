import { createContext, type ReactNode, use, useState } from 'react'
import { type Language, strings } from '.'

function useChoice(first: Language, inAddress: boolean) {
  const [language, setLanguage] = useState(first)
  const [chosen, setChosen] = useState(inAddress)
  const toggle = () => {
    const next = language === 'sv' ? 'en' : 'sv'
    document.documentElement.lang = next
    setLanguage(next)
    setChosen(true)
  }
  return { text: strings[language], prefix: chosen ? language : null, toggle }
}

const Choice = createContext<ReturnType<typeof useChoice> | null>(null)

type Props = { language: Language; inAddress: boolean; children: ReactNode }

export function LanguageProvider({ language, inAddress, children }: Props) {
  return <Choice value={useChoice(language, inAddress)}>{children}</Choice>
}

export function useLanguage() {
  const choice = use(Choice)
  if (!choice) throw new Error('useLanguage needs LanguageProvider')
  return choice
}

export const useText = () => useLanguage().text
