import { useEffect, useState } from 'react'

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
  }
}

type TranslateCtor = new (
  options: { pageLanguage: string; autoDisplay?: boolean },
  elementId: string,
) => unknown

function getTranslateElement(): TranslateCtor | undefined {
  return (window.google as { translate?: { TranslateElement?: TranslateCtor } } | undefined)?.translate?.TranslateElement
}

const ELEMENT_ID = 'google_translate_element'
const SCRIPT_ID = 'google-translate-script'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
  { code: 'it', label: 'Italiano' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'pt', label: 'Português' },
  { code: 'pl', label: 'Polski' },
  { code: 'ro', label: 'Română' },
  { code: 'sv', label: 'Svenska' },
  { code: 'da', label: 'Dansk' },
  { code: 'no', label: 'Norsk' },
  { code: 'fi', label: 'Suomi' },
  { code: 'cs', label: 'Čeština' },
  { code: 'hu', label: 'Magyar' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'bg', label: 'Български' },
  { code: 'hr', label: 'Hrvatski' },
  { code: 'sk', label: 'Slovenčina' },
  { code: 'sl', label: 'Slovenščina' },
  { code: 'uk', label: 'Українська' },
  { code: 'ru', label: 'Русский' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ar', label: 'العربية' },
  { code: 'zh-CN', label: '中文' },
] as const

function currentLangFromCookie(): string {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([^;]+)/)
  return match ? decodeURIComponent(match[1]) : 'en'
}

function setGoogTransCookie(lang: string) {
  const value = lang === 'en' ? '' : `/en/${lang}`
  const expires = lang === 'en' ? 'Thu, 01 Jan 1970 00:00:00 GMT' : ''
  const expPart = expires ? `; expires=${expires}` : ''
  document.cookie = `googtrans=${value}; path=/${expPart}`
  if (window.location.hostname.includes('.')) {
    document.cookie = `googtrans=${value}; path=/; domain=.${window.location.hostname}${expPart}`
  }
}

/** Always-visible language selector powered by Google Translate. */
export default function TranslateWidget() {
  const [lang, setLang] = useState<string>(() => (typeof document !== 'undefined' ? currentLangFromCookie() : 'en'))

  useEffect(() => {
    const init = () => {
      const el = document.getElementById(ELEMENT_ID)
      if (!el || el.childElementCount > 0) return
      const TranslateElement = getTranslateElement()
      if (!TranslateElement) return
      new TranslateElement({ pageLanguage: 'en', autoDisplay: false }, ELEMENT_ID)
    }

    window.googleTranslateElementInit = init

    if (getTranslateElement()) {
      init()
      return
    }

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  const onChange = (next: string) => {
    setLang(next)
    setGoogTransCookie(next)

    const combo = document.querySelector<HTMLSelectElement>(`#${ELEMENT_ID} select.goog-te-combo`)
    if (combo) {
      combo.value = next === 'en' ? '' : next
      combo.dispatchEvent(new Event('change'))
      if (next === 'en') {
        // Google Translate sometimes needs a reload to cleanly restore original English text
        window.location.reload()
      }
      return
    }

    // Fallback if the Google Translate script was blocked by an extension/network
    if (next !== 'en') {
      window.open(
        `https://translate.google.com/translate?sl=en&tl=${encodeURIComponent(next)}&u=${encodeURIComponent(window.location.href)}`,
        '_blank',
        'noopener',
      )
    }
  }

  return (
    <div className="notranslate inline-flex items-center gap-1.5">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0 text-accent"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
      <select
        aria-label="Translate website"
        value={lang}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[12.5px] font-semibold text-white outline-none transition hover:bg-white/20 focus:border-accent [&>option]:bg-navy [&>option]:text-white"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      <div id={ELEMENT_ID} className="hidden" aria-hidden="true" />
    </div>
  )
}
