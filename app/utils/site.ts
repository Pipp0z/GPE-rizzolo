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
  { key: 'custom', href: '/#su-misura' },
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

export const mailto = (subject: string) =>
  `mailto:${company.email}?subject=${encodeURIComponent(subject)}`
