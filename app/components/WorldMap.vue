<script setup lang="ts">
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { feature } from 'topojson-client'

/**
 * Mappamondo animato: il globo ruota e zooma sull'Europa, poi da Santa Giustina in Colle
 * partono le rotte (camion su strada, nave per la Manica) verso i paesi in cui lavoriamo.
 * Dati in utils/site.ts (exportCountries), confini in assets/geo/map.json (scripts/geo/build-map.mjs).
 */

const { t } = useI18n()

const W = 800
const H = 680
const START = { lon: -38, lat: 22, scale: 290 }
const FINAL = { lon: 10.5, lat: 48.2, scale: 1300 }
const INTRO_MS = 2600
const ROUTE_MS = 1500
const ROUTE_GAP_MS = 1050

// Posizione delle etichette rispetto al punto d'arrivo: [ancora, dx, dy]
const LABEL: Record<string, [string, number, number]> = {
  fr: ['end', -10, 4], de: ['start', 10, 4], at: ['start', 10, 14], nl: ['start', 8, -12], pl: ['start', 10, 4], mk: ['end', -10, 4], gb: ['end', -10, -6],
}

type Geo = { land: Feature<Geometry>, europe: Feature<Geometry>[] }
const geo = shallowRef<Geo | null>(null)
const root = ref<HTMLElement>()
const view = reactive({ ...START })
const progress = ref<number[]>(exportCountries.map(() => 0))
const playing = ref(false)

// ---- Proiezione e forme ----
const projection = computed(() => geoOrthographic()
  .rotate([-view.lon, -view.lat])
  .scale(view.scale)
  .translate([W / 2, H / 2])
  .clipAngle(90)
  .precision(0.4))
const path = computed(() => geoPath(projection.value))

const sphere = computed(() => path.value({ type: 'Sphere' }) ?? '')
const graticule = computed(() => path.value(geoGraticule10()) ?? '')
const land = computed(() => (geo.value ? path.value(geo.value.land) ?? '' : ''))
const partnerIso = new Set(exportCountries.map(c => c.iso))
const countries = computed(() => (geo.value?.europe ?? []).map((f) => {
  const iso = String(f.id ?? '')
  const i = exportCountries.findIndex(c => c.iso === iso)
  return {
    iso,
    d: path.value(f) ?? '',
    home: iso === homeCountry.iso,
    partner: partnerIso.has(iso),
    reached: i >= 0 && progress.value[i]! >= 1,
  }
}))

/** Punto proiettato, o null se è sul retro del globo */
function project(p: LonLat): [number, number] | null {
  if (geoDistance(p, [view.lon, view.lat]) > Math.PI / 2 - 0.02) return null
  return projection.value(p) as [number, number]
}

// ---- Rotte: tappe infittite e lunghezze, calcolate una volta ----
interface Leg { mode: RouteLeg['mode'], pts: LonLat[], cum: number[], len: number, start: number }
const routes = exportCountries.map((c) => {
  let total = 0
  const legs: Leg[] = c.legs.map((leg) => {
    const pts: LonLat[] = [leg.points[0]!]
    for (let i = 1; i < leg.points.length; i++) {
      const a = leg.points[i - 1]!
      const b = leg.points[i]!
      const steps = Math.max(2, Math.ceil(geoDistance(a, b) / 0.004))
      const interp = geoInterpolate(a, b)
      for (let s = 1; s <= steps; s++) pts.push(interp(s / steps) as LonLat)
    }
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + geoDistance(pts[i - 1]!, pts[i]!))
    const len = cum[cum.length - 1]!
    const out = { mode: leg.mode, pts, cum, len, start: total }
    total += len
    return out
  })
  return { legs, total }
})

/** Coordinate della tappa fino alla frazione f (0..1), più il punto raggiunto */
function legUpTo(leg: Leg, f: number): { coords: LonLat[], head: LonLat } {
  const target = f * leg.len
  const coords: LonLat[] = [leg.pts[0]!]
  for (let i = 1; i < leg.pts.length; i++) {
    if (leg.cum[i]! <= target) { coords.push(leg.pts[i]!); continue }
    const seg = leg.cum[i]! - leg.cum[i - 1]!
    const head = geoInterpolate(leg.pts[i - 1]!, leg.pts[i]!)(seg ? (target - leg.cum[i - 1]!) / seg : 0) as LonLat
    coords.push(head)
    return { coords, head }
  }
  return { coords, head: leg.pts[leg.pts.length - 1]! }
}

const drawn = computed(() => routes.flatMap((r, ci) => {
  const done = progress.value[ci]! * r.total
  return r.legs.flatMap((leg, li) => {
    const f = Math.min(1, (done - leg.start) / leg.len)
    if (f <= 0) return []
    const { coords } = legUpTo(leg, f)
    return [{ key: `${ci}-${li}`, mode: leg.mode, d: path.value({ type: 'LineString', coordinates: coords }) ?? '' }]
  })
}))

const vehicles = computed(() => routes.flatMap((r, ci) => {
  const p = progress.value[ci]!
  if (p <= 0 || p >= 1) return []
  const done = p * r.total
  const leg = r.legs.find(l => done >= l.start && done <= l.start + l.len) ?? r.legs[r.legs.length - 1]!
  const xy = project(legUpTo(leg, (done - leg.start) / leg.len).head)
  return xy ? [{ key: ci, mode: leg.mode, x: xy[0], y: xy[1] }] : []
}))

const markers = computed(() => exportCountries.map((c, i) => {
  const xy = project(c.dest)
  const [anchor, dx, dy] = LABEL[c.key] ?? ['start', 10, 4]
  return xy && progress.value[i]! >= 1 ? { key: c.key, x: xy[0], y: xy[1], anchor, dx, dy, name: t(`world.c.${c.key}`) } : null
}).filter(m => m !== null))

const origin = computed(() => project(mapOrigin))

// ---- Animazione ----
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
let raf = 0

function setView(k: number) {
  view.lon = START.lon + (FINAL.lon - START.lon) * k
  view.lat = START.lat + (FINAL.lat - START.lat) * k
  view.scale = START.scale * (FINAL.scale / START.scale) ** k // zoom geometrico: più naturale
}

function play(withIntro: boolean) {
  cancelAnimationFrame(raf)
  playing.value = true
  progress.value = exportCountries.map(() => 0)
  const intro = withIntro ? INTRO_MS : 0
  if (!withIntro) setView(1)
  const t0 = performance.now()
  const tick = (now: number) => {
    const el = now - t0
    if (withIntro) setView(ease(Math.min(1, el / INTRO_MS)))
    progress.value = exportCountries.map((_, i) => {
      const k = (el - intro - i * ROUTE_GAP_MS) / ROUTE_MS
      return k <= 0 ? 0 : k >= 1 ? 1 : ease(k)
    })
    if (progress.value.every(p => p >= 1)) { playing.value = false; return }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

function showFinal() {
  setView(1)
  progress.value = exportCountries.map(() => 1)
}

const replay = () => play(false)

let observer: IntersectionObserver | undefined
onMounted(async () => {
  const topo = (await import('~/assets/geo/map.json')).default as unknown as TopoJSON.Topology
  geo.value = {
    land: feature(topo, topo.objects.land as TopoJSON.GeometryObject) as unknown as Feature<Geometry>,
    europe: (feature(topo, topo.objects.europe as TopoJSON.GeometryCollection) as unknown as FeatureCollection<Geometry>).features,
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return showFinal()
  observer = new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) return
    observer?.disconnect()
    play(true)
  }, { threshold: 0.35 })
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
})
</script>

<template>
  <section ref="root" class="section-pad blueprint-dark overflow-hidden bg-ink text-white/75">
    <div class="wrap grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
      <div v-reveal class="lg:col-span-5">
        <h2 class="display text-[clamp(3rem,7vw,6rem)] !text-white">{{ $t('world.t1') }}<br><span class="text-brand">{{ $t('world.t2') }}</span></h2>
        <p class="mt-6 max-w-[480px] text-[17px] leading-[1.7]">{{ $t('world.p') }}</p>

        <ul class="mt-8 border-t-2 border-white/20 font-mono text-[13px] uppercase tracking-[.08em]">
          <li class="flex items-center gap-3 border-b border-white/10 py-2.5 text-white">
            <span class="size-3 bg-brand" aria-hidden="true" />
            <span class="flex-1">{{ $t(`world.c.${homeCountry.key}`) }}</span>
            <span class="text-[11px] text-white/50">{{ $t('world.home') }}</span>
          </li>
          <li
            v-for="(c, i) in exportCountries"
            :key="c.key"
            class="flex items-center gap-3 border-b border-white/10 py-2.5 transition-colors duration-500"
            :class="progress[i]! >= 1 ? 'text-white' : 'text-white/35'"
          >
            <span class="size-3 border-2 transition-colors duration-500" :class="progress[i]! >= 1 ? 'border-brand bg-brand' : 'border-white/35'" aria-hidden="true" />
            <span class="flex-1">{{ $t(`world.c.${c.key}`) }}</span>
            <span class="text-[11px] text-white/50">{{ c.legs.some(l => l.mode === 'ship') ? `${$t('world.road')} + ${$t('world.sea')}` : $t('world.road') }}</span>
          </li>
        </ul>

        <button
          type="button"
          class="mt-7 inline-flex items-center gap-2 border-b-2 border-brand pb-1 font-mono text-[12px] font-medium uppercase tracking-[.1em] text-brand transition hover:border-white hover:text-white disabled:opacity-40"
          :disabled="playing || !geo"
          @click="replay"
        >
          ↻ {{ $t('world.replay') }}
        </button>
      </div>

      <div class="relative lg:col-span-7">
        <svg :viewBox="`0 0 ${W} ${H}`" class="w-full" role="img" :aria-label="$t('world.aria')">
          <defs>
            <clipPath id="world-sphere"><path :d="sphere" /></clipPath>
            <!-- Ombra verso i bordi: dà l'idea della curvatura anche quando il globo è zoomato -->
            <radialGradient id="world-shade" cx="50%" cy="46%" r="62%">
              <stop offset="55%" stop-color="#16120e" stop-opacity="0" />
              <stop offset="100%" stop-color="#16120e" stop-opacity=".85" />
            </radialGradient>
          </defs>
          <path :d="sphere" fill="#1e1914" stroke="rgb(255 255 255 / .18)" stroke-width="1" />
          <g v-if="geo" clip-path="url(#world-sphere)">
            <path :d="graticule" fill="none" stroke="rgb(255 255 255 / .07)" stroke-width=".6" />
            <path :d="land" fill="#2c251e" />
            <path
              v-for="c in countries"
              :key="c.iso"
              :d="c.d"
              class="transition-[fill] duration-700"
              :fill="c.home ? '#ee7623' : c.reached ? '#b34e0c' : '#2c251e'"
              stroke="rgb(255 255 255 / .22)"
              stroke-width=".6"
              stroke-linejoin="round"
            />
            <!-- Rotte -->
            <path
              v-for="r in drawn"
              :key="r.key"
              :d="r.d"
              fill="none"
              :stroke="r.mode === 'ship' ? '#ffffff' : '#ffdfc2'"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              :stroke-dasharray="r.mode === 'ship' ? '4 5' : undefined"
            />
          </g>
          <rect :width="W" :height="H" fill="url(#world-shade)" pointer-events="none" />

          <!-- Arrivi -->
          <g v-for="m in markers" :key="m.key" class="world-pop">
            <circle :cx="m.x" :cy="m.y" r="5" fill="#ffffff" stroke="#16120e" stroke-width="2" />
            <text :x="m.x + m.dx" :y="m.y + m.dy" :text-anchor="m.anchor" class="font-mono" font-size="13" font-weight="500" letter-spacing=".08em" fill="#ffffff" paint-order="stroke" stroke="#16120e" stroke-width="4">{{ m.name.toUpperCase() }}</text>
          </g>

          <!-- Partenza -->
          <g v-if="origin && geo">
            <circle :cx="origin[0]" :cy="origin[1]" r="7" fill="none" stroke="#ffffff" stroke-width="1.5" class="world-pulse" />
            <circle :cx="origin[0]" :cy="origin[1]" r="6" fill="#ffffff" stroke="#16120e" stroke-width="2.5" />
            <text :x="origin[0] + 4" :y="origin[1] + 26" text-anchor="middle" class="font-mono" font-size="12" font-weight="500" letter-spacing=".06em" fill="#ffffff" paint-order="stroke" stroke="#16120e" stroke-width="4">SANTA GIUSTINA IN COLLE</text>
          </g>

          <!-- Mezzi in viaggio -->
          <g v-for="v in vehicles" :key="v.key" :transform="`translate(${v.x} ${v.y})`">
            <rect x="-15" y="-11" width="30" height="22" fill="#ee7623" stroke="#16120e" stroke-width="2" />
            <g v-if="v.mode === 'truck'" fill="#16120e">
              <rect x="-10" y="-6" width="12" height="9" />
              <path d="M3 -3 H7 L10 0.5 V3 H3 Z" />
              <circle cx="-6" cy="5" r="2" />
              <circle cx="6" cy="5" r="2" />
            </g>
            <g v-else fill="#16120e">
              <path d="M-11 1 H11 L7 7 H-7 Z" />
              <rect x="-5" y="-6" width="8" height="6" />
              <rect x="4" y="-4" width="3" height="4" />
            </g>
          </g>
        </svg>
        <p v-if="!geo" class="absolute inset-0 grid place-items-center font-mono text-[12px] uppercase tracking-[.12em] text-white/40">…</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.world-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: world-pulse 2.2s ease-out infinite;
}

@keyframes world-pulse {
  from { transform: scale(1); opacity: .9; }
  to { transform: scale(3.2); opacity: 0; }
}

.world-pop {
  animation: world-pop .45s cubic-bezier(.2, .9, .3, 1.4) both;
  transform-box: fill-box;
  transform-origin: center;
}

@keyframes world-pop {
  from { opacity: 0; transform: scale(.6); }
}

@media (prefers-reduced-motion: reduce) {
  .world-pulse, .world-pop { animation: none; }
}
</style>
