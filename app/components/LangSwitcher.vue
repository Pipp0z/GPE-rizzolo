<script setup lang="ts">
withDefaults(defineProps<{ dark?: boolean }>(), { dark: false })

const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()
const route = useRoute()
const available = computed(() => locales.value.map(l => (typeof l === 'string' ? { code: l, language: l } : l)))

// Le schede prodotto hanno slug tradotti (es. battiscopa → skirting-boards): qui si traducono dall'indirizzo corrente.
// Serve perché il selettore viene disegnato prima della pagina, quindi non può aspettare useSetI18nParams.
function linkFor(code: string) {
  const name = String(route.name ?? '').split('___')[0]
  if (name === 'prodotti-slug' || name === 'prodotti-slug-child') {
    const fam = familyBase.find(f => f.slug === route.params.slug || f.en === route.params.slug)
    const child = fam?.children?.find(c => c.slug === route.params.child || c.en === route.params.child)
    if (fam) {
      const params = child ? { slug: slugFor(fam, code), child: slugFor(child, code) } : { slug: slugFor(fam, code) }
      return localePath({ name, params, query: route.query }, code as 'it' | 'en')
    }
  }
  return switchLocalePath(code as 'it' | 'en')
}
</script>

<template>
  <ul class="flex items-center gap-1 font-mono text-[12px] font-medium uppercase tracking-[.1em]" :aria-label="$t('nav.lang')">
    <li v-for="l in available" :key="l.code">
      <NuxtLink
        :to="linkFor(l.code)"
        :hreflang="l.language"
        :lang="l.code"
        class="px-2 py-1 transition"
        :class="[
          l.code === locale ? 'bg-brand text-ink' : (dark ? 'text-white/70 hover:text-white' : 'text-ink hover:text-brand-ink'),
        ]"
        :aria-current="l.code === locale ? 'true' : undefined"
      >{{ l.code }}</NuxtLink>
    </li>
  </ul>
</template>
