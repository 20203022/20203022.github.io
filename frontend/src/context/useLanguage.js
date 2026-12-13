import { createContext, useContext } from 'react';

export const LanguageContext = createContext();

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
