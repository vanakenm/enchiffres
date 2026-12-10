import { formatLocale } from 'd3-format'

// Belgian-style numbers: thin space as thousands separator, € after the amount.
const locale = formatLocale({ decimal: ',', thousands: ' ', grouping: [3], currency: ['', ' €'] })

export const eur = locale.format('$,.0f')
export const int = locale.format(',.0f')

/** axis amounts: "200 k€", "1,5 M€" */
export function money(v) {
  if (v === 0) return '0'
  if (v >= 1e6) return `${locale.format('.1~f')(v / 1e6)}\u00a0M€`
  if (v < 10000) return eur(v) // "2 500 €": k€ would round small monthly amounts away
  return `${int(v / 1000)}\u00a0k€`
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
