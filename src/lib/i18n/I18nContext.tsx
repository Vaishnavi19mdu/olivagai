'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LANGUAGE_STORAGE_KEY,
  getNextLanguage,
  isSupportedLanguage,
  readPersistedLanguage,
  translate,
  writePersistedLanguage,
  type Language,
  type TranslationKey,
} from './i18nService';

export interface I18nContextValue {
  language: Language;
  isTamil: boolean;
  hydrated: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const initial = readPersistedLanguage();
    setLanguageState(initial);
    document.documentElement.lang = initial;
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY && isSupportedLanguage(e.newValue)) {
        setLanguageState(e.newValue);
        document.documentElement.lang = e.newValue;
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    writePersistedLanguage(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = getNextLanguage(prev);
      writePersistedLanguage(next);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next;
      }
      return next;
    });
  }, []);

  const tBound = useCallback(
    (key: TranslationKey) => translate(language, key),
    [language]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      isTamil: language === 'ta',
      hydrated,
      setLanguage,
      toggleLanguage,
      t: tBound,
    }),
    [language, hydrated, setLanguage, toggleLanguage, tBound]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
