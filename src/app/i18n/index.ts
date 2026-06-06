import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next/initReactI18next';
import { getOptions } from './settings';
import thTranslation from '../../../public/locales/th/translation.json';
import enTranslation from '../../../public/locales/en/translation.json';

const resources = {
  th: { translation: thTranslation },
  en: { translation: enTranslation },
};

const initI18next = async (lng: string, ns = 'translation') => {
  const i18nInstance = createInstance();
  await i18nInstance
    .use(initReactI18next)
    .init({
      ...getOptions(lng, ns),
      resources,
    });
  return i18nInstance;
};

export async function useTranslation(lng: string, ns = 'translation', options: any = {}) {
  const i18nextInstance = await initI18next(lng, ns);
  return {
    t: i18nextInstance.getFixedT(lng, ns, options.keyPrefix),
    i18n: i18nextInstance,
  };
}
