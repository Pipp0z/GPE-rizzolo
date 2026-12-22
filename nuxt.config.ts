import tailwindcss from '@tailwindcss/vite'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'
// URL pubblico completo (con l'eventuale sottocartella) e solo dominio: site-config e i18n aggiungono già la sottocartella da soli
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://www.gperizzolo.it'
const siteOrigin = new URL(siteUrl).origin

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/image', '@nuxt/fonts', '@nuxtjs/i18n', '@nuxtjs/sitemap', '@nuxtjs/robots'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
    // Librerie del mappamondo preparate già all'avvio del server di sviluppo: se Vite le scopre solo
    // al primo caricamento della pagina, le ricalcola a sessione in corso e le pagine aperte falliscono
    // con "Failed to fetch dynamically imported module"
    optimizeDeps: {
      include: ['d3-geo', 'topojson-client']
    }
  },

  site: {
    url: siteOrigin,
    name: 'G.P.E. Rizzolo',
    defaultLocale: 'it'
  },

  runtimeConfig: {
    // Server-only: configurazione SMTP per il form contatti
    smtp: {
      host: '',
      port: 587,
      user: '',
      pass: '',
      from: '',
      to: 'info@gperizzolo.it'
    },
    public: {
      siteUrl
    }
  },

  i18n: {
    defaultLocale: 'it',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    baseUrl: siteOrigin,
    locales: [
      { code: 'it', language: 'it-IT', name: 'Italiano', file: 'it.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
      // { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      // { code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' },
    ],
    // Indirizzi tradotti per le lingue diverse dall'italiano (chiave = nome della pagina).
    // Gli slug dei prodotti in inglese stanno in app/utils/site.ts (campo `en` di familyBase).
    customRoutes: 'config',
    pages: {
      'prodotti': { en: '/products' },
      'prodotti-slug': { en: '/products/[slug]' },
      'prodotti-slug-child': { en: '/products/[slug]/[child]' },
      'su-misura': { en: '/made-to-measure' },
      'azienda': { en: '/company' },
      'certificazioni': { en: '/certifications' },
      'contatti': { en: '/contact' },
    },
  },

  // robots.txt vale solo alla radice del dominio: in una sottocartella (GitHub Pages) non va generato
  robots: { robotsTxt: baseURL === '/' },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: ['/privacy']
  },

  image: {
    provider: 'none',
    alias: { '/images': `${baseURL}images` },
    format: ['webp'],
    screens: { xs: 320, sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536 },
    quality: 78
  },

  fonts: {
    families: [
      { name: 'DM Sans', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Barlow Condensed', provider: 'google', weights: [600, 700, 800] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] }
    ]
  },

  // Redirect permanenti dagli URL del vecchio sito WordPress
  routeRules: {
    '/chi-siamo': { redirect: { to: `${baseURL}azienda`, statusCode: 301 } },
    '/chi-siamo/': { redirect: { to: `${baseURL}azienda`, statusCode: 301 } },
    '/la-nostra-produzione': { redirect: { to: `${baseURL}prodotti`, statusCode: 301 } },
    '/la-nostra-produzione/': { redirect: { to: `${baseURL}prodotti`, statusCode: 301 } },
    '/news': { redirect: { to: `${baseURL}`, statusCode: 301 } },
    '/news/': { redirect: { to: `${baseURL}`, statusCode: 301 } },
    '/lazienda-gpe-rizzolo-snc-profili-in-legno-di-qualita-dal-1960-31010-fratte-di-santa-giustina-in-colle-pd-profili-per-quadri-angolari-battiscopa-masselli-vari-corrimano-realizzazioni-speciali-varie-pro': { redirect: { to: `${baseURL}azienda`, statusCode: 301 } },
    '/lazienda-gpe-rizzolo-snc-profili-in-legno-di-qualita-dal-1960-31010-fratte-di-santa-giustina-in-colle-pd-profili-per-quadri-angolari-battiscopa-masselli-vari-corrimano-realizzazioni-speciali-varie-pro/': { redirect: { to: `${baseURL}azienda`, statusCode: 301 } },
  },

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'it' },
      meta: [{ name: 'theme-color', content: '#e87524' }],
      // Favicon: solo il simbolo GPE su sfondo trasparente (si vede anche con le schede in tema scuro)
      link: [
        { rel: 'icon', href: `${baseURL}favicon.ico`, sizes: '48x48' },
        { rel: 'icon', type: 'image/png', href: `${baseURL}favicon.png`, sizes: '192x192' },
        { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon.png` },
      ]
    }
  }
})
