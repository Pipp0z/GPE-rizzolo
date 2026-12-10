<template>
  <section id="home" class="hero-section relative flex min-h-[80svh] overflow-hidden">
    <NuxtImg
      format="webp"
      src="/images/blocchetti-legno-massello-gpe-rizzolo.jpg"
      alt=""
      width="1000"
      height="665"
      fetchpriority="high"
      loading="eager"
      class="absolute inset-0 size-full object-cover object-center"
    />
    <video
      src="/videos/GPE-Rizzolo-hero-background.mp4"
      autoplay
      muted
      loop
      playsinline
      preload="metadata"
      aria-hidden="true"
      class="hero-video absolute inset-0 size-full object-cover object-center md:scale-[.98]"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/65 to-ink/35" />

    <div class="wrap relative z-10 flex w-full items-center px-[5.5%] py-16 md:py-24">
      <div class="max-w-[980px]">
        <!-- <p class="kicker"><b>01</b> {{ $t('hero.kicker', { city: company.address.city, prov: company.address.province }) }}</p> -->

        <div class="mb-8 inline-flex items-center gap-3 border border-white/40 bg-ink/30 px-4 py-2 text-white backdrop-blur-sm">
          <span class="font-mono text-[11px] uppercase tracking-[.12em]">{{ $t('hero.since') }}</span>
          <span class="font-display text-2xl font-extrabold leading-none">{{ company.since }}</span>
        </div>

        <h1 class="display mt-2 text-[clamp(3.8rem,11vw,10rem)] !text-white">
          {{ $t('hero.h1a') }}<br>
          <template v-if="$t('hero.h1b')">{{ $t('hero.h1b') }}<br></template>
          <span class="relative inline-block bg-brand px-3 pb-1 pt-1.5 !text-ink md:px-5">{{ $t('hero.h1hl') }}</span>
        </h1>

        <div class="mt-10 grid max-w-[850px] gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <i18n-t keypath="hero.p" tag="p" class="max-w-[520px] text-[18px] leading-[1.65] text-white/90" scope="global">
            <template #essence><strong class="text-white">{{ $t('hero.essence') }}</strong></template>
            <template #year>{{ company.since }}</template>
          </i18n-t>
          <div class="flex flex-wrap gap-3">
            <NuxtLinkLocale class="btn group" to="/contatti">{{ $t('hero.cta') }} <span class="transition group-hover:translate-x-1">→</span></NuxtLinkLocale>
            <NuxtLinkLocale class="btn btn-light" to="/prodotti">{{ $t('hero.products') }}</NuxtLinkLocale>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .hero-video {
    display: none;
  }
}
</style>
