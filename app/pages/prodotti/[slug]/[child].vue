<script setup lang="ts">
import type { ProfileShape } from '~/components/ProfileDrawing.vue'

const route = useRoute()
const { t } = useI18n()
const { familyBySlug, childBySlug, steps, faq } = useContent()

const family = computed(() => familyBySlug(String(route.params.slug)))
const child = computed(() => childBySlug(family.value, String(route.params.child)))

if (!family.value || !child.value) {
  throw createError({ statusCode: 404, statusMessage: t('prod.notFound'), fatal: true })
}

const SHAPES: Record<string, ProfileShape> = {
  'coprifili': 'coprifilo',
  'masselli-piallati': 'massello',
  'frangisole': 'frangisole',
  'fermavetri': 'fermavetro',
  'angolari': 'angolo',
  'corrimano': 'corrimano',
  'profili-tondi': 'tondo',
}
const shape = computed<ProfileShape>(() => SHAPES[child.value?.slug ?? ''] ?? 'angolare')

const siblings = computed(() => (family.value?.children ?? []).filter(c => c.slug !== child.value?.slug))

// Slug giusti in ogni lingua per il selettore lingua e gli hreflang
const baseFamily = familyBase.find(f => f.slug === family.value!.slug)!
const baseChild = baseFamily.children!.find(c => c.slug === child.value!.slug)!
useSetI18nParams()({
  it: { slug: baseFamily.slug, child: baseChild.slug },
  en: { slug: baseFamily.en, child: baseChild.en },
})

watchEffect(() => {
  const f = family.value
  const c = child.value
  if (!f || !c) return
  const path = c.to
  usePageSeo({
    title: c.seoTitle,
    description: c.seoDescription,
    path,
    image: c.image,
    jsonLd: [
      breadcrumbLd([
        { name: t('crumb.home'), path: '/' },
        { name: t('nav.products'), path: '/prodotti' },
        { name: f.name, path: f.to },
        { name: c.name, path },
      ]),
      faqLd(faq(c.faqs)),
    ],
  })
})
</script>

<template>
  <div v-if="family && child">
    <PageHeader
      :title="child.seoTitle"
      :intro="child.text"
      :crumbs="[{ name: $t('nav.products'), to: { name: 'prodotti' } }, { name: family.name, to: family.to }, { name: child.name }]"
      :shape="shape"
    />

    <section class="section-pad bg-paper">
      <div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div class="lg:col-span-7">
          <div class="border-2 border-ink bg-cream">
            <NuxtImg format="webp" :src="child.image" :alt="$t('prod.alt', { name: child.name })" width="1400" height="933" fetchpriority="high" class="photo-ink aspect-[3/2] w-full object-cover" />
          </div>
        </div>

        <div class="lg:col-span-5">
          <div class="space-y-4 text-[17px] leading-[1.75]">
            <p v-for="p in child.body" :key="p" v-reveal>{{ p }}</p>
          </div>

          <SpecSheet class="mt-10" :shape="shape" :rows="child.specs" :examples="child.examples" :examples-title="child.examplesTitle" :examples-note="child.examplesNote" :examples-first-col="child.examplesFirstCol" :quote-to="{ name: 'contatti', query: { prodotto: family.slug, dettaglio: child.name } }" />

          <h2 v-reveal class="display mt-10 text-[32px]">{{ $t('prod.uses') }}</h2>
          <ul class="mt-3 grid gap-2 text-[16px]">
            <li v-for="(u, i) in child.uses" :key="u" v-reveal="100 + i * 80" class="reveal-x flex gap-3"><span class="font-mono text-brand-ink" aria-hidden="true">→</span>{{ u }}</li>
          </ul>

          <div v-reveal class="mt-10 flex flex-wrap gap-3">
            <NuxtLinkLocale :to="{ name: 'contatti', query: { prodotto: family.slug, dettaglio: child.name } }" class="btn">{{ $t('cta.btn') }}</NuxtLinkLocale>
            <a :href="company.phoneHref" class="btn btn-secondary"><span role="img" :aria-label="$t('nav.phone')">☎</span> {{ company.phone }}</a>
          </div>
        </div>
      </div>
    </section>

    <section v-if="siblings.length" class="section-pad bg-sand">
      <div class="wrap">
        <h2 v-reveal class="display text-[clamp(2.4rem,5vw,4rem)]">{{ $t('prod.sibling', { name: family.name }) }}</h2>
        <ul class="mt-8 grid gap-5 sm:grid-cols-3">
          <li v-for="c in siblings" :key="c.slug" v-reveal>
            <NuxtLinkLocale :to="c.to" class="group block border-2 border-ink bg-paper">
              <NuxtImg format="webp" :src="c.image" alt="" width="500" height="333" loading="lazy" class="photo-ink aspect-[3/2] w-full object-cover" />
              <span class="display block border-t-2 border-ink p-4 text-[28px] transition group-hover:bg-brand">{{ c.name }}</span>
            </NuxtLinkLocale>
          </li>
        </ul>
        <p class="mt-8"><NuxtLinkLocale :to="family.to" class="font-mono text-[13px] font-medium uppercase tracking-[.1em] text-brand-ink underline underline-offset-4">{{ $t('prod.back', { name: family.name }) }}</NuxtLinkLocale></p>
      </div>
    </section>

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

    <ProductFaq :items="faq(child.faqs)" />
    <HomeContactCta />
  </div>
</template>
