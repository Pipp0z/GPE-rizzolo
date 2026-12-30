<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { ProfileShape } from './ProfileDrawing.vue'

const props = defineProps<{
  rows: SpecRow[]
  /** Esempi di lavorazioni realizzate (misure indicative) */
  examples?: SpecExample[]
  /** Titolo e nota della tabella esempi, se diversi da quelli generali */
  examplesTitle?: string
  examplesNote?: string
  /** Intestazione della prima colonna, se diversa da "Sezione" (es. "Prodotto") */
  examplesFirstCol?: string
  /** Link al preventivo, già precompilato con il prodotto */
  quoteTo: RouteLocationRaw
  pdf?: string
  /** Disegno del profilo: mostrato qui solo su mobile (su desktop è nell'intestazione della pagina) */
  shape?: ProfileShape
}>()

// La colonna essenza si mostra solo se almeno una riga ce l'ha
const showEssence = computed(() => props.examples?.some(ex => ex.essence) ?? false)
// Idem per la finitura
const showFinish = computed(() => props.examples?.some(ex => ex.finish) ?? false)
</script>

<template>
  <div>
    <!-- Senza righe la scheda tecnica non si mostra e la tabella esempi diventa il titolo principale -->
    <template v-if="rows.length">
      <h2 v-reveal class="display text-[32px]">{{ $t('spec.title') }}</h2>
      <div v-if="shape" v-reveal class="blueprint mt-3 border-2 border-ink bg-cream px-6 py-4 md:hidden">
        <ProfileDrawing :shape="shape" />
      </div>
      <dl class="mt-3 border-t-2 border-ink font-mono text-[13px]">
        <div v-for="(r, i) in rows" :key="r.label" v-reveal="100 + i * 80" class="reveal-x grid grid-cols-[150px_1fr] gap-5 border-b border-line py-3">
          <dt class="uppercase tracking-[.1em] text-muted">{{ r.label }}</dt>
          <dd class="text-ink">{{ r.value }}</dd>
        </div>
      </dl>
    </template>

    <template v-if="examples?.length">
      <component :is="rows.length ? 'h3' : 'h2'" v-reveal class="display" :class="rows.length ? 'mt-8 text-[24px]' : 'text-[32px]'">{{ examplesTitle ?? $t('spec.examples') }}</component>
      <div v-if="shape && !rows.length" v-reveal class="blueprint mt-3 border-2 border-ink bg-cream px-6 py-4 md:hidden">
        <ProfileDrawing :shape="shape" />
      </div>
      <div class="mt-3 overflow-x-auto">
        <table class="w-full border-t-2 border-ink font-mono text-[13px]">
          <thead>
            <tr class="border-b border-line text-left uppercase tracking-[.1em] text-muted">
              <th scope="col" class="py-2.5 pr-4 font-medium">{{ examplesFirstCol ?? $t('spec.exSection') }}</th>
              <th v-if="showEssence" scope="col" class="py-2.5 pr-4 font-medium">{{ $t('spec.exEssence') }}</th>
              <th v-if="showFinish" scope="col" class="py-2.5 font-medium">{{ $t('spec.exFinish') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(ex, i) in examples" :key="ex.section + ex.essence" v-reveal="100 + i * 90" class="reveal-x border-b border-line text-ink">
              <td class="whitespace-nowrap py-2.5 pr-4 font-medium">{{ ex.section }}</td>
              <td v-if="showEssence" class="py-2.5 pr-4">{{ ex.essence }}</td>
              <td v-if="showFinish" class="py-2.5">{{ ex.finish }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-reveal="350" class="mt-2 text-[13px] leading-snug text-muted">{{ examplesNote ?? $t('spec.exNote') }}</p>
    </template>

    <SpecCustomBox class="mt-6" :quote-to="quoteTo" />

    <a v-if="pdf" :href="pdf" target="_blank" rel="noopener" download class="btn btn-secondary mt-5">{{ $t('modal.pdf') }}</a>
  </div>
</template>
