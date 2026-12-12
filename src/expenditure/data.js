import tree from '../data/expenditure_be.json'
import { t } from '../i18n/index.js'

const c = t.expenditure

export const year = tree.year
export const status = tree.status
export const population = tree.population

// Debt repayments (capital) and financial operations (loans, shares) are financing, not spending:
// they are left out of the totals shown.
const EXCLUDED = new Set(['dette', 'financier'])

/** sum of a node's leaves that are real spending or transfers */
function spending(n) {
  if (!n.children) return EXCLUDED.has(n.kind) ? 0 : n.value
  return n.children.reduce((s, c) => s + spending(c), 0)
}
function excluded(n) {
  if (!n.children) return EXCLUDED.has(n.kind) ? n.value : 0
  return n.children.reduce((s, c) => s + excluded(c), 0)
}

// Theme of each budget section (by section id), which gives the tile its colour.
const THEMES = {
  lsf: 'lsf',
  24: 'social', 44: 'social', 23: 'social', 25: 'social',
  51: 'dette',
  16: 'securite', 17: 'securite', 12: 'securite', 13: 'securite',
  52: 'international', 14: 'international',
  33: 'economie', 32: 'economie', 46: 'economie',
  18: 'etat', '06': 'etat', '01': 'etat', '02': 'etat', '07': 'etat', 19: 'etat',
}

/** first level: budget sections + communities and regions, largest first */
export const sections = tree.children
  .map((n) => ({ id: n.id, name: c.sections[n.id] ?? n.name, group: THEMES[n.id] ?? 'etat', value: spending(n) }))
  .filter((n) => n.value > 0)
  .sort((a, b) => b.value - a.value)

export const total = sections.reduce((s, n) => s + n.value, 0)
export const excludedTotal = tree.children.reduce((s, n) => s + excluded(n), 0)

/** legend of the treemap, in the order of the colours */
export const groups = ['lsf', 'social', 'dette', 'securite', 'international', 'economie', 'etat'].map((id) => ({
  id,
  label: c.groups[id],
}))

// ---- zoom: communities and regions ----

const lsfNode = tree.children.find((n) => n.id === 'lsf')

/** groups of the per-inhabitant chart: the Brussels commissions apart, they only serve Brussels */
export const perCapitaGroups = [
  { id: 'communaute', label: c.perCapita.groups.communaute, averageLabel: c.perCapita.belgianAverage, base: () => population.total },
  { id: 'region', label: c.perCapita.groups.region, averageLabel: c.perCapita.belgianAverage, base: () => population.total },
  {
    id: 'commission',
    label: c.perCapita.groups.commission,
    averageLabel: c.perCapita.brusselsAverage,
    base: () => population.regions.Bruxelles,
  },
]

export const entities = lsfNode.children
  .flatMap((g) =>
    g.children.map((e) => {
      const served = population.served[e.name]
      return {
        id: e.name,
        name: c.entities[e.name][0],
        group: g.name === 'Régions' ? 'region' : 'communaute',
        // finer group for the per-inhabitant chart
        subgroup: g.name === 'Régions' ? 'region' : e.name.startsWith('Commission') ? 'commission' : 'communaute',
        value: e.value,
        population: served,
        serves: c.entities[e.name][1],
        perCapita: e.value / served,
      }
    }),
  )
  .sort((a, b) => b.value - a.value)

export const lsfTotal = entities.reduce((s, e) => s + e.value, 0)
/** € per resident of the area each group covers: the reference marks on the per-inhabitant chart */
export const lsfAverage = Object.fromEntries(
  perCapitaGroups.map((g) => [
    g.id,
    entities.filter((e) => e.subgroup === g.id).reduce((s, e) => s + e.value, 0) / g.base(),
  ]),
)
