<script setup lang="ts">
/**
 * Linea del tempo della pagina Azienda (1960 → oggi).
 * Quando entra in vista: la linea si traccia, ogni tappa "scatta" quando la linea la raggiunge
 * e i testi salgono in sequenza; l'ultima tappa (oggi) resta con un leggero impulso.
 * Desktop: linea orizzontale. Telefono: linea verticale.
 * Usa un proprio osservatore e non v-reveal, perché v-reveal toglie le classi dopo ~1,6 s
 * e interromperebbe la sequenza (~3 s). Con "riduci movimento" o senza JavaScript tutto resta visibile.
 */
const { history } = useContent()

const root = ref<HTMLElement | null>(null)
const armed = ref(false)
const play = ref(false)
const resetting = ref(false) // spegne le transizioni per azzerare di colpo
let io: IntersectionObserver | null = null

onMounted(async () => {
  const el = root.value
  if (!el || !('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // La pagina arriva dal server con tutto visibile: si nasconde di colpo (senza transizioni),
  // altrimenti i testi svanirebbero lentamente con i ritardi della comparsa e l'animazione partirebbe sfalsata
  resetting.value = true
  armed.value = true
  await nextTick()
  void el.offsetWidth
  resetting.value = false
  await nextTick()
  io = new IntersectionObserver((entries) => {
    if (!entries.some(e => e.isIntersecting)) return
    play.value = true
    io?.disconnect()
    // parte quando la linea sale oltre il 72% circa dell'altezza dello schermo
    // (il -28% "accorcia" la finestra dal basso; threshold 0 = conta il bordo alto della linea)
  }, { threshold: 0, rootMargin: '0px 0px -28% 0px' })
  io.observe(el)
})

onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <div ref="root" class="tl relative mt-14" :class="{ 'tl-armed': armed, 'tl-play': play, 'tl-reset': resetting }">
    <!-- Binario: guida grigia + tratto che si disegna -->
    <div class="tl-track" aria-hidden="true">
      <span class="tl-fill" />
    </div>

    <ol class="grid gap-0 md:grid-cols-4">
      <li
        v-for="(h, i) in history"
        :key="h.label"
        class="tl-item relative pb-10 pl-10 pt-1 md:pl-0 md:pr-6 md:pt-8"
        :style="{ '--i': i }"
      >
        <span class="tl-dot" aria-hidden="true">
          <span v-if="i === history.length - 1" class="tl-ring" />
        </span>
        <p class="tl-in font-mono text-[12px] uppercase tracking-[.14em] text-brand-ink">{{ h.label }}</p>
        <h3 class="tl-in tl-in-2 display mt-2 text-[34px]">{{ h.title }}</h3>
        <p class="tl-in tl-in-3 mt-2 text-[15px] leading-relaxed text-[#3a332c]">{{ h.text }}</p>
      </li>
    </ol>
  </div>

</template>

<style scoped>
/* ---- Binario ---- */
.tl-track {
  position: absolute;
  background: rgb(22 18 14 / .14);
  /* telefono: verticale, allineato al centro dei quadratini */
  left: 7px;
  top: 0;
  bottom: 0;
  width: 2px;
}

.tl-fill {
  position: absolute;
  inset: 0;
  background: #16120e;
  transform-origin: top;
}

@media (min-width: 768px) {
  .tl-track {
    left: 0;
    right: 0;
    top: 0;
    bottom: auto;
    width: auto;
    height: 2px;
  }

  .tl-fill { transform-origin: left; }
}

/* ---- Tappe ---- */
.tl-dot {
  position: absolute;
  left: 0;
  top: 5px;
  width: 16px;
  height: 16px;
  background: #ee7623;
  transition: transform .25s ease;
}

@media (min-width: 768px) {
  .tl-dot { top: -7px; }
}

.tl-item:hover .tl-dot { transform: scale(1.3); }

/* Impulso attorno all'ultima tappa (oggi) */
.tl-ring {
  position: absolute;
  inset: -2px;
  border: 2px solid #ee7623;
  opacity: 0;
}

/* ---- Animazione d'ingresso: solo se il componente l'ha preparata (.tl-armed) ---- */
.tl.tl-armed .tl-fill {
  transform: scaleY(0);
  transition: transform 2.4s linear;
}

@media (min-width: 768px) {
  .tl.tl-armed .tl-fill { transform: scaleX(0); }
}

.tl.tl-armed.tl-play .tl-fill { transform: none; }

/* il quadratino "scatta" quando la linea lo raggiunge (~0,6 s per tappa) */
.tl.tl-armed .tl-dot {
  transform: scale(0) rotate(45deg);
  transition: transform .55s cubic-bezier(.3, 1.7, .5, 1);
  transition-delay: calc(var(--i) * .6s);
}

.tl.tl-armed.tl-play .tl-dot { transform: none; }
.tl.tl-armed.tl-play .tl-item:hover .tl-dot { transform: scale(1.3); transition-delay: 0s; }

/* testi: salgono subito dopo il quadratino, uno dopo l'altro */
.tl.tl-armed .tl-in {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity .6s ease, transform .6s cubic-bezier(.2, .7, .2, 1);
  transition-delay: calc(.3s + var(--i) * .6s);
}

.tl.tl-armed .tl-in-2 { transition-delay: calc(.4s + var(--i) * .6s); }
.tl.tl-armed .tl-in-3 { transition-delay: calc(.5s + var(--i) * .6s); }

.tl.tl-armed.tl-play .tl-in {
  opacity: 1;
  transform: none;
}

.tl.tl-armed.tl-play .tl-ring {
  animation: tl-pulse 2.4s ease-out 2.6s infinite;
}

@keyframes tl-pulse {
  0% { transform: scale(1); opacity: .9; }
  100% { transform: scale(2.6); opacity: 0; }
}

/* azzeramento istantaneo all'avvio */
.tl.tl-reset *, .tl.tl-reset *::before { transition: none !important; animation: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tl-ring { animation: none !important; }
}
</style>
