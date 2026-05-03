import { useApp } from '@/context/AppContext'

/**
 * Convenience hook — returns t() and lang
 * Usage: const { t, lang } = useTranslation()
 *        t('nav.dashboard') → 'Dashboard' / 'डैशबोर्ड' / 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್'
 */
export function useTranslation() {
  const { t, lang, setLang } = useApp()
  return { t, lang, setLang }
}
