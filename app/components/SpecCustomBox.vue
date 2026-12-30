<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** Riquadro "La tua misura non c'è?" con il link al preventivo */
defineProps<{ quoteTo: RouteLocationRaw }>()
</script>

<template>
  <div v-reveal="150" class="border-2 border-ink bg-cream p-5 shadow-[6px_6px_0_#ee7623]">
    <p class="display text-[22px] !text-ink">{{ $t('spec.customT') }}</p>
    <p class="mt-1.5 text-[14px] leading-relaxed">{{ $t('spec.customP') }}</p>
    <NuxtLinkLocale :to="quoteTo" class="mt-4 inline-flex items-center gap-2 border-b-2 border-brand-ink pb-1 font-mono text-[12px] font-medium uppercase tracking-[.08em] text-brand-ink hover:border-ink hover:text-ink">
      {{ $t('spec.customCta') }} <span aria-hidden="true">→</span>
    </NuxtLinkLocale>
  </div>
</template>
