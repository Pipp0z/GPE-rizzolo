import type { RouteLocationNamedRaw } from 'vue-router'

export const company = {
  name: 'G.P.E. Rizzolo',
  legalName: 'G.P.E. Rizzolo snc',
  since: 1960,
  address: {
    street: 'Via Pio X°, 35',
    zip: '35010',
    city: 'Santa Giustina in Colle',
    province: 'PD',
  },
  phone: '+39 049 5790523',
  phoneHref: 'tel:+390495790523',
  email: 'info@gperizzolo.it',
  vat: '00042850289',
  /** Orari di apertura (lun–ven). Il sabato si riceve su appuntamento: è solo nel testo, non nei dati per Google. */
  hours: [{ opens: '08:00', closes: '12:00' }, { opens: '13:30', closes: '18:00' }],
  partners: ['Paolo', 'Elio'],
}

/**
 * Chiusure straordinarie (ferie, festività). Date AAAA-MM-GG, entrambe comprese.
 * `reason` sceglie il testo in i18n (closure.reason.*): holidays = festività natalizie, summer = ferie estive, other = generico.
 * La fascia in cima al sito compare `closureNoticeDays` giorni prima e sparisce dopo l'ultimo giorno di chiusura.
 * Ricordarsi di impostare le stesse date anche come "Orari speciali" nel Profilo dell'Attività su Google.
 */
export const closures: { from: string, to: string, reason: 'holidays' | 'summer' | 'other' }[] = [
  { from: '2026-12-23', to: '2027-01-06', reason: 'holidays' },
]
export const closureNoticeDays = 14

export const socials = [
  { name: 'Instagram', href: 'https://www.instagram.com/gpe_rizzolo/' },
  { name: 'YouTube', href: 'https://www.youtube.com/channel/UCQkj1cOTQMWi18hqT2lkp6A' },
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100077918561946' },
]

export const navLinks = [
  { key: 'products', href: '/prodotti' },
  { key: 'custom', href: '/su-misura' },
  { key: 'company', href: '/azienda' },
  { key: 'certs', href: '/certificazioni' },
]

export const img = (name: string) => `/images/${name}.webp`

export const images = {
  hero: img('blocchetti-legno-massello-gpe-rizzolo'),
  /** Anteprima per i link condivisi (social, WhatsApp, email): in JPG perché alcune app non gestiscono bene il WebP */
  share: '/images/blocchetti-legno-massello-gpe-rizzolo.jpg',
  custom: '/images/su-misura.jpg',
  essenze: '/images/essenze-legno-campioni.webp',
  logo: '/images/logo.png',
  logoWhite: '/images/logo-bianco.png',
}

export interface SpecRow {
  label: string
  value: string
}

export interface FaqItem {
  q: string
  a: string
}

/** Esempio di lavorazione realizzata (misure indicative, il resto su richiesta) */
export interface SpecExample {
  section: string
  essence: string
  finish: string
}

export interface FamilyChild {
  slug: string
  /** Slug nella lingua corrente (indirizzo della pagina) */
  localSlug: string
  /** Link alla pagina, da passare a NuxtLinkLocale / localePath */
  to: RouteLocationNamedRaw
  name: string
  /** Frase breve (card e intro della pagina) */
  text: string
  seoTitle: string
  seoDescription: string
  body: string[]
  uses: string[]
  examples: SpecExample[]
  /** Titolo e nota della tabella esempi, se diversi da quelli generali (es. "Misure standard") */
  examplesTitle?: string
  examplesNote?: string
  /** Intestazione della prima colonna della tabella esempi, se diversa da "Sezione" */
  examplesFirstCol?: string
  /** Domande frequenti specifiche del prodotto */
  faqs: FaqItem[]
  image: string
  /** Righe della scheda tecnica, già adattate al prodotto */
  specs: SpecRow[]
  /** Link a una scheda tecnica scaricabile (PDF) */
  pdf?: string
}

export interface Family {
  slug: string
  /** Slug nella lingua corrente (indirizzo della pagina) */
  localSlug: string
  /** Link alla pagina, da passare a NuxtLinkLocale / localePath */
  to: RouteLocationNamedRaw
  /** Slug dei prodotti consigliati */
  related: string[]
  name: string
  /** Titolo SEO (senza suffisso brand) */
  seoTitle: string
  /** Meta description */
  seoDescription: string
  intro: string
  body: string[]
  uses: string[]
  examples: SpecExample[]
  /** Titolo e nota della tabella esempi, se diversi da quelli generali (es. "Misure standard") */
  examplesTitle?: string
  examplesNote?: string
  /** Intestazione della prima colonna della tabella esempi, se diversa da "Sezione" */
  examplesFirstCol?: string
  /** Righe della scheda tecnica, già adattate al prodotto */
  specs: SpecRow[]
  /** Blocco "Lavorazione e qualità": se presente sostituisce la scheda tecnica */
  quality?: { title: string, intro: string, points: { title: string, text: string }[] }
  /** Domande frequenti specifiche del prodotto */
  faqs: FaqItem[]
  image: string
  cover?: string
  /** Prodotti compresi in questa categoria */
  children?: FamilyChild[]
}

/** Struttura delle famiglie: i testi stanno nei file di traduzione (i18n/locales).
 *  `slug` è l'indirizzo italiano (e l'identificativo interno), `en` quello della versione inglese.
 *  `related`: prodotti consigliati in fondo alla scheda, scelti a mano (slug italiani).
 *  `specHide`: righe della scheda tecnica da non mostrare (essences, production, origin, sizes, finishes, cert). */
export const familyBase: { slug: string, en: string, image: string, cover?: string, related: string[], specHide?: string[], children?: { slug: string, en: string, image: string, specHide?: string[] }[] }[] = [
  { slug: 'battiscopa', en: 'skirting-boards', image: '/images/battiscopa.webp', cover: '/images/battiscopa.webp', related: ['profili-per-serramenti', 'profili-di-finitura', 'boiserie'], specHide: ['production', 'sizes'] },
  { slug: 'profili-per-quadri', en: 'picture-frame-mouldings', image: '/images/profili-quadri-cornice-paesaggio.webp', cover: '/images/profili-quadri-cornice-paesaggio.webp', related: ['boiserie', 'profili-di-finitura', 'semilavorati'], specHide: ['production'] },
  {
    slug: 'profili-per-serramenti', en: 'window-door-profiles', image: '/images/profili-serramenti-finestra.webp', cover: '/images/profili-serramenti-finestra.webp', related: ['battiscopa', 'perlinati', 'semilavorati'],
    children: [
      { slug: 'fermavetri', en: 'glazing-beads', image: img('fermavetri-legno-sagome'), specHide: ['origin'] },
      { slug: 'coprifili', en: 'architraves', image: img('coprifili-legno-serramenti'), specHide: ['origin', 'sizes'] },
    ],
  },
  {
    slug: 'perlinati', en: 'tongue-and-groove-boards', image: '/images/perlinati-facciata.webp', cover: '/images/perlinati-facciata.webp', related: ['profili-per-saune', 'boiserie', 'semilavorati'],
    children: [
      { slug: 'frangisole', en: 'sunshades', image: img('frangisole-legno-larice') },
      { slug: 'masselli-piallati', en: 'planed-solid-timber', image: img('masselli-piallati-legno') },
    ],
  },
  { slug: 'profili-per-saune', en: 'sauna-profiles', image: '/images/sauna-legno-secchio.webp', cover: '/images/sauna-legno-secchio.webp', related: ['perlinati', 'semilavorati', 'profili-di-finitura'], specHide: ['sizes', 'cert'] },
  { slug: 'semilavorati', en: 'semi-finished-products', image: '/images/semilavorati.webp', cover: '/images/semilavorati.webp', related: ['perlinati', 'profili-per-serramenti', 'profili-per-quadri'], specHide: ['essences', 'production', 'origin', 'sizes', 'finishes', 'cert'] },
  {
    slug: 'profili-di-finitura', en: 'finishing-profiles', image: '/images/profili-legno-finitura.webp', cover: '/images/profili-legno-finitura.webp', related: ['battiscopa', 'boiserie', 'profili-per-quadri'],
    children: [
      { slug: 'profili-tondi', en: 'round-profiles', image: img('profili-tondi-legno'), specHide: ['origin'] },
      { slug: 'angolari', en: 'angle-profiles', image: img('angolari-legno-essenze-tinte') },
      { slug: 'corrimano', en: 'handrails', image: img('corrimano-legno-massello') },
    ],
  },
  { slug: 'boiserie', en: 'wall-panelling', image: '/images/boiserie.webp', cover: '/images/boiserie.webp', related: ['profili-di-finitura', 'profili-per-quadri', 'profili-per-saune'] },
]

/** Slug di un prodotto nella lingua richiesta (l'italiano è quello di base) */
export const slugFor = (item: { slug: string, en: string }, locale: string) => (locale === 'en' ? item.en : item.slug)

/** Coordinate della sede per Google (schema.org): punto del civico Via Pio X 35 (geocodifica Esri, precisione "PointAddress") */
export const geo = { latitude: 45.57672, longitude: 11.89997 }

export const certificationImages = [
  { key: 'fsc', name: 'FSC® C184281', image: '/images/cert-fsc.webp' },
  { key: 'iso', name: 'ISO 14001:2015', image: '/images/cert-ukas.webp' },
]

export const brochureFiles = [
  { key: 'it', href: '/docs/brochure-gpe-it.pdf' },
  { key: 'en', href: '/docs/brochure-gpe-en.pdf' },
]

/** [longitudine, latitudine] */
export type LonLat = [number, number]

export interface RouteLeg {
  mode: 'truck' | 'ship'
  /** Tappe in ordine: le rotte seguono le direttrici stradali, non la linea d'aria */
  points: LonLat[]
}

export interface ExportCountry {
  /** Chiave dei testi (world.c.<key>) */
  key: string
  /** Codice ISO numerico (id dei paesi nella mappa) */
  iso: string
  /** Punto d'arrivo sulla mappa */
  dest: LonLat
  legs: RouteLeg[]
}

/** Sede e punto di partenza delle rotte (Santa Giustina in Colle, PD) */
export const mapOrigin: LonLat = [11.9, 45.57]
export const homeCountry = { key: 'it', iso: '380' }

// Tappe intermedie comuni
const via = {
  verona: [10.99, 45.44], milano: [9.19, 45.46], trento: [11.12, 46.07], brennero: [11.5, 47.0],
  monaco: [11.58, 48.14], udine: [13.24, 46.06], trieste: [13.77, 45.65],
} satisfies Record<string, LonLat>

/** Paesi in cui lavoriamo, nell'ordine in cui si animano sulla mappa */
export const exportCountries: ExportCountry[] = [
  { key: 'fr', iso: '250', dest: [2.35, 48.86], legs: [{ mode: 'truck', points: [mapOrigin, via.verona, via.milano, [7.69, 45.07], [6.67, 45.2], [4.84, 45.76], [3.08, 46.99], [2.35, 48.86]] }] },
  { key: 'es', iso: '724', dest: [-3.7, 40.42], legs: [{ mode: 'truck', points: [mapOrigin, via.verona, via.milano, [8.93, 44.41], [7.27, 43.7], [3.88, 43.61], [2.17, 41.39], [-0.88, 41.65], [-3.7, 40.42]] }] },
  { key: 'de', iso: '276', dest: [13.4, 52.52], legs: [{ mode: 'truck', points: [mapOrigin, via.trento, via.brennero, via.monaco, [11.08, 49.45], [12.37, 51.34], [13.4, 52.52]] }] },
  { key: 'at', iso: '040', dest: [16.37, 48.21], legs: [{ mode: 'truck', points: [mapOrigin, via.udine, [13.85, 46.61], [15.44, 47.07], [16.37, 48.21]] }] },
  { key: 'nl', iso: '528', dest: [4.9, 52.37], legs: [{ mode: 'truck', points: [mapOrigin, via.trento, via.brennero, via.monaco, [9.18, 48.78], [8.68, 50.11], [6.96, 50.94], [5.12, 52.09], [4.9, 52.37]] }] },
  { key: 'pl', iso: '616', dest: [21.01, 52.23], legs: [{ mode: 'truck', points: [mapOrigin, via.udine, [13.85, 46.61], [16.37, 48.21], [16.61, 49.2], [19.02, 50.26], [21.01, 52.23]] }] },
  { key: 'mk', iso: '807', dest: [21.43, 41.99], legs: [{ mode: 'truck', points: [mapOrigin, via.trieste, [14.51, 46.06], [15.98, 45.81], [18.0, 45.16], [20.45, 44.79], [21.9, 43.32], [21.43, 41.99]] }] },
  {
    key: 'gb', iso: '826', dest: [-0.13, 51.51], legs: [
      { mode: 'truck', points: [mapOrigin, via.verona, via.milano, [9.0, 45.95], [8.57, 46.56], [7.59, 47.56], [7.75, 48.57], [4.03, 49.26], [1.86, 50.95]] },
      { mode: 'ship', points: [[1.86, 50.95], [1.31, 51.13]] },
      { mode: 'truck', points: [[1.31, 51.13], [-0.13, 51.51]] },
    ],
  },
]

export const mailto = (subject: string) =>
  `mailto:${company.email}?subject=${encodeURIComponent(subject)}`
