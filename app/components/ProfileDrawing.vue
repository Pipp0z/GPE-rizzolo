<script setup lang="ts">
export type ProfileShape = 'cornice' | 'battiscopa' | 'corrimano' | 'fermavetro' | 'angolare' | 'tondo' | 'modanatura' | 'schizzo'

const props = withDefaults(defineProps<{
  shape?: ProfileShape
  /** colore del tratto del profilo */
  stroke?: string
  /** colore delle quote */
  dim?: string
  label?: string
}>(), { shape: 'cornice', stroke: '#16120e', dim: '#ee7623', label: '' })

const paths: Record<ProfileShape, string> = {
  cornice: 'M14 78 V56 Q14 52 17 50 L66 14 Q72 10 78 12 L92 18 V30 H110 Q130 30 130 50 V62 H146 V78 Z',
  battiscopa: 'M12 78 V42 H40 Q52 42 52 30 Q52 18 66 18 H146 V78 Z',
  corrimano: 'M22 58 Q22 20 80 20 Q138 20 138 58 L138 64 H112 V78 H48 V64 H22 Z',
  fermavetro: 'M30 78 V26 Q30 18 38 18 H84 Q94 18 94 28 V78 Z',
  angolare: 'M26 16 H62 V56 H136 V78 H26 Z',
  tondo: 'M80 14 a32 32 0 1 0 0.01 0 Z',
  // Bozza a mano libera (linea tratteggiata): un'idea non ancora definita
  schizzo: 'M15 77 C14 70 16 65 15 60 L29 61 C28 52 33 46 44 47 L57 46 C56 36 63 30 73 31 C84 29 91 34 95 41 C99 48 103 49 111 48 L123 49 C131 48 134 43 131 37 C131 33 137 31 143 33 L146 33 C147 48 145 63 146 77 C110 79 52 76 15 77 Z',
  modanatura: 'M14 78 V60 H28 Q28 46 44 46 H56 Q56 32 72 30 Q88 28 94 40 Q98 48 110 48 H122 Q132 48 132 40 Q132 32 142 32 H146 V78 Z',
}

const d = computed(() => paths[props.shape])
const sketch = computed(() => props.shape === 'schizzo')
</script>

<template>
  <svg viewBox="0 0 168 100" fill="none" role="img" :aria-label="label || $t('draw.aria')" class="w-full">
    <!-- Profilo -->
    <g v-if="sketch" class="fade-late" stroke-linecap="round" stroke-linejoin="round">
      <!-- seconda passata a matita, leggermente spostata -->
      <path :d="d" :stroke="stroke" stroke-width=".5" stroke-opacity=".35" transform="translate(1.6 -1.2) rotate(.6 80 50)" />
      <path :d="d" :stroke="stroke" stroke-width="1.6" stroke-dasharray="4 3" />
    </g>
    <path v-else :d="d" pathLength="1" class="draw" :stroke="stroke" stroke-width="1.6" stroke-linejoin="round" />
    <path v-if="shape === 'tondo'" d="M80 40 V88 M56 64 H104" pathLength="1" class="draw" :stroke="dim" stroke-width=".5" stroke-dasharray="2 1.5" />
    <!-- Quote -->
    <g :stroke="dim" stroke-width=".6" fill="none">
      <path d="M12 90 H148 M12 87 V93 M148 87 V93" pathLength="1" class="draw draw-late" />
      <path d="M156 14 V78 M153 14 H159 M153 78 H159" pathLength="1" class="draw draw-late" />
    </g>
    <g :fill="dim" font-family="'JetBrains Mono', monospace" font-size="5" class="fade-late">
      <text x="80" y="98" text-anchor="middle">{{ sketch ? '?' : 'A' }}</text>
      <text x="162" y="48" text-anchor="middle" dominant-baseline="middle">{{ sketch ? '?' : 'B' }}</text>
    </g>
  </svg>
</template>
