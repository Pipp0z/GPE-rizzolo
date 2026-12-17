// Genera app/assets/geo/map.json per il mappamondo della pagina Azienda:
// - "europe": confini dei paesi europei a dettaglio medio (50m), dove la mappa zooma
// - "land": terre emerse del resto del mondo a dettaglio basso (110m), visibili solo nella rotazione iniziale
// Uso: node scripts/geo/build-map.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { feature, quantize } from 'topojson-client'
import { topology } from 'topojson-server'
import { presimplify, simplify, quantile } from 'topojson-simplify'
import { geoCentroid } from 'd3-geo'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'node_modules/world-atlas', f), 'utf8'))

const c50 = read('countries-50m.json')
const l110 = read('land-110m.json')

// Paesi con il baricentro nel riquadro europeo (Russia e Nord Africa restano nelle terre emerse a dettaglio basso)
const inEurope = (f) => {
  const [lon, lat] = geoCentroid(f)
  return lon > -26 && lon < 42 && lat > 35 && lat < 72
}
const europe = feature(c50, c50.objects.countries).features
  .filter(inEurope)
  .map(f => ({ type: 'Feature', id: f.id, properties: { name: f.properties.name }, geometry: f.geometry }))

const land = feature(l110, l110.objects.land)

let topo = topology({ europe: { type: 'FeatureCollection', features: europe }, land })
topo = presimplify(topo)
topo = simplify(topo, quantile(topo, 0.6))
// presimplify aggiunge un "peso" come terza coordinata: va tolto prima di comprimere
topo.arcs = topo.arcs.map(arc => arc.map(([x, y]) => [x, y]))
topo = quantize(topo, 1e4)

const out = path.join(root, 'app/assets/geo/map.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(topo))
console.log(`${europe.length} paesi europei, ${(fs.statSync(out).size / 1024).toFixed(0)} KB -> ${path.relative(root, out)}`)
console.log(europe.map(f => `${f.id}:${f.properties.name}`).join(', '))
