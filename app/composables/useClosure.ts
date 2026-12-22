/** Data locale in formato AAAA-MM-GG (confrontabile come stringa) */
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
const addDays = (s: string, n: number) => {
  const d = parseDay(s)
  d.setDate(d.getDate() + n)
  return isoDay(d)
}

/**
 * Chiusura straordinaria in corso o in arrivo (utils/site.ts → closures).
 * La data di oggi si legge solo nel browser: il sito può essere generato in anticipo
 * (nuxt generate), quindi sul server l'avviso non c'è e compare al caricamento.
 */
export function useClosure() {
  const { t, locale, localeProperties } = useI18n()
  const today = ref<string | null>(null)
  onMounted(() => { today.value = isoDay(new Date()) })

  const closure = computed(() => {
    const now = today.value
    if (!now) return null
    const c = closures.find(c => now <= c.to && now >= addDays(c.from, -closureNoticeDays))
    if (!c) return null

    const fmt = (s: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(localeProperties.value.language || locale.value, opts).format(parseDay(s))
    const long = { day: 'numeric', month: 'long' } as const
    const short = { day: 'numeric', month: 'short' } as const
    // Riapertura: primo giorno feriale dopo la chiusura
    let back = addDays(c.to, 1)
    while ([0, 6].includes(parseDay(back).getDay())) back = addDays(back, 1)

    return {
      /** true = siamo già chiusi, false = chiusura in arrivo */
      active: now >= c.from,
      title: t(`closure.title.${c.reason}`),
      fromShort: fmt(c.from, short).replace('.', ''),
      toShort: fmt(c.to, short).replace('.', ''),
      backDate: fmt(back, { weekday: 'long', ...long }),
      text: t('closure.banner', { reason: t(`closure.reason.${c.reason}`), from: fmt(c.from, long), to: fmt(c.to, long) }),
      back: t('closure.back', { date: fmt(back, { weekday: 'long', ...long }) }),
    }
  })

  return { closure }
}
