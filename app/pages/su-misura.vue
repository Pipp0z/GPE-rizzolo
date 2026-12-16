<script setup lang="ts">
import type { ProfileShape } from '~/components/ProfileDrawing.vue'

const { t } = useI18n()
const { families, essences, faq } = useContent()

/** Lavori realizzati su richiesta (foto in public/images) */
const gallery = computed(() => [
  { src: images.custom, w: 1600, h: 1067, label: t('cpage.gal1') },
  { src: '/images/doghe.jpg', w: 1400, h: 856, label: t('cpage.gal2') },
  { src: '/images/realizzazioni.jpg', w: 1400, h: 933, label: t('cpage.gal3') },
  { src: '/images/realizzazioni-2.jpg', w: 1400, h: 933, label: t('cpage.gal4') },
  { src: '/images/realizzazioni-4.jpg', w: 1400, h: 933, label: t('cpage.gal5') },
])
const shapes: ProfileShape[] = ['modanatura', 'cornice', 'schizzo']
// Ordine delle card: idea → disegno → campione (i numeri sono quelli delle chiavi cpage.wayN)
const ways = computed(() => [3, 1, 2].map(n => ({ title: t(`cpage.way${n}t`), text: t(`cpage.way${n}`), shape: shapes[n - 1] })))
const needs = computed(() => [1, 2, 3, 4, 5].map(n => t(`cpage.need${n}`)))
const capabilities = computed<SpecRow[]>(() => [
  { label: t('spec.production'), value: t('spec.productionV') },
  { label: t('cpage.qty'), value: t('cpage.qtyV') },
  { label: t('spec.finishes'), value: t('cpage.finV') },
  { label: t('spec.cert'), value: t('spec.certV') },
  { label: t('spec.origin'), value: t('spec.originV') },
])
const faqs = computed(() => faq([1, 2, 3, 4, 5].map(n => ({ q: t(`cpage.faq${n}q`), a: t(`cpage.faq${n}a`) }))))

usePageSeo({
  title: t('seo.custom.title'),
  description: t('seo.custom.desc'),
  path: '/su-misura',
  jsonLd: [
    breadcrumbLd([{ name: t('crumb.home'), path: '/' }, { name: t('nav.custom'), path: '/su-misura' }]),
    faqLd(faqs.value),
  ],
})
</script>

<template>
  <div>
    <PageHeader
      :title="$t('nav.custom')"
      :intro="$t('cpage.intro')"
      :crumbs="[{ name: $t('nav.custom') }]"
      shape="modanatura"
    />

    <HomeCustom />

    <!-- Galleria: lavori realizzati su richiesta -->
    <section class="section-pad bg-paper">
      <div class="wrap">
        <div v-reveal class="grid items-end gap-6 lg:grid-cols-12">
          <h2 class="display text-[clamp(3rem,7vw,6rem)] lg:col-span-7">{{ $t('cpage.galT1') }}<br><span class="text-brand-ink">{{ $t('cpage.galT2') }}</span></h2>
          <p class="max-w-[460px] text-[17px] leading-[1.7] lg:col-span-5">{{ $t('cpage.galP') }}</p>
        </div>

        <!-- Foto grande a sinistra, griglia 2×2 a destra -->
        <div class="mt-12 grid gap-5 lg:grid-cols-2">
          <ul v-for="(group, gi) in [gallery.slice(0, 1), gallery.slice(1)]" :key="gi" class="grid gap-5" :class="gi === 1 ? 'grid-cols-2' : ''">
            <li
              v-for="(g, i) in group"
              :key="g.src"
              v-reveal="i * 90"
              class="group relative overflow-hidden border-2 border-ink bg-cream"
              :class="gi === 0 ? 'shadow-[10px_10px_0_#ee7623]' : ''"
            >
              <NuxtImg
                :src="g.src"
                :alt="g.label"
                :width="g.w"
                :height="g.h"
                loading="lazy"
                class="photo-ink aspect-[4/3] h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
              />
              <p class="absolute bottom-0 left-0 bg-ink px-3 py-1.5 font-mono text-[10px] uppercase tracking-[.12em] text-white transition group-hover:bg-brand group-hover:text-ink sm:text-[11px]">{{ g.label }}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Da dove si parte + cosa indicare nella richiesta -->
    <section class="section-pad blueprint-dark bg-ink text-white/75">
      <div class="wrap">
        <div v-reveal class="grid items-end gap-6 lg:grid-cols-12">
          <h2 class="display text-[clamp(3rem,7vw,6rem)] !text-white lg:col-span-7">{{ $t('cpage.startT1') }}<br><span class="!text-brand">{{ $t('cpage.startT2') }}</span></h2>
          <p class="max-w-[460px] text-[17px] leading-[1.7] lg:col-span-5">{{ $t('cpage.startP') }}</p>
        </div>

        <ul class="mt-12 grid gap-6 md:grid-cols-3">
          <li
            v-for="(w, i) in ways"
            :key="w.title"
            v-reveal="i * 110"
            class="group flex flex-col border-2 border-white/20 bg-ink-2 transition duration-300 hover:-translate-y-1.5 hover:border-brand"
          >
            <div class="blueprint relative border-b-2 border-white/10 bg-cream px-8 py-6">
              <ProfileDrawing :shape="w.shape" class="mx-auto w-[78%]" />
            </div>
            <div class="flex-1 p-6">
              <h3 class="display text-[36px] !text-white transition group-hover:!text-brand">{{ w.title }}</h3>
              <p class="mt-2 text-[15px] leading-relaxed">{{ w.text }}</p>
            </div>
          </li>
        </ul>

        <div v-reveal class="mt-14 border-2 border-brand bg-brand p-6 text-ink shadow-[8px_8px_0_#ffffff] md:p-8">
          <h3 class="display text-[clamp(1.8rem,3vw,2.4rem)] !text-ink">{{ $t('cpage.needT') }}</h3>
          <ul class="mt-4 flex flex-wrap gap-2.5">
            <li v-for="n in needs" :key="n" class="flex items-center gap-2 border-2 border-ink bg-paper px-3.5 py-2 font-mono text-[13px] uppercase tracking-[.06em]">
              <span class="text-brand-ink" aria-hidden="true">✓</span>{{ n }}
            </li>
          </ul>
          <NuxtLinkLocale to="/contatti" class="btn mt-6 !border-ink !bg-ink !text-white hover:!bg-white hover:!text-ink">{{ $t('cus.cta') }}</NuxtLinkLocale>
        </div>
      </div>
    </section>

    <!-- Essenze e capacità -->
    <section class="section-pad overflow-hidden bg-sand">
      <div class="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div v-reveal class="relative lg:col-span-6">
          <div class="absolute -left-3 top-6 h-full w-full border-2 border-ink" />
          <div class="relative bg-paper">
            <NuxtImg format="webp" :src="images.essenze" :alt="$t('mat.alt')" width="1600" height="1132" loading="lazy" class="photo-ink w-full" />
          </div>
        </div>

        <div v-reveal class="lg:col-span-6">
          <h2 class="display text-[clamp(3rem,6vw,5.5rem)]">{{ $t('cpage.capT1') }}<br>{{ $t('cpage.capT2') }}</h2>
          <p class="mt-5 max-w-[560px] text-[17px] leading-[1.7]">{{ $t('cpage.capP') }}</p>
          <ul class="mt-6 flex flex-wrap gap-2">
            <li v-for="e in essences" :key="e" class="border-2 border-ink bg-paper px-3 py-1 font-display text-[20px] font-bold uppercase text-ink">{{ e }}</li>
            <li class="border-2 border-dashed border-ink/50 px-3 py-1 font-mono text-[12px] uppercase leading-[30px] tracking-[.08em] text-muted">+ {{ $t('cpage.essMore') }}</li>
          </ul>
          <dl class="mt-8 border-t-2 border-ink font-mono text-[13px]">
            <div v-for="r in capabilities" :key="r.label" class="grid grid-cols-[130px_1fr] gap-5 border-b border-ink/20 py-3 sm:grid-cols-[160px_1fr]">
              <dt class="uppercase tracking-[.1em] text-muted">{{ r.label }}</dt>
              <dd class="text-ink">{{ r.value }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Famiglie di prodotto -->
      <div class="wrap mt-20">
        <div v-reveal class="flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink pt-6">
          <h2 class="display text-[clamp(2.2rem,4vw,3.4rem)]">{{ $t('cpage.famT') }}</h2>
          <p class="max-w-[420px] text-[15px] leading-relaxed text-muted">{{ $t('cpage.famP') }}</p>
        </div>
        <ul class="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <li v-for="(f, i) in families" :key="f.slug" v-reveal="(i % 4) * 70">
            <NuxtLinkLocale :to="`/prodotti/${f.slug}`" class="group block border-2 border-ink bg-paper transition hover:shadow-[6px_6px_0_#16120e]">
              <div class="overflow-hidden border-b-2 border-ink bg-cream">
                <NuxtImg format="webp" :src="f.image" :alt="$t('prod.alt', { name: f.name })" width="500" height="333" loading="lazy" class="photo-ink aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div class="flex items-center justify-between gap-2 px-3.5 py-3">
                <span class="display text-[20px] leading-none transition group-hover:text-brand-ink md:text-[24px]">{{ f.name }}</span>
                <span class="font-mono text-brand-ink transition group-hover:translate-x-1" aria-hidden="true">→</span>
              </div>
            </NuxtLinkLocale>
          </li>
        </ul>
      </div>
    </section>

    <ProductFaq :items="faqs" />

    <HomeContactCta />
  </div>
</template>
