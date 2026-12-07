import { siteConfig } from '../config/site';

export const formatPaise = (paise: number, currency = siteConfig.currency, locale = siteConfig.locale): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);

export const formatRupees = (rupees: number): string => formatPaise(Math.round(rupees * 100));
