<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const { families, familyBySlug, steps, faq } = useContent()
const family = computed(() => familyBySlug(String(route.params.slug)))

if (!family.value) {
  throw createError({ statusCode: 404, statusMessage: t('prod.notFound'), fatal: true })
}

const SHAPES: Record<string, 'cornice' | 'battiscopa' | 'corrimano' | 'fermavetro' | 'coprifilo' | 'perlinato' | 'semilavorato' | 'angolo' | 'boiserie' | 'quadro' | 'sauna' | 'angolare' | 'tondo'> = {
  'profili-per-saune': 'sauna',
  'semilavorati': 'semilavorato',
  'perlinati': 'perlinato',
  'profili-per-quadri': 'quadro',
  'boiserie': 'boiserie',
  'battiscopa': 'battiscopa',
  'profili-per-serramenti': 'coprifilo',
  'profili-di-finitura': 'angolo',
}

// Prodotti consigliati: scelti a mano in utils/site.ts (familyBase.related)
const related = computed(() => family.value!.related.map(s => families.value.find(f => f.slug === s)!).filter(Boolean))

// Slug giusto in ogni lingua per il selettore lingua e gli hreflang (gli URL inglesi hanno slug tradotti)
const base = familyBase.find(f => f.slug === family.value!.slug)!
useSetI18nParams()({ it: { slug: base.slug }, en: { slug: base.en } })

watchEffect(() => {
  const f = family.value
  if (!f) return
  const path = f.to
  usePageSeo({
    title: f.seoTitle,
    description: f.seoDescription,
    path,
    image: f.image,
    jsonLd: [
      breadcrumbLd([{ name: t('crumb.home'), path: '/' }, { name: t('nav.products'), path: '/prodotti' }, { name: f.name, path }]),
      faqLd(faq(f.faqs)),
    ],
  })
})
</script>

<template>
  <div v-if="family">
    <PageHeader
      :title="family.seoTitle"
      :intro="family.intro"
      :crumbs="[{ name: $t('nav.products'), to: { name: 'prodotti' } }, { name: family.name }]"
      :shape="SHAPES[family.slug] ?? 'battiscopa'"
    />

    <section v-if="family.children?.length" class="bg-sand py-8 sm:py-10">
      <div class="wrap">
        <h2 v-reveal class="display text-[clamp(2rem,4vw,3rem)]">{{ $t('prod.childProducts') }}</h2>
        <ul class="mt-5 grid gap-4 md:grid-cols-2">
          <li v-for="(c, i) in family.children" :key="c.slug" v-reveal>
            <NuxtLinkLocale
              :to="c.to"
              :aria-label="`${$t('prod.moreInfo')}: ${c.name}`"
              class="group flex h-full flex-col overflow-hidden border-2 border-ink bg-paper shadow-[4px_4px_0_#16120e] transition-shadow hover:shadow-[6px_6px_0_#e8b94f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-ink md:flex-row"
            >
              <div class="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b-2 border-ink bg-cream md:aspect-auto md:w-[38%] md:border-b-0 md:border-r-2">
                <NuxtImg format="webp" :src="c.image" alt="" width="700" height="467" loading="lazy" class="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
                <span class="absolute left-3 top-3 bg-ink px-2 py-1 font-mono text-[11px] text-white">{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <div class="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                <h3 class="display text-[28px]">{{ c.name }}</h3>
                <p class="mt-2 text-[14px] leading-relaxed text-muted">{{ c.text }}</p>
                <div v-if="c.uses.length" class="mt-3 border-t border-line pt-3">
                  <p class="font-mono text-[10px] font-medium uppercase tracking-[.12em] text-muted">{{ $t('prod.uses') }}</p>
                  <p class="mt-1 text-[13px] leading-snug">{{ c.uses.join(', ') }}</p>
                </div>
                <div class="mt-auto pt-5">
                  <span class="inline-flex items-center gap-2 border-b-2 border-brand-ink pb-1 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-brand-ink transition group-hover:border-ink group-hover:text-ink">
                    {{ $t('prod.moreInfo') }}
                    <span aria-hidden="true" class="text-base transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </div>
            </NuxtLinkLocale>
          </li>
        </ul>
      </div>
    </section>

    <section class="section-pad bg-paper">
      <div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div class="lg:col-span-7">
          <div class="border-2 border-ink bg-cream" :class="['profili-per-quadri', 'perlinati', 'profili-per-serramenti'].includes(family.slug) ? 'mx-auto max-w-[560px]' : ''">
            <NuxtImg
              format="webp"
              :src="family.image"
              :alt="$t('prod.alt', { name: family.name })"
              :width="['profili-per-quadri', 'perlinati'].includes(family.slug) ? 900 : family.slug === 'profili-per-serramenti' ? 800 : 1400"
              :height="family.slug === 'perlinati' ? 1352 : family.slug === 'profili-per-quadri' ? 1204 : family.slug === 'profili-per-serramenti' ? 1200 : 933"
              :quality="['profili-per-quadri', 'perlinati', 'profili-per-serramenti'].includes(family.slug) ? 90 : undefined"
              fetchpriority="high"
              class="photo-ink w-full object-cover"
              :class="[
                family.slug === 'perlinati' ? 'aspect-[2/3]' : ['profili-per-quadri', 'profili-per-serramenti'].includes(family.slug) ? 'aspect-[3/4]' : 'aspect-[3/2]',
                family.slug === 'profili-per-serramenti' ? 'object-contain' : '',
              ]"
            />
          </div>
        </div>

        <div class="lg:col-span-5">
          <div class="space-y-4 text-[17px] leading-[1.75]">
            <p v-for="p in family.body" :key="p" v-reveal>{{ p }}</p>
          </div>

          <div v-if="family.quality" class="mt-10">
            <h2 v-reveal class="display text-[32px]">{{ family.quality.title }}</h2>
            <p v-reveal class="mt-3 text-[16px] leading-relaxed">{{ family.quality.intro }}</p>
            <ul class="mt-4 grid gap-3 border-t-2 border-ink pt-4 text-[16px] leading-relaxed">
              <li v-for="(q, i) in family.quality.points" :key="q.title" v-reveal="100 + i * 80" class="reveal-x flex gap-3">
                <span class="font-mono text-brand-ink" aria-hidden="true">→</span>
                <span><strong>{{ q.title }}</strong>: {{ q.text }}</span>
              </li>
            </ul>
            <SpecCustomBox class="mt-6" :quote-to="{ name: 'contatti', query: { prodotto: family.slug } }" />
          </div>
          <SpecSheet v-else class="mt-10":shape="SHAPES[family.slug] ?? 'battiscopa'" :rows="family.specs" :examples="family.examples" :examples-title="family.examplesTitle" :examples-note="family.examplesNote" :examples-first-col="family.examplesFirstCol" :quote-to="{ name: 'contatti', query: { prodotto: family.slug } }" />

          <h2 v-reveal class="display mt-10 text-[32px]">{{ $t('prod.uses') }}</h2>
          <ul class="mt-3 grid gap-2 text-[16px]">
            <li v-for="(u, i) in family.uses" :key="u" v-reveal="100 + i * 80" class="reveal-x flex gap-3"><span class="font-mono text-brand-ink" aria-hidden="true">→</span>{{ u }}</li>
          </ul>

          <div v-reveal class="mt-10 flex flex-wrap gap-3">
            <NuxtLinkLocale :to="{ name: 'contatti', query: { prodotto: family.slug } }" class="btn">{{ $t('cta.btn') }}</NuxtLinkLocale>
            <a :href="company.phoneHref" class="btn btn-secondary"><span role="img" :aria-label="$t('nav.phone')">☎</span> {{ company.phone }}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section-pad bg-paper">
      <div class="wrap">
        <h2 v-reveal class="display text-[clamp(2.4rem,5vw,4rem)]">{{ $t('prod.related') }}</h2>
        <ul class="mt-8 grid gap-5 sm:grid-cols-3">
          <li v-for="f in related" :key="f.slug" v-reveal>
            <NuxtLinkLocale :to="f.to" class="group block border-2 border-ink bg-paper">
              <NuxtImg format="webp" :src="f.image" alt="" width="500" height="333" loading="lazy" class="photo-ink aspect-[3/2] w-full object-cover" />
              <span class="display block border-t-2 border-ink p-4 text-[28px] transition group-hover:bg-brand">{{ f.name }}</span>
            </NuxtLinkLocale>
          </li>
        </ul>
      </div>
    </section>
    <!-- Come richiedere un preventivo -->
    <section class="section-pad bg-brand text-ink">
      <div class="wrap grid items-start gap-10 lg:grid-cols-12">
        <h2 v-reveal class="display text-[clamp(2.4rem,5vw,4rem)] !text-ink lg:col-span-4">{{ $t('prod.how') }}</h2>
        <ol class="grid gap-0 sm:grid-cols-3 lg:col-span-8">
          <li v-for="(s, i) in steps" :key="s.n" v-reveal="150 + i * 150" class="border-t-2 border-ink py-5 sm:pr-6">
            <span class="display text-[44px]">{{ s.n }}</span>
            <h3 class="display text-[26px] !text-ink">{{ s.title }}</h3>
            <p class="mt-1 text-[15px]">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <ProductFaq :items="faq(family.faqs)" />
    <HomeContactCta />
  </div>
</template>
