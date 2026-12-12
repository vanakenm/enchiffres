// Build src/data/belgium_map.json: projected SVG paths for the regions and the German-speaking area.
// Source: Eurostat GISCO, NUTS 2024 at 1:3 million (NUTS 1 = regions; NUTS 3 BE336 = the nine
// German-speaking municipalities). Projection is done here so the page ships no geo code.
// Usage: node scripts/map.mjs
import { writeFileSync } from 'node:fs'
import { geoConicConformal, geoPath } from 'd3-geo'

const BASE = 'https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_03M_2024_4326_LEVL_'
const WIDTH = 800

async function features(level, ids) {
  const res = await fetch(`${BASE}${level}.geojson`)
  if (!res.ok) throw new Error(`GISCO level ${level}: ${res.status}`)
  const all = (await res.json()).features
  return Object.fromEntries(ids.map((id) => [id, all.find((f) => f.properties.NUTS_ID === id)]))
}

const regions = await features(1, ['BE1', 'BE2', 'BE3'])
const { BE336: german } = await features(3, ['BE336'])

// Lambert conformal conic, like the Belgian Lambert 2008 grid
const country = { type: 'FeatureCollection', features: Object.values(regions) }
const projection = geoConicConformal().parallels([49.833, 51.167]).rotate([-4.36, 0])
projection.fitWidth(WIDTH, country)
const path = geoPath(projection).digits(1)
const [[, y0], [, y1]] = path.bounds(country)
const height = Math.ceil(y1 - y0)
projection.translate([projection.translate()[0], projection.translate()[1] - y0])

const shape = (f) => ({
  d: path(f),
  centroid: path.centroid(f).map((v) => Math.round(v)),
})

const out = {
  source: 'Eurostat GISCO, NUTS 2024, 1:3 000 000',
  width: WIDTH,
  height,
  shapes: {
    flandre: shape(regions.BE2),
    wallonie: shape(regions.BE3), // includes the German-speaking area, drawn on top
    bruxelles: shape(regions.BE1),
    germanophone: shape(german),
  },
}
const file = new URL('../src/data/belgium_map.json', import.meta.url)
writeFileSync(file, JSON.stringify(out))
console.log(`belgium_map.json: ${WIDTH}×${height}, ${JSON.stringify(out).length} bytes`)
