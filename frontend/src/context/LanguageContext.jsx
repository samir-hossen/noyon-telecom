import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import translations from '../i18n/translations.js';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'nt-language';

export function LanguageProvider({ children }) {
  const [bnTranslations, setBnTranslations] = useState(null);
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // localStorage unavailable (private browsing, etc.) — language just
      // won't persist across reloads, which is a harmless degradation.
    }
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    if (lang === 'bn' && !bnTranslations) {
      let current = true;
      import('../i18n/translations.bn.js')
        .then((m) => { if (current) setBnTranslations(m.default); })
        .catch(() => {});
      return () => { current = false; };
    }
  }, [lang, bnTranslations]);

  // params supports simple {{token}} interpolation for strings that need a
  // dynamic value (prices, counts, order numbers) — e.g.
  // t('terms.lastUpdated', null, { date: LAST_UPDATED }) against a
  // dictionary entry like 'Last updated: {{date}}'
  const t = useCallback(
    (key, fallback, params) => {
      const dictionary = lang === 'bn' ? bnTranslations : translations.en;
      let str = dictionary?.[key] ?? translations.en[key] ?? fallback ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          // A function replacer, not the raw string — String.prototype.replace
          // treats a string replacement's `$&`, `$1`, etc. as special patterns,
          // so user-controlled input (search query, guest email) containing
          // e.g. "$&" would silently reinsert the matched {{token}} instead of
          // the literal text. A function return value is always used verbatim.
          str = str.replace(new RegExp(`{{${k}}}`, 'g'), () => v);
        }
      }
      return str;
    },
    [lang, bnTranslations]
  );

  const toggleLang = useCallback(() => {
    setLang((l) => (l === 'en' ? 'bn' : 'en'));
  }, []);

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, toggleLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
