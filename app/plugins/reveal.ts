// v-reveal: fa comparire un elemento la prima volta che entra in vista.
//   v-reveal          → sale e compare
//   v-reveal="200"    → come sopra, con un ritardo fisso in ms
// Gli elementi che entrano in vista insieme compaiono uno dopo l'altro (scaglionati), in ordine di posizione.
// Finita l'animazione le classi vengono tolte, così gli effetti al passaggio del mouse tornano normali.
// Con "riduci movimento" attivo, o senza JavaScript, non succede nulla e il contenuto resta visibile.
const STAGGER = 90
const MAX_STEPS = 5

export default defineNuxtPlugin((nuxtApp) => {
  let io: IntersectionObserver | null = null

  function finish(el: HTMLElement) {
    el.classList.remove('reveal', 'visible')
    el.style.transitionDelay = ''
  }

  if (import.meta.client) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if ('IntersectionObserver' in window && !reduced) {
      io = new IntersectionObserver((entries) => {
        const entering = entries
          .filter(e => e.isIntersecting)
          .map(e => ({ el: e.target as HTMLElement, box: e.boundingClientRect }))
          .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left)

        entering.forEach(({ el }, i) => {
          io?.unobserve(el)
          if (!el.dataset.revealDelay) el.style.transitionDelay = `${Math.min(i, MAX_STEPS) * STAGGER}ms`
          el.classList.add('visible')

          const delay = Number.parseFloat(el.style.transitionDelay) || 0
          const onEnd = (ev: TransitionEvent) => {
            if (ev.target !== el) return
            el.removeEventListener('transitionend', onEnd)
            finish(el)
          }
          el.addEventListener('transitionend', onEnd)
          // Rete di sicurezza se transitionend non arriva (es. scheda in background)
          window.setTimeout(() => finish(el), delay + 1600)
        })
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    }
  }

  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding) {
      if (!io) return
      el.classList.add('reveal')
      // I disegni (.draw, .fade-late) partono già al caricamento della pagina: qui vengono messi in pausa
      // dalla classe .reveal, quindi li si riporta all'inizio così si tracciano davvero quando entrano in vista
      for (const node of el.querySelectorAll<SVGElement>('.draw, .fade-late')) {
        for (const anim of node.getAnimations?.() ?? []) anim.currentTime = 0
      }
      if (typeof binding.value === 'number') {
        el.dataset.revealDelay = String(binding.value)
        el.style.transitionDelay = `${binding.value}ms`
      }
      io.observe(el)
    },
    unmounted(el: HTMLElement) {
      io?.unobserve(el)
    },
    getSSRProps: () => ({}),
  })
})
