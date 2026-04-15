export const languageToLocale: Record<string, string> = {
  en: 'en-US',
  ru: 'ru-RU',
  uk: 'uk-UA',
  cs: 'cs-CZ',
};

export const currencyLabels: Record<string, string> = {
  USD: 'US Dollar',
  CZK: 'Czech Koruna',
  EUR: 'Euro',
  RUB: 'Russian Ruble',
  KZT: 'Kazakhstani Tenge',
};

export function formatCurrency(value: number, language = 'en', currency = 'USD') {
  return new Intl.NumberFormat(languageToLocale[language] ?? 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, language = 'en') {
  return new Intl.NumberFormat(languageToLocale[language] ?? 'en-US', {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string | number | Date, language = 'en') {
  return new Intl.DateTimeFormat(languageToLocale[language] ?? 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}
