import { formatLocale } from 'd3-format'
import { lang } from '../i18n/index.js'

// Number conventions of each language. Million and billion units are the short forms used in the press.
const L = {
  // 2 500 €, 30,7 Md€
  fr: {
    numbers: { decimal: ',', thousands: '\u202f', grouping: [3], currency: ['', '\u00a0€'] },
    percent: '\u00a0%',
    amount: (v, unit) => `${v}\u00a0${unit}€`,
    units: { k: 'k', m: 'M', bn: 'Md' },
  },
  // € 2.500, € 30,7 mld
  nl: {
    numbers: { decimal: ',', thousands: '.', grouping: [3], currency: ['€\u00a0', ''] },
    percent: '%',
    amount: (v, unit) => `€\u00a0${v}${unit}`,
    units: { k: 'k', m: '\u00a0mln', bn: '\u00a0mld' },
  },
  // €2,500, €30.7bn
  en: {
    numbers: { decimal: '.', thousands: ',', grouping: [3], currency: ['€', ''] },
    percent: '%',
    amount: (v, unit) => `€${v}${unit}`,
    units: { k: 'k', m: 'm', bn: 'bn' },
  },
}[lang]

const locale = formatLocale(L.numbers)

export const eur = locale.format('$,.0f')
export const int = locale.format(',.0f')

/** the percent sign, with its space where the language wants one */
export const PCT = L.percent

/** a ratio as a whole percentage: 0.42 -> "42 %" */
export const percent = (r) => `${Math.round(r * 100)}${PCT}`

/** axis amounts: "200 k€", "1,5 M€" */
export function money(v) {
  if (v === 0) return '0'
  if (v >= 1e6) return L.amount(locale.format('.1~f')(v / 1e6), L.units.m)
  if (v < 10000) return eur(v) // "2 500 €": k€ would round small monthly amounts away
  return L.amount(int(v / 1000), L.units.k)
}

/** a share of adults in %, without trailing zeros: "1", "0,1", "99,991" */
export const share = locale.format('.4~f')

/** one decimal: 8,0 */
export const dec1 = locale.format('.1f')

/** a head count rounded to 3 significant digits: 91 793 -> "91 800", 92 -> "92" */
export const people = (n) => int(Number(Math.round(n).toPrecision(3)))

/** "supérieur à X %": floor so the claim is always true; decimals only near the top. */
export function pct(rank) {
  if (rank >= 99.9) return locale.format('.2f')(Math.floor(rank * 100) / 100)
  if (rank >= 99) return locale.format('.1f')(Math.floor(rank * 10) / 10)
  return int(Math.floor(rank))
}

/** budget amounts in euros -> "30,7 Md€"; below a billion "450 M€" */
export function bn(v) {
  if (Math.abs(v) >= 1e9) return L.amount(locale.format('.1f')(v / 1e9), L.units.bn)
  return L.amount(int(v / 1e6), L.units.m)
}
