<script setup lang="ts">
const { t } = useI18n()

// Schede delle due certificazioni (testi in certpage.fsc.* e certpage.iso.*)
const certs = computed(() => (['fsc', 'iso'] as const).map(k => ({
  key: k,
  kicker: t(`certpage.${k}.kicker`),
  name: t(`certpage.${k}.name`),
  code: t(`certpage.${k}.code`),
  lead: t(`certpage.${k}.lead`),
  rows: [1, 2, 3, 4, 5].map(n => ({ label: t(`certpage.${k}.r${n}l`), value: t(`certpage.${k}.r${n}v`) })),
  you: t(`certpage.${k}.you`),
})))
// Perché conta per chi compra
const reasons = computed(() => [1, 2, 3].map(n => ({ title: t(`certpage.why${n}t`), text: t(`certpage.why${n}`) })))

usePageSeo({
  title: t('seo.certs.title'),
  description: t('seo.certs.desc'),
  path: '/certificazioni',
  jsonLd: [breadcrumbLd([{ name: t('crumb.home'), path: '/' }, { name: t('nav.certs'), path: '/certificazioni' }])],
})
</script>

<template>
  <div>
    <PageHeader
      :title="$t('nav.certs')"
      :hidden-title="$t('certpage.h1seo')"
      :intro="$t('certpage.intro')"
      :crumbs="[{ name: $t('nav.certs') }]"
    />
    <HomeCertifications />

    <!-- Cosa certificano FSC® e ISO 14001: due schede tecniche affiancate -->
    <section class="section-pad bg-paper">
      <div class="wrap">
        <div v-reveal class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="display text-[clamp(2.6rem,5vw,4.5rem)]">{{ $t('certpage.whatT') }}</h2>
          <p class="max-w-[420px] text-[16px] leading-relaxed text-muted">{{ $t('certpage.whatP') }}</p>
        </div>

        <div class="mt-10 grid gap-8 lg:grid-cols-2">
          <article
            v-for="(c, i) in certs"
            :key="c.key"
            v-reveal="i * 120"
            class="flex flex-col border-2 border-ink bg-cream shadow-[8px_8px_0_#16120e]"
          >
            <header class="blueprint-dark flex items-end justify-between gap-4 border-b-2 border-ink bg-ink px-6 py-5">
              <div>
                <p class="font-mono text-[11px] uppercase tracking-[.14em] text-brand">{{ c.kicker }}</p>
                <h3 class="display mt-1 text-[clamp(2.4rem,4vw,3.2rem)] !text-white">{{ c.name }}</h3>
              </div>
              <span class="mb-2 border border-white/40 px-2.5 py-1 font-mono text-[13px] tracking-[.08em] text-white">{{ c.code }}</span>
            </header>

            <p class="px-6 pt-6 text-[18px] leading-[1.6] text-ink">{{ c.lead }}</p>

            <dl class="mx-6 mb-6 mt-5 border-t-2 border-ink font-mono text-[13px]">
              <div v-for="r in c.rows" :key="r.label" class="grid grid-cols-[130px_1fr] gap-4 border-b border-line py-3 sm:grid-cols-[150px_1fr]">
                <dt class="uppercase tracking-[.1em] text-muted">{{ r.label }}</dt>
                <dd class="text-ink">{{ r.value }}</dd>
              </div>
            </dl>

            <p class="mt-auto flex gap-3 border-t-2 border-ink bg-brand px-6 py-4 text-[15px] leading-snug text-ink">
              <span class="shrink-0 font-mono text-[12px] font-medium uppercase leading-[22px] tracking-[.1em]">{{ $t('certpage.youL') }} <span aria-hidden="true">→</span></span>
              <span>{{ c.you }}</span>
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- Perché conta per i progetti del cliente -->
    <section class="section-pad bg-sand">
      <div class="wrap">
        <h2 v-reveal class="display max-w-[760px] text-[clamp(2.6rem,5vw,4.5rem)]">{{ $t('certpage.whyT') }}</h2>
        <ul class="mt-10 grid gap-0 md:grid-cols-3">
          <li v-for="(r, i) in reasons" :key="r.title" v-reveal="i * 100" class="border-t-2 border-ink py-6 md:pr-8">
            <h3 class="display text-[30px]">{{ r.title }}</h3>
            <p class="mt-2 text-[15px] leading-relaxed text-[#3a332c]">{{ r.text }}</p>
          </li>
        </ul>
        <p v-reveal class="mt-8 max-w-[640px] text-[16px] leading-relaxed">
          {{ $t('certpage.ask') }}
          <NuxtLinkLocale :to="{ name: 'contatti' }" class="font-bold text-brand-ink underline underline-offset-4">{{ $t('certpage.askLink') }}</NuxtLinkLocale>
        </p>
      </div>
    </section>

    <HomeContactCta />
  </div>
</template>
