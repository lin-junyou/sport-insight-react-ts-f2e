import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import en from "./locales/en.json"
import zhTW from "./locales/zh-TW.json"

export const supportedLanguages = {
  en: "English",
  "zh-TW": "繁體中文",
} as const

export type SupportedLanguage = keyof typeof supportedLanguages

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      "zh-TW": { translation: zhTW },
    },
    fallbackLng: "en",
    supportedLngs: Object.keys(supportedLanguages),
    // Synchronous init so the first render already has the resolved language
    // (avoids a flash of fallback English before detection settles).
    // i18next v26 renamed `initImmediate` to `initAsync`.
    initAsync: false,
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: "sport-insight-lang",
      caches: ["localStorage"],
    },
    interpolation: { escapeValue: false },
  })

// Keep <html lang> in sync for a11y / SEO
const applyHtmlLang = (lng: string) => {
  if (typeof document !== "undefined") document.documentElement.lang = lng
}
applyHtmlLang(i18n.resolvedLanguage ?? "en")
i18n.on("languageChanged", applyHtmlLang)

export default i18n
