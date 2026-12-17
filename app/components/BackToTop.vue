<script setup lang="ts">
// Pulsante "torna su": compare dopo aver scorso un po' la pagina.
const visible = ref(false)

function onScroll() {
  visible.value = window.scrollY > 400
}

function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-3 opacity-0"
    leave-active-class="transition duration-150 ease-in"
    leave-to-class="translate-y-3 opacity-0"
  >
    <button
      v-show="visible"
      type="button"
      :aria-label="$t('bar.top')"
      :title="$t('bar.top')"
      class="fixed bottom-[68px] right-4 z-40 grid size-12 place-items-center border-2 border-ink bg-brand text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:bottom-6 md:right-6"
      @click="toTop"
    >
      <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  </Transition>
</template>
