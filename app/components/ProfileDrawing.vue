<script setup lang="ts">
export type ProfileShape = 'cornice' | 'battiscopa' | 'corrimano' | 'fermavetro' | 'coprifilo' | 'perlinato' | 'massello' | 'frangisole' | 'semilavorato' | 'angolo' | 'boiserie' | 'quadro' | 'sauna' | 'angolare' | 'tondo' | 'modanatura' | 'campione' | 'schizzo'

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
  // Battiscopa (dal disegno, coricato): naso arrotondato a sinistra, piccola gola, raccordo fino al piano, smusso in basso a destra
  battiscopa: 'M14 78 C15 67.8 22 58.4 31.6 58.4 C35 58.4 36.5 61.7 39 61.4 C41.5 58.9 43 54.2 45.5 51.3 C48 48.4 51.5 44.5 58 44 H146 V55 L129 78 Z',
  // Corrimano (dal disegno, reso simmetrico): testa arrotondata, fianchi con strozzatura, due piedini e scanalatura sotto
  corrimano: 'M80 75 H49.5 V78 H38.9 Q32.8 78 32.8 72 V66 C32.8 60 41.4 57 41.4 48.5 C41.4 41 34.3 37 34.3 30.3 C34.3 25 37.5 21.5 42.9 19.6 C50 17 62 14 80 14 C98 14 110 17 117.1 19.6 C122.5 21.5 125.7 25 125.7 30.3 C125.7 37 118.6 41 118.6 48.5 C118.6 57 127.2 60 127.2 66 V72 Q127.2 78 121.1 78 H110.5 V75 Z',
  // Fermavetro (dal disegno): profilo alto e stretto, testa arrotondata, gradino a destra, fianco sinistro sagomato
  fermavetro: 'M76 78 H56 Q54 78 54 76 V58 L60 51 Q64 46.5 69.5 44 C72 40.5 73.5 35 74 31.5 Q74.5 29 77 28.5 Q80 28 80.5 25 C82 18.5 88 16 95 16 C101 16 106.5 18 106.5 23 V33.5 H98 V76.5 Q98 78 96.5 78 Z',
  // Coprifilo / serramento: piatto, angoli superiori arrotondati, scanalatura poco profonda al centro del lato inferiore
  coprifilo: 'M14 78 V51 Q14 44 21 44 H139 Q146 44 146 51 V78 H118 V70.2 H44 V78 Z',
  // Perlinato (dal disegno): maschio a sinistra, femmina a destra, smussi sugli spigoli superiori
  perlinato: 'M80 78 H34.9 V68.1 H14 V57 H34.9 V53.2 L41.7 44 H136.8 L146 50 V57 H125.1 V68.1 H146 V78 Z',
  // Massello (dal disegno): rettangolo con spigoli appena arrotondati
  massello: 'M17 44 H143 Q146 44 146 47 V75 Q146 78 143 78 H17 Q14 78 14 75 V47 Q14 44 17 44 Z',
  // Frangisole (dal disegno): parallelogramma inclinato, angoli appena arrotondati
  frangisole: 'M16.8 78 Q14 78 15.5 75.6 L34.1 45.4 Q35 44 36.7 44 H144.3 Q146 44 145.1 45.4 L126.5 75.6 Q125 78 122.2 78 Z',
  // Semilavorati (dal disegno): tre tavole sovrapposte, spigoli vivi (parte e chiude a metà della base)
  semilavorato: 'M80 78 H33 V16 H127 V78 Z M33 36.7 H127 M33 57.3 H127',
  // Angolo (dal disegno, ali un po' più spesse): L con spigolo esterno arrotondato, estremità quasi vive
  angolo: 'M80 78 H55 Q46 78 46 69 V21 Q46 14 53 14 H59.5 Q61 14 61 15.5 V63 H112.5 Q114 63 114 64.5 V74 Q114 78 110 78 Z',
  // Boiserie (dal disegno, resa simmetrica sull'asse x=80): cupola centrale tra due spalle, base piatta
  boiserie: 'M80 78 H14 V72 C14 62 24 53 39 52 H45 C49.5 52 53 46 56.5 39.5 C61 31.5 67 27.3 80 27.3 C93 27.3 99 31.5 103.5 39.5 C107 46 110.5 52 115 52 H121 C136 53 146 62 146 72 V78 Z',
  // Profilo per quadri (dal disegno): angolo superiore sinistro arrotondato, piano in pendenza, dente sporgente a destra
  quadro: 'M71 78 H43 Q38 78 38 73 V27 C38 19 45 14 55.7 14 H68.5 C73 14 76 16.5 79.4 19 L94 30.5 C98 33.5 100.5 35.5 104.5 35.5 H122 V51.4 H104 V75 Q104 78 101 78 Z',
  // Perlinato per saune (dal disegno, raddrizzato e portato all'altezza minima): maschio a gradino a sinistra, incastro a scalino a destra
  sauna: 'M80 78 H24.5 Q23 78 23 76.5 V68.6 H16 Q14 68.6 14 66.6 V59.3 Q14 57.3 16 57.3 H35.2 V48 Q35.2 44 40.2 44 H144.5 Q146 44 146 45.5 V57.6 H137.8 V67.1 H143.3 V78 Z',
  angolare: 'M26 16 H62 V56 H136 V78 H26 Z',
  tondo: 'M80 14 a32 32 0 1 0 0.01 0 Z',
  // Bozza a mano libera (linea tratteggiata): un'idea non ancora definita
  // Sezione della modanatura fotografata (public/images/modanatura-campione.webp)
  campione: 'M14.5 67.3 Q24.4 67.6 25.8 59.5 L39.5 59.2 C39.5 51 44 49 49.1 49 C55 49 59.5 51.5 60.4 54.6 L60.5 56.9 C72 58.5 87 50 93.4 30.2 L100.7 27.8 C100.7 20 108 16.5 116.4 16.5 C125 16.5 131.5 20 131.5 27.8 Q131.8 33.1 135 33.1 L146 33.1 V78 H16.6 Q14.2 78 14.2 75.6 Z',
  // Stessa sezione, tracciata a mano libera (linea tratteggiata): un'idea non ancora definita
  schizzo: 'M15 67 Q24 68.5 26.3 60 L39 59.8 C39.8 51.5 44.5 48.6 49.5 49.3 C55.4 49.6 59 52 60.9 55 L60.2 57.4 C72.5 58 86.5 50.8 93 30.8 L101.2 28.3 C100.4 19.6 108.5 16.2 116.8 17 C125.4 16.9 131.2 20.6 131 28.3 Q132.4 33.8 135.4 32.8 L145.6 33.5 C146.3 48 145.4 63 146.2 77.6 C110 78.8 52 77.2 16.9 78.3 Q14.6 77.4 14.6 75.2 Z',
  modanatura: 'M14 78 V60 H28 Q28 46 44 46 H56 Q56 32 72 30 Q88 28 94 40 Q98 48 110 48 H122 Q132 48 132 40 Q132 32 142 32 H146 V78 Z',
}

const d = computed(() => paths[props.shape])
const sketch = computed(() => props.shape === 'schizzo')
/** Quota verticale (B): parte dal punto più alto del profilo (i profili bassi non arrivano a 14) */
const TOPS: Partial<Record<ProfileShape, number>> = { coprifilo: 44, battiscopa: 44, perlinato: 44, massello: 44, frangisole: 44, fermavetro: 16, semilavorato: 16, angolo: 14, boiserie: 27.3, sauna: 44 }
const top = computed(() => TOPS[props.shape] ?? 14)
/** Profili stretti: le quote seguono la larghezza reale [sinistra, destra] invece di 14–146 */
const SIDES: Partial<Record<ProfileShape, [number, number]>> = { fermavetro: [54, 106.5], semilavorato: [33, 127], angolo: [46, 114], corrimano: [32.8, 127.2], quadro: [38, 122] }
const left = computed(() => SIDES[props.shape]?.[0] ?? 14)
const right = computed(() => SIDES[props.shape]?.[1] ?? 146)
/** Id unico della maschera dello schizzo (più disegni nella stessa pagina) */
const maskId = `sketch-${useId()}`
</script>

<template>
  <svg viewBox="0 0 168 100" fill="none" role="img" :aria-label="label || $t('draw.aria')" class="w-full">
    <!-- Profilo -->
    <template v-if="sketch">
      <!-- La linea tratteggiata non può "tracciarsi" da sola: la scopre una maschera
           che si traccia con la stessa animazione (.draw) degli altri profili, così partono insieme -->
      <mask :id="maskId" maskUnits="userSpaceOnUse" x="0" y="0" width="168" height="100">
        <path :d="d" pathLength="1" class="draw" stroke="#fff" stroke-width="7" stroke-linejoin="round" />
      </mask>
      <g :mask="`url(#${maskId})`" stroke-linecap="round" stroke-linejoin="round">
        <!-- seconda passata a matita, leggermente spostata -->
        <path :d="d" :stroke="stroke" stroke-width=".5" stroke-opacity=".35" transform="translate(1.6 -1.2) rotate(.6 80 50)" />
        <path :d="d" :stroke="stroke" stroke-width="1.6" stroke-dasharray="4 3" />
      </g>
    </template>
    <path v-else :d="d" pathLength="1" class="draw" :stroke="stroke" stroke-width="1.6" stroke-linejoin="round" />
    <path v-if="shape === 'tondo'" d="M80 40 V88 M56 64 H104" pathLength="1" class="draw" :stroke="dim" stroke-width=".5" stroke-dasharray="2 1.5" />
    <!-- Quote -->
    <g :stroke="dim" stroke-width=".6" fill="none">
      <path :d="`M${left - 2} 90 H${right + 2} M${left - 2} 87 V93 M${right + 2} 87 V93`" pathLength="1" class="draw draw-late" />
      <path :d="`M${right + 10} ${top} V78 M${right + 7} ${top} H${right + 13} M${right + 7} 78 H${right + 13}`" pathLength="1" class="draw draw-late" />
    </g>
    <g :fill="dim" font-family="'JetBrains Mono', monospace" font-size="5" class="fade-late">
      <text :x="(left + right) / 2" y="98" text-anchor="middle">{{ sketch ? '?' : 'A' }}</text>
      <text :x="right + 16" :y="(top + 78) / 2" text-anchor="middle" dominant-baseline="middle">{{ sketch ? '?' : 'B' }}</text>
    </g>
  </svg>
</template>
