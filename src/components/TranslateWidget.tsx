import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; autoDisplay?: boolean },
          elementId: string,
        ) => unknown
      }
    }
  }
}

const ELEMENT_ID = 'google_translate_element'
const SCRIPT_ID = 'google-translate-script'

/** Google Translate language selector for the top bar. */
export default function TranslateWidget() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const init = () => {
      const el = hostRef.current
      if (!el || el.childElementCount > 0) return
      const TranslateElement = window.google?.translate?.TranslateElement
      if (!TranslateElement) return
      new TranslateElement({ pageLanguage: 'en', autoDisplay: false }, ELEMENT_ID)
    }

    window.googleTranslateElementInit = init

    if (window.google?.translate?.TranslateElement) {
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

  return (
    <div className="notranslate inline-flex items-center gap-1.5" aria-label="Language translator">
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
      <div id={ELEMENT_ID} ref={hostRef} className="translate-widget" />
    </div>
  )
}
