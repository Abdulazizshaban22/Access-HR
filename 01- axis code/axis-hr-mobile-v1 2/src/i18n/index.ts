
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import * as Localization from 'expo-localization'
import { I18nManager } from 'react-native'
import ar from './ar.json'
import en from './en.json'

// Detect locale
const fallback = 'ar'
const locale = Localization.locale?.split('-')[0] || fallback
const isRTL = ['ar','he','fa','ur'].includes(locale)
try {
  I18nManager.allowRTL(true)
  I18nManager.forceRTL(isRTL)
} catch { /* ignored */ }

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  lng: locale,
  fallbackLng: fallback,
  resources: { ar: { translation: ar }, en: { translation: en } }
})
export default i18n
