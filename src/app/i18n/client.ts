'use client';

import { useEffect, useState } from 'react';
import i18next from 'i18next';
import { initReactI18next, useTranslation as useTranslationOrg } from 'react-i18next';
import { getOptions } from './settings';
import thTranslation from '../../../public/locales/th/translation.json';
import enTranslation from '../../../public/locales/en/translation.json';

const resources = {
  th: { translation: thTranslation },
  en: { translation: enTranslation },
};

// Initialize i18next for the client
i18next
  .use(initReactI18next)
  .init({
    ...getOptions(),
    resources,
  });

export function useTranslation(lng: string, ns = 'translation', options = {}) {
  const ret = useTranslationOrg(ns, options);
  const { i18n } = ret;

  const [activeLng, setActiveLng] = useState(i18n.resolvedLanguage);

  useEffect(() => {
    if (activeLng === i18n.resolvedLanguage) return;
    setActiveLng(i18n.resolvedLanguage);
  }, [activeLng, i18n.resolvedLanguage]);

  useEffect(() => {
    if (!lng || i18n.resolvedLanguage === lng) return;
    i18n.changeLanguage(lng);
  }, [lng, i18n]);

  return ret;
}
