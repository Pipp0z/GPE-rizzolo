/** Contenuti localizzati: struttura da utils/site.ts, testi dai file i18n. */
export function useContent() {
  const { t, te, locale } = useI18n()
  const localePath = useLocalePath()
  /** Percorso di un file in public/ con la sottocartella del sito (es. /GPE-rizzolo/ su GitHub Pages) */
  const baseURL = useRuntimeConfig().app.baseURL
  const asset = (path: string) => `${baseURL.replace(/\/$/, '')}${path}`

  /** Esempi di produzione: chiavi ex1.s / ex1.e / ex1.f, ex2… (sezione, essenza, finitura) */
  const examples = (k: string): SpecExample[] => {
    const out: SpecExample[] = []
    for (let i = 1; te(`${k}.ex${i}.s`); i++) {
      // Essenza e finitura sono facoltative: se nessuna riga le ha, la colonna non si mostra
      out.push({ section: t(`${k}.ex${i}.s`), essence: te(`${k}.ex${i}.e`) ? t(`${k}.ex${i}.e`) : '', finish: te(`${k}.ex${i}.f`) ? t(`${k}.ex${i}.f`) : '' })
    }
    return out
  }

  /** FAQ del prodotto: chiavi faq1q / faq1a, faq2q… */
  const faqList = (k: string): FaqItem[] => {
    const out: FaqItem[] = []
    for (let i = 1; te(`${k}.faq${i}q`); i++) out.push({ q: t(`${k}.faq${i}q`), a: t(`${k}.faq${i}a`) })
    return out
  }

  const families = computed<Family[]>(() => familyBase.map((b) => {
    const k = `families.${b.slug}`
    // Si contano le chiavi nella lingua corrente (it ed en hanno le stesse chiavi).
    const list = (prefix: string) => {
      const out: string[] = []
      for (let i = 1; te(`${k}.${prefix}${i}`); i++) out.push(t(`${k}.${prefix}${i}`))
      return out
    }
    const localSlug = slugFor(b, locale.value)
    return {
      slug: b.slug,
      localSlug,
      to: { name: 'prodotti-slug', params: { slug: localSlug } },
      related: b.related,
      image: b.image,
      cover: b.cover,
      name: t(`${k}.name`),
      seoTitle: t(`${k}.seoTitle`),
      seoDescription: t(`${k}.seoDescription`),
      intro: t(`${k}.intro`),
      body: list('body'),
      uses: list('use'),
      examples: examples(k),
      examplesTitle: te(`${k}.exTitle`) ? t(`${k}.exTitle`) : undefined,
      examplesNote: te(`${k}.exNote`) ? t(`${k}.exNote`) : undefined,
      examplesFirstCol: te(`${k}.exCol`) ? t(`${k}.exCol`) : undefined,
      specs: specSheet(k, b.specHide),
      // Blocco "Lavorazione e qualità": se c'è, prende il posto della scheda tecnica
      quality: te(`${k}.quality.title`)
        ? {
            title: t(`${k}.quality.title`),
            intro: t(`${k}.quality.intro`),
            points: [1, 2, 3, 4, 5, 6].filter(i => te(`${k}.quality.p${i}t`)).map(i => ({ title: t(`${k}.quality.p${i}t`), text: t(`${k}.quality.p${i}`) })),
          }
        : undefined,
      faqs: faqList(k),
      children: b.children?.map((c) => {
        const ck = `children.${c.slug}`
        const clist = (prefix: string) => {
          const out: string[] = []
          for (let i = 1; te(`${ck}.${prefix}${i}`); i++) out.push(t(`${ck}.${prefix}${i}`))
          return out
        }
        const childSlug = slugFor(c, locale.value)
        return {
          slug: c.slug,
          localSlug: childSlug,
          to: { name: 'prodotti-slug-child', params: { slug: localSlug, child: childSlug } },
          image: c.image,
          name: t(`${ck}.name`),
          text: t(`${ck}.text`),
          seoTitle: t(`${ck}.seoTitle`),
          seoDescription: t(`${ck}.seoDescription`),
          body: clist('body'),
          uses: clist('use'),
          examples: examples(ck),
          examplesTitle: te(`${ck}.exTitle`) ? t(`${ck}.exTitle`) : undefined,
          examplesNote: te(`${ck}.exNote`) ? t(`${ck}.exNote`) : undefined,
          examplesFirstCol: te(`${ck}.exCol`) ? t(`${ck}.exCol`) : undefined,
          specs: specSheet(ck, c.specHide),
          faqs: faqList(ck),
        }
      }),
    }
  }))

  /** Cerca un prodotto per slug, in qualsiasi lingua (gli indirizzi inglesi hanno slug tradotti) */
  const familyBySlug = (slug: string) => {
    const base = familyBase.find(f => f.slug === slug || f.en === slug)
    return base && families.value.find(f => f.slug === base.slug)
  }
  const childBySlug = (family: Family | undefined, slug: string) => {
    const base = familyBase.find(f => f.slug === family?.slug)?.children?.find(c => c.slug === slug || c.en === slug)
    return base && family?.children?.find(c => c.slug === base.slug)
  }

  const nav = computed(() => navLinks.map(l => ({ label: t(`nav.${l.key}`), href: l.href })))

  const essences = computed(() => Array.from({ length: 8 }, (_, i) => t(`essence.${i + 1}`)))
  const otherProducts = computed(() => Array.from({ length: 4 }, (_, i) => t(`other.${i + 1}`)))
  const steps = computed(() => [1, 2, 3].map(n => ({ n: `0${n}`, title: t(`step.${n}t`), text: t(`step.${n}`) })))
  const history = computed(() => [1, 2, 3, 4].map(n => ({ label: t(`hist.${n}l`), title: t(`hist.${n}t`), text: t(`hist.${n}`) })))
  const values = computed(() => [1, 2, 3, 4, 5, 6].map(n => ({ name: t(`value.${n}`), text: t(`value.${n}t`) })))
  const goals = computed(() => [1, 2, 3, 4].map(n => ({ title: t(`goal.${n}`), text: t(`goal.${n}t`) })))
  const certifications = computed(() => certificationImages.map(c => ({
    name: c.name,
    image: c.image,
    href: asset(c.image),
    text: t(`cert.${c.key}`),
    alt: t(`cert.${c.key}Alt`),
  })))
  /** FAQ del prodotto + domanda generale sul preventivo */
  const faq = (items: FaqItem[]): FaqItem[] => [
    ...items,
    { q: t('faq.quoteQ'), a: t('faq.quoteA', { phone: company.phone }) },
  ]
  const brochures = computed(() => brochureFiles.map(b => ({ label: t(`brochure.${b.key}`), href: asset(b.href) })))

  /** Scheda tecnica di default. Con `k` (es. families.battiscopa) i valori si sovrascrivono
   *  con le chiavi `${k}.spec.essences`, `.origin`… ; `hide` toglie righe (es. ['production', 'sizes']). */
  function specSheet(k?: string, hide: string[] = []): SpecRow[] {
    const defaults: [string, string][] = [
      ['essences', t('spec.essencesV')],
      ['production', t('spec.productionV')],
      ['origin', t('spec.originV')],
      ['sizes', t('spec.onRequest')],
      ['finishes', t('spec.onRequest')],
      ['cert', t('spec.certV')],
    ]
    return defaults
      .filter(([id]) => !hide.includes(id))
      .map(([id, value]) => ({
        label: t(`spec.${id}`),
        value: k && te(`${k}.spec.${id}`) ? t(`${k}.spec.${id}`) : value,
      }))
  }

  return { asset, families, familyBySlug, childBySlug, nav, essences, otherProducts, steps, history, values, goals, certifications, brochures, faq, specSheet, localePath }
}
