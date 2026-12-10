// Derives everything the story needs from the WID extract.
// src/data/income_be.json is a copy of ../extract/income_be.json: refresh it with `npm run data`.
import raw from '../data/income_be.json'

const CONCEPT = 'posttax' // after all taxes and transfers (cash and in-kind)
const c = raw.concepts[CONCEPT]
const p = raw.percentiles

// last year that has data for this concept
export const year = raw.years.findLast((_, i) => c.groups.all.average[i] != null)
const yi = raw.years.indexOf(year)
const Y = String(year)

export const mean = c.groups.all.average[yi]
export const median = c.groups.d6.threshold[yi] // lower bound of p50p60 = p50 threshold
export const top1Average = c.groups.top1.average[yi]
export const dataQuality = c.data_quality[yi]

/** Adults (20+) in Belgium that year: the population WID's 992j distributions are computed over. */
export const adults = raw.adult_population[yi]

/**
 * Zoom levels on the top of the distribution. Each level shows the range [from, 100] as
 * 10 piles: 9 fine brackets + the rest of the top as one pile, which the next level splits.
 * Level 0 is the whole population (100 piles of 1%). The last level is the finest WID publishes.
 */
const TAILS = [
  { from: 99, group: 'top1' },
  { from: 99.9, group: 'top01' },
  { from: 99.99, group: 'top001' },
]
const fine = p.brackets.map((b, k) => ({ from: b.from, to: b.to, average: p[CONCEPT].average[Y][k] }))
const tailPile = (t) => ({ from: t.from, to: 100, average: c.groups[t.group].average[yi], isTail: true })

export const levels = [0, 99, 99.9, 99.99].map((from, L) => {
  const tail = TAILS[L] // undefined on the last level: its piles are all fine brackets
  const piles = fine.filter((b) => b.from >= from && (!tail || b.to <= tail.from))
  if (tail) piles.push(tailPile(tail))
  const width = 100 - from // share of adults covered by the view, in %
  return {
    from,
    width,
    piles,
    pileWidth: piles[0].to - piles[0].from, // % of adults per pile
    people: Math.round((adults * width) / 100),
    peoplePerPile: Math.round((adults * (piles[0].to - piles[0].from)) / 100),
    // value the piles start from when this level opens: the pile it splits
    parentAverage: L === 0 ? 0 : c.groups[TAILS[L - 1].group].average[yi],
  }
})

/** Level 0 piles: p0p1 … p98p99, then the top 1% as one pile. */
export const bars = levels[0].piles

// ---- before taxes (same year), for the "impôts" section ----------------------
// Level-0 piles also carry their pre-tax average in `pre`, so the chart can morph between both.
const cPre = raw.concepts.pretax
levels[0].piles.forEach((d, k) => {
  d.pre = d.isTail ? cPre.groups.top1.average[yi] : p.pretax.average[Y][p.brackets.findIndex((b) => b.from === d.from)]
})

const g = (concept, group, field) => raw.concepts[concept].groups[group][field][yi]
export const tax = {
  // average income of the top 10% / average income of the bottom 50%
  ratio: { pre: cPre.top10_bottom50_ratio[yi], post: c.top10_bottom50_ratio[yi] },
  bottom50Share: { pre: g('pretax', 'bottom50', 'share'), post: g('posttax', 'bottom50', 'share') },
  top10Share: { pre: g('pretax', 'top10', 'share'), post: g('posttax', 'top10', 'share') },
  bottom10Average: { pre: g('pretax', 'd1', 'average'), post: g('posttax', 'd1', 'average') },
  bottom10People: Math.round(adults * 0.1),
  // first pile (in % of adults) whose post-tax income is below its pre-tax income:
  // below it, people receive more than they pay; above it, they pay more than they receive
  breakEven: levels[0].piles.find((d) => d.average < d.pre).from,
  meanPre: g('pretax', 'all', 'average'), // equal to the post-tax mean: redistribution moves money, it doesn't destroy it
}

/** Brackets with their lower thresholds, used to place an income on the 0–100 scale. */
const ladder = p.brackets.map((b, k) => ({ ...b, threshold: p[CONCEPT].threshold[Y][k] }))

/** Share (0–100) of adults with a lower post-tax income than `income` (EUR/year). */
export function rankOf(income) {
  if (income == null || !(income > 0)) return 0
  let k = -1
  for (let i = 0; i < ladder.length; i++) if (ladder[i].threshold <= income) k = i
  if (k < 0) return 0
  const lo = ladder[k]
  const next = ladder[k + 1]
  if (!next) return 99.999
  const span = next.threshold - lo.threshold
  const frac = span > 0 ? Math.min(1, (income - lo.threshold) / span) : 1
  return Math.min(99.999, lo.from + frac * (lo.to - lo.from))
}

export const meta = raw.meta
