<script setup lang="ts">
const { families } = useContent()
const activeSlug = ref(families.value[0]!.slug)
const active = computed(() => families.value.find(f => f.slug === activeSlug.value)!)
const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <section id="prodotti" class=" bg-paper section-pad">
    <div class="wrap">
      <div v-reveal class="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <!-- <p class="kicker"><b>02</b> {{ $t('fam.kicker') }}</p> -->
          <h2 class="display mt-5 text-[clamp(3rem,8vw,7rem)] ">{{ $t('fam.t1') }}<br>{{ $t('fam.t2') }}</h2>
        </div>
        <p class="max-w-[360px] text-[16px] leading-relaxed text-[#3a332c]">
          {{ $t('fam.sub', { n: families.length }) }}
        </p>
      </div>

      <div class="grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-14">
        <ul class="border-b-2 border-ink" @mouseleave="activeSlug = activeSlug">
          <li v-for="(f, i) in families" :key="f.slug" class="border-t-2 border-ink">
            <NuxtLinkLocale
              :to="`/prodotti/${f.slug}`"
              class="group flex items-center gap-4 py-4 transition md:gap-6 md:py-5"
              @mouseenter="activeSlug = f.slug"
              @focus="activeSlug = f.slug"
            >
              <span class="w-8 font-mono text-[13px] text-muted transition group-hover:text-brand-ink">{{ pad(i + 1) }}</span>
              <span
                class="display flex-1 text-[clamp(1.9rem,4.2vw,3.4rem)] transition duration-300 group-hover:translate-x-2"
                :class="f.slug === activeSlug ? '!text-brand-ink' : '!text-ink'"
              >{{ f.name }}</span>
              <NuxtImg format="webp" :src="f.image" alt="" width="96" height="64" loading="lazy" class="h-12 w-[72px] shrink-0 bg-cream lg:hidden" :class="f.slug === 'boiserie' ? 'object-contain' : 'object-cover'" />
              <span class="hidden font-mono text-xl text-muted transition group-hover:translate-x-1 group-hover:text-brand-ink lg:inline">→</span>
            </NuxtLinkLocale>
          </li>
        </ul>

        <!-- Anteprima (desktop) -->
        <div class="relative hidden lg:block">
          <div class="sticky top-28">
            <div
              class="relative overflow-hidden border-2 border-ink bg-cream shadow-[10px_10px_0_#16120e]"
              :class="active.slug === 'profili-per-saune' ? 'aspect-[9/10]' : active.slug === 'profili-per-serramenti' ? 'aspect-[3/4]' : 'aspect-[4/5]'"
            >
              <Transition
                mode="out-in"
                enter-active-class="transition duration-300"
                leave-active-class="transition duration-150"
                enter-from-class="opacity-0 scale-[1.03]"
                leave-to-class="opacity-0"
              >
                <NuxtImg
                  :key="active.slug"
                  format="webp"
                  :src="active.image"
                  :alt="$t('prod.alt', { name: active.name })"
                  :width="['semilavorati', 'profili-per-quadri', 'perlinati', 'profili-per-serramenti'].includes(active.slug) ? 640 : 1200"
                  :height="active.slug === 'semilavorati' ? 800 : active.slug === 'profili-per-quadri' ? 856 : active.slug === 'perlinati' ? 961 : active.slug === 'profili-per-serramenti' ? 960 : active.slug === 'profili-di-finitura' ? 675 : 800"
                  :quality="90"
                  class="absolute inset-0 size-full object-cover"
                  :class="active.slug === 'boiserie' ? 'object-left' : active.slug === 'battiscopa' ? 'object-right' : active.slug === 'profili-per-serramenti' ? 'object-contain' : 'object-center'"
                />
              </Transition>
              <span class="absolute left-4 top-4 bg-brand px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-[.12em] text-ink">{{ $t('fam.fig') }} {{ pad(families.indexOf(active) + 1) }}</span>
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-6 pt-24">
                <p class="text-[15px] leading-relaxed text-white/85">{{ active.intro }}</p>
                <NuxtLinkLocale :to="`/prodotti/${active.slug}`" class="mt-3 inline-block font-mono text-[12px] font-medium uppercase tracking-[.12em] text-brand underline underline-offset-4">{{ $t('fam.go') }}</NuxtLinkLocale>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
