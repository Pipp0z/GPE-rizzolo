import { familyBase } from '../../../app/utils/site'

// URL dinamici delle schede prodotto e sottoprodotto per la sitemap.
// In inglese gli slug sono tradotti (campo `en` in familyBase), quindi ogni lingua ha il suo indirizzo
// e ogni voce indica anche le versioni nelle altre lingue (hreflang).
function entries(paths: { it: string, en: string }, priority: number) {
  const alternatives = [
    { hreflang: 'it-IT', href: paths.it },
    { hreflang: 'en-GB', href: paths.en },
    { hreflang: 'x-default', href: paths.it },
  ]
  return [
    { loc: paths.it, _sitemap: 'it-IT', alternatives, changefreq: 'monthly' as const, priority },
    { loc: paths.en, _sitemap: 'en-GB', alternatives, changefreq: 'monthly' as const, priority },
  ]
}

export default defineSitemapEventHandler(() =>
  familyBase.flatMap(f => [
    ...entries({ it: `/prodotti/${f.slug}`, en: `/en/products/${f.en}` }, 0.8),
    ...(f.children ?? []).flatMap(c =>
      entries({ it: `/prodotti/${f.slug}/${c.slug}`, en: `/en/products/${f.en}/${c.en}` }, 0.7),
    ),
  ]),
)
