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
  partners: ['Paolo', 'Elio'],
}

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
  name: string
  /** Frase breve (card e intro della pagina) */
  text: string
  seoTitle: string
  seoDescription: string
  body: string[]
  uses: string[]
  examples: SpecExample[]
  /** Domande frequenti specifiche del prodotto */
  faqs: FaqItem[]
  image: string
  /** Righe della scheda tecnica: sovrascrivono/integrano quelle di default */
  specs?: SpecRow[]
  /** Link a una scheda tecnica scaricabile (PDF) */
  pdf?: string
}

export interface Family {
  slug: string
  name: string
  /** Titolo SEO (senza suffisso brand) */
  seoTitle: string
  /** Meta description */
  seoDescription: string
  intro: string
  body: string[]
  uses: string[]
  examples: SpecExample[]
  /** Domande frequenti specifiche del prodotto */
  faqs: FaqItem[]
  image: string
  cover?: string
  gallery?: string[]
  /** Prodotti compresi in questa categoria */
  children?: FamilyChild[]
}

/** Struttura delle famiglie: i testi stanno nei file di traduzione (i18n/locales). */
export const familyBase: { slug: string, image: string, cover?: string, gallery?: string[], children?: { slug: string, image: string }[] }[] = [
  { slug: 'battiscopa', image: '/images/battiscopa.webp', cover: '/images/battiscopa.webp' },
  { slug: 'profili-per-quadri', image: '/images/profili-quadri-cornice-paesaggio.webp', cover: '/images/profili-quadri-cornice-paesaggio.webp', gallery: [img('profili-legno-cornici-quadri-2'), img('profili-legno-cornici-quadri-3'), img('profili-legno-cornici-quadri-4')] },
  {
    slug: 'profili-per-serramenti', image: '/images/profili-serramenti-finestra.webp', cover: '/images/profili-serramenti-finestra.webp',
    children: [{ slug: 'fermavetri', image: img('fermavetri-legno-sagome') }, { slug: 'coprifili', image: img('coprifili-fermavetri-legno-serramenti') }],
  },
  {
    slug: 'perlinati', image: '/images/perlinati-facciata.webp', cover: '/images/perlinati-facciata.webp',
    children: [{ slug: 'frangisole', image: img('frangisole-legno-larice') }, { slug: 'masselli-piallati', image: img('masselli-piallati-legno') }],
  },
  { slug: 'profili-per-saune', image: '/images/sauna-legno-secchio.webp', cover: '/images/sauna-legno-secchio.webp' },
  { slug: 'semilavorati', image: '/images/semilavorati.webp', cover: '/images/semilavorati.webp' },
  {
    slug: 'profili-di-finitura', image: '/images/profili-legno-finitura.webp', cover: '/images/profili-legno-finitura.webp',
    children: [
      { slug: 'profili-tondi', image: img('profili-tondi-legno') },
      { slug: 'angolari', image: img('angolari-legno-essenze-tinte') },
      { slug: 'corrimano', image: img('corrimano-legno-massello') },
    ],
  },
  { slug: 'boiserie', image: '/images/boiserie.webp', cover: '/images/boiserie.webp' },
]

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
