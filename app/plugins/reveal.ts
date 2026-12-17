// v-reveal: fade/slide-in an element the first time it scrolls into view.
export default defineNuxtPlugin((nuxtApp) => {
  let io: IntersectionObserver | null = null

  if (import.meta.client) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if ('IntersectionObserver' in window && !reduced) {
      io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('visible')
          io?.unobserve(entry.target)
        }
      }, { threshold: 0.12 })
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
      if (binding.value) el.style.transitionDelay = `${binding.value}ms`
      io.observe(el)
    },
    unmounted(el: HTMLElement) {
      io?.unobserve(el)
    },
    getSSRProps: () => ({}),
  })
})
