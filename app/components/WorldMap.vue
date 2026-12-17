<script setup lang="ts">
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { feature } from 'topojson-client'

/**
 * Mappamondo animato in 3D: il globo ruota e si avvicina all'Europa restando una sfera,
 * poi da Santa Giustina in Colle partono archi luminosi che si alzano sopra il globo
 * fino ai paesi in cui lavoriamo. A viaggio finito, piccole luci continuano a scorrere sugli archi.
 * Dati in utils/site.ts (exportCountries), confini in assets/geo/map.json (scripts/geo/build-map.mjs).
 */

const { t } = useI18n()

// Il globo riempie tutta la sezione: tela larga come uno schermo desktop
const W = 1440
const H = 900
/** Centro orizzontale del globo: spostato a destra per lasciare spazio al titolo */
const CX = 900
// lon/lat: centro del globo; scale: raggio in px; ty: posizione verticale del centro
const START = { lon: -38, lat: 22, scale: 380, ty: H / 2 }
// Molto vicino all'Europa: il centro del globo è sotto la sezione, si vede il bordo curvo in alto
const FINAL = { lon: 11, lat: 3, scale: 1500, ty: 1580 }
/** Su schermi stretti si inquadra solo la zona dell'Europa */
const VIEWBOX_NARROW = '420 110 960 900'
const INTRO_MS = 2800
const ROUTE_MS = 1400
const ROUTE_GAP_MS = 750
const FLOW_MS = 2600 // giro delle luci sugli archi a viaggio finito

// Posizione delle etichette rispetto al punto d'arrivo: [ancora, dx, dy]
const LABEL: Record<string, [string, number, number]> = {
  fr: ['end', -10, 4], es: ['start', 10, 4], de: ['start', 10, 4], at: ['start', 10, 14], nl: ['start', 8, -12], pl: ['start', 10, 4], mk: ['end', -10, 4], gb: ['end', -10, -6],
}

// Su schermi stretti alcune etichette vanno sotto il punto, per non sovrapporsi
const LABEL_NARROW: Record<string, [string, number, number]> = {
  pl: ['middle', 0, 18], mk: ['middle', 0, 18],
}

type Geo = { land: Feature<Geometry>, europe: Feature<Geometry>[] }
const geo = shallowRef<Geo | null>(null)
const root = ref<HTMLElement>()
const view = reactive({ ...START })
const progress = ref<number[]>(exportCountries.map(() => 0))
const flow = ref(-1) // fase delle luci (0..1); -1 = spente
const playing = ref(false)
const narrow = ref(false)
/** Su schermi stretti il disegno viene rimpicciolito: testi, punti e archi vanno ingranditi */
const k = computed(() => (narrow.value ? 1.7 : 1))

// ---- Proiezione e forme ----
const projection = computed(() => geoOrthographic()
  .rotate([-view.lon, -view.lat])
  .scale(view.scale)
  .translate([CX, view.ty])
  .clipAngle(90)
  .precision(0.4))
const path = computed(() => geoPath(projection.value))
const center = computed(() => ({ x: CX, y: view.ty, r: view.scale }))

const sphere = computed(() => path.value({ type: 'Sphere' }) ?? '')
const graticule = computed(() => path.value(geoGraticule10()) ?? '')
const land = computed(() => (geo.value ? path.value(geo.value.land) ?? '' : ''))
const countries = computed(() => (geo.value?.europe ?? []).map((f) => {
  const iso = String(f.id ?? '')
  const i = exportCountries.findIndex(c => c.iso === iso)
  return {
    iso,
    d: path.value(f) ?? '',
    fill: iso === homeCountry.iso ? '#ee7623' : i >= 0 && progress.value[i]! >= 1 ? '#b34e0c' : '#2c251e',
  }
}))

/**
 * Punto a un'altezza `alt` (frazione del raggio) sopra la superficie.
 * In proiezione ortografica alzare un punto equivale a scalarlo rispetto al centro.
 * È nascosto solo se sta dietro il globo E cade dentro il suo disco.
 */
function lift(p: LonLat, alt: number): { x: number, y: number, visible: boolean } {
  const [px, py] = projection.value(p) as [number, number]
  const c = center.value
  const k = 1 + alt
  const x = c.x + (px - c.x) * k
  const y = c.y + (py - c.y) * k
  const front = Math.cos(geoDistance(p, [view.lon, view.lat])) >= 0
  const outside = Math.hypot(x - c.x, y - c.y) > c.r
  return { x, y, visible: front || outside }
}

// ---- Archi: rotta diretta, alzata a parabola sopra il globo ----
const SAMPLES = 72
const arcs = exportCountries.map((c) => {
  const d = geoDistance(mapOrigin, c.dest)
  const interp = geoInterpolate(mapOrigin, c.dest)
  const height = 0.035 + d * 0.5 // frazione del raggio: archi più lunghi = più alti
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const s = i / SAMPLES
    return { p: interp(s) as LonLat, alt: height * Math.sin(Math.PI * s) }
  })
})

/** Tratto d'arco fino alla frazione f, spezzato dove passa dietro il globo */
function arcPath(ci: number, f: number): string {
  const pts = arcs[ci]!
  const last = Math.floor(f * SAMPLES)
  let d = ''
  let pen = false
  for (let i = 0; i <= last; i++) {
    const q = lift(pts[i]!.p, pts[i]!.alt)
    if (!q.visible) { pen = false; continue }
    d += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`
    pen = true
  }
  return d
}

/** Punto dell'arco alla frazione f (per la testa luminosa e le luci) */
function arcPoint(ci: number, f: number) {
  const pts = arcs[ci]!
  const x = f * SAMPLES
  const i = Math.min(SAMPLES - 1, Math.floor(x))
  const a = pts[i]!
  const b = pts[i + 1]!
  const k = x - i
  const p = geoInterpolate(a.p, b.p)(k) as LonLat
  return lift(p, a.alt + (b.alt - a.alt) * k)
}

const drawn = computed(() => exportCountries.map((c, ci) => {
  const f = progress.value[ci]!
  return f > 0 ? { key: c.key, d: arcPath(ci, f) } : null
}).filter(a => a !== null))

const heads = computed(() => exportCountries.map((c, ci) => {
  const f = progress.value[ci]!
  if (f <= 0 || f >= 1) return null
  const q = arcPoint(ci, f)
  return q.visible ? { key: c.key, x: q.x, y: q.y } : null
}).filter(h => h !== null))

const lights = computed(() => {
  if (flow.value < 0) return []
  return exportCountries.map((c, ci) => {
    const q = arcPoint(ci, (flow.value + ci * 0.37) % 1)
    return q.visible ? { key: c.key, x: q.x, y: q.y } : null
  }).filter(l => l !== null)
})

const markers = computed(() => exportCountries.map((c, i) => {
  const q = lift(c.dest, 0)
  const [anchor, dx, dy] = (narrow.value ? LABEL_NARROW[c.key] : undefined) ?? LABEL[c.key] ?? ['start', 9, 4]
  return q.visible && progress.value[i]! >= 1 ? { key: c.key, x: q.x, y: q.y, anchor, dx, dy, name: t(`world.c.${c.key}`) } : null
}).filter(m => m !== null))

const origin = computed(() => {
  const q = lift(mapOrigin, 0)
  return q.visible ? q : null
})

// ---- Animazione ----
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
let raf = 0
let inView = false

function setView(k: number) {
  view.lon = START.lon + (FINAL.lon - START.lon) * k
  view.lat = START.lat + (FINAL.lat - START.lat) * k
  view.scale = START.scale + (FINAL.scale - START.scale) * k
  view.ty = START.ty + (FINAL.ty - START.ty) * k
}

/** Luci che scorrono sugli archi, solo mentre la sezione è visibile */
function startFlow() {
  cancelAnimationFrame(raf)
  const t0 = performance.now()
  const tick = (now: number) => {
    flow.value = ((now - t0) / FLOW_MS) % 1
    if (inView) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

function play(withIntro: boolean) {
  cancelAnimationFrame(raf)
  playing.value = true
  flow.value = -1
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
    if (progress.value.every(p => p >= 1)) {
      playing.value = false
      startFlow()
      return
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

const replay = () => play(false)

let observer: IntersectionObserver | undefined
let started = false
onMounted(async () => {
  const topo = (await import('~/assets/geo/map.json')).default as unknown as TopoJSON.Topology
  geo.value = {
    land: feature(topo, topo.objects.land as TopoJSON.GeometryObject) as unknown as Feature<Geometry>,
    europe: (feature(topo, topo.objects.europe as TopoJSON.GeometryCollection) as unknown as FeatureCollection<Geometry>).features,
  }
  const mq = window.matchMedia('(max-width: 1023px)')
  narrow.value = mq.matches
  mq.addEventListener('change', e => (narrow.value = e.matches))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    setView(1)
    progress.value = exportCountries.map(() => 1)
    return
  }
  observer = new IntersectionObserver(([e]) => {
    inView = !!e?.isIntersecting
    if (!inView) return
    if (!started) { started = true; play(true) }
    else if (!playing.value) startFlow() // riprende le luci quando si torna sulla sezione
  }, { threshold: 0.3 })
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
})
</script>

<template>
  <section ref="root" class="relative flex flex-col-reverse overflow-hidden bg-ink text-white/75 lg:block lg:min-h-[860px]">
    <!-- Globo: a tutto schermo su desktop, sotto il titolo su schermi stretti -->
    <div class="relative aspect-square lg:absolute lg:inset-0 lg:aspect-auto">
      <svg
        :viewBox="narrow ? VIEWBOX_NARROW : `0 0 ${W} ${H}`"
        preserveAspectRatio="xMidYMid slice"
        class="absolute inset-0 h-full w-full"
        role="img"
        :aria-label="$t('world.aria')"
      >
          <defs>
            <clipPath id="world-sphere"><path :d="sphere" /></clipPath>
            <!-- Alone dell'atmosfera attorno al globo -->
            <radialGradient id="world-halo" gradientUnits="userSpaceOnUse" :cx="center.x" :cy="center.y" :r="center.r * 1.16">
              <stop offset=".84" stop-color="#ee7623" stop-opacity="0" />
              <stop offset=".865" stop-color="#ee7623" stop-opacity=".32" />
              <stop offset="1" stop-color="#ee7623" stop-opacity="0" />
            </radialGradient>
            <!-- Ombreggiatura della sfera: luce da in alto a sinistra -->
            <radialGradient id="world-shade" gradientUnits="userSpaceOnUse" :cx="center.x - center.r * 0.35" :cy="center.y - center.r * 0.4" :r="center.r * 1.45">
              <stop offset="0" stop-color="#ffffff" stop-opacity=".07" />
              <stop offset=".55" stop-color="#16120e" stop-opacity="0" />
              <stop offset="1" stop-color="#000000" stop-opacity=".75" />
            </radialGradient>
            <filter id="world-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <circle :cx="center.x" :cy="center.y" :r="center.r * 1.16" fill="url(#world-halo)" />
          <path :d="sphere" fill="#191410" />
          <g v-if="geo" clip-path="url(#world-sphere)">
            <path :d="graticule" fill="none" stroke="rgb(255 255 255 / .06)" stroke-width=".6" />
            <path :d="land" fill="#2c251e" />
            <path
              v-for="c in countries"
              :key="c.iso"
              :d="c.d"
              class="transition-[fill] duration-700"
              :fill="c.fill"
              stroke="rgb(255 255 255 / .2)"
              stroke-width=".5"
              stroke-linejoin="round"
            />
          </g>
          <path :d="sphere" fill="url(#world-shade)" stroke="rgb(238 118 35 / .45)" stroke-width="1.2" pointer-events="none" />

          <!-- Archi luminosi -->
          <g filter="url(#world-glow)" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path v-for="a in drawn" :key="a.key" :d="a.d" stroke="#ff9a4d" :stroke-width="2.2 * k" />
          </g>
          <g filter="url(#world-glow)">
            <circle v-for="h in heads" :key="h.key" :cx="h.x" :cy="h.y" :r="4.5 * k" fill="#fff4e8" />
            <circle v-for="l in lights" :key="l.key" :cx="l.x" :cy="l.y" :r="2.8 * k" fill="#fff4e8" />
          </g>

          <!-- Arrivi -->
          <g v-for="m in markers" :key="m.key" class="world-pop">
            <circle :cx="m.x" :cy="m.y" :r="4 * k" fill="#ffffff" stroke="#ee7623" stroke-width="2" />
            <text :x="m.x + m.dx * k" :y="m.y + m.dy * k" :text-anchor="m.anchor" class="font-mono" :font-size="13 * k" font-weight="500" letter-spacing=".08em" fill="#ffffff" paint-order="stroke" stroke="#16120e" stroke-width="4">{{ m.name.toUpperCase() }}</text>
          </g>

          <!-- Partenza -->
          <g v-if="origin && geo">
            <circle :cx="origin.x" :cy="origin.y" r="6" fill="none" stroke="#ffffff" stroke-width="1.5" class="world-pulse" />
            <circle :cx="origin.x" :cy="origin.y" :r="5.5 * k" fill="#ffffff" stroke="#ee7623" stroke-width="2.5" />
            <text :x="origin.x + 4" :y="origin.y + 26 * k" text-anchor="middle" class="font-mono" :font-size="12 * k" font-weight="500" letter-spacing=".06em" fill="#ffffff" paint-order="stroke" stroke="#16120e" stroke-width="4">SANTA GIUSTINA IN COLLE</text>
          </g>
      </svg>
      <p v-if="!geo" class="absolute inset-0 grid place-items-center font-mono text-[12px] uppercase tracking-[.12em] text-white/40">…</p>
      <!-- Sfumature: testo leggibile a sinistra, stacco morbido in basso -->
      <div class="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#16120e_0%,rgb(22_18_14/.85)_28%,rgb(22_18_14/0)_52%)] lg:block" />
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,#16120e,rgb(22_18_14/0))]" />
    </div>

    <!-- Titolo e descrizione, sopra il globo su desktop -->
    <div class="section-pad relative z-10 !pb-0 lg:!pb-[110px]">
      <div v-reveal class="wrap">
        <div class="max-w-[520px]">
          <h2 class="display text-[clamp(3rem,7vw,6rem)] !text-white">{{ $t('world.t1') }}<br><span class="text-brand">{{ $t('world.t2') }}</span></h2>
          <p class="mt-6 text-[17px] leading-[1.7]">{{ $t('world.p') }}</p>
          <button
            type="button"
            class="mt-7 inline-flex items-center gap-2 border-b-2 border-brand pb-1 font-mono text-[12px] font-medium uppercase tracking-[.1em] text-brand transition hover:border-white hover:text-white disabled:opacity-40"
            :disabled="playing || !geo"
            @click="replay"
          >
            ↻ {{ $t('world.replay') }}
          </button>
        </div>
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
  to { transform: scale(3.4); opacity: 0; }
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
