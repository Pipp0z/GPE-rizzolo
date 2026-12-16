<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  rows: SpecRow[]
  /** Esempi di lavorazioni realizzate (misure indicative) */
  examples?: SpecExample[]
  /** Link al preventivo, già precompilato con il prodotto */
  quoteTo: RouteLocationRaw
  pdf?: string
}>()
</script>

<template>
  <div>
    <h2 class="display text-[32px]">{{ $t('spec.title') }}</h2>
    <dl class="mt-3 border-t-2 border-ink font-mono text-[13px]">
      <div v-for="r in rows" :key="r.label" class="grid grid-cols-[150px_1fr] gap-5 border-b border-line py-3">
        <dt class="uppercase tracking-[.1em] text-muted">{{ r.label }}</dt>
        <dd class="text-ink">{{ r.value }}</dd>
      </div>
    </dl>

    <template v-if="examples?.length">
      <h3 class="display mt-8 text-[24px]">{{ $t('spec.examples') }}</h3>
      <div class="mt-3 overflow-x-auto">
        <table class="w-full border-t-2 border-ink font-mono text-[13px]">
          <thead>
            <tr class="border-b border-line text-left uppercase tracking-[.1em] text-muted">
              <th scope="col" class="py-2.5 pr-4 font-medium">{{ $t('spec.exSection') }}</th>
              <th scope="col" class="py-2.5 pr-4 font-medium">{{ $t('spec.exEssence') }}</th>
              <th scope="col" class="py-2.5 font-medium">{{ $t('spec.exFinish') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ex in examples" :key="ex.section + ex.essence" class="border-b border-line text-ink">
              <td class="whitespace-nowrap py-2.5 pr-4 font-medium">{{ ex.section }}</td>
              <td class="py-2.5 pr-4">{{ ex.essence }}</td>
              <td class="py-2.5">{{ ex.finish }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mt-2 text-[13px] leading-snug text-muted">{{ $t('spec.exNote') }}</p>
    </template>

    <div class="mt-6 border-2 border-ink bg-cream p-5 shadow-[6px_6px_0_#ee7623]">
      <p class="display text-[22px] !text-ink">{{ $t('spec.customT') }}</p>
      <p class="mt-1.5 text-[14px] leading-relaxed">{{ $t('spec.customP') }}</p>
      <NuxtLinkLocale :to="quoteTo" class="mt-4 inline-flex items-center gap-2 border-b-2 border-brand-ink pb-1 font-mono text-[12px] font-medium uppercase tracking-[.08em] text-brand-ink hover:border-ink hover:text-ink">
        {{ $t('spec.customCta') }} <span aria-hidden="true">→</span>
      </NuxtLinkLocale>
    </div>

    <a v-if="pdf" :href="pdf" target="_blank" rel="noopener" download class="btn btn-secondary mt-5">{{ $t('modal.pdf') }}</a>
  </div>
</template>
