<script setup lang="ts">
// Numero che conta da zero al valore finale la prima volta che entra in vista.
// Accetta testi già formattati ("200 +", "1.000.000 +", "500,000"): mantiene prefisso, suffisso e separatore.
// Il server (e chi ha "riduci movimento" attivo) vede subito il valore finale.
const props = defineProps<{ value: string, duration?: number }>()

const el = ref<HTMLElement>()
const shown = ref(props.value)

const parts = computed(() => {
  const m = props.value.match(/\d[\d.,\s]*\d|\d/)
  if (!m || m.index === undefined) return null
  const sep = m[0].match(/\D/)?.[0] ?? ''
  return {
    before: props.value.slice(0, m.index),
    after: props.value.slice(m.index + m[0].length),
    target: Number(m[0].replace(/\D/g, '')),
    sep,
  }
})

function format(n: number) {
  const p = parts.value!
  return p.before + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, p.sep) + p.after
}

let io: IntersectionObserver | undefined
let raf = 0

function run() {
  const total = props.duration ?? 1600
  const start = performance.now()
  const step = (now: number) => {
    const k = Math.min((now - start) / total, 1)
    const eased = 1 - (1 - k) ** 4
    shown.value = format(Math.round(parts.value!.target * eased))
    if (k < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!parts.value || reduced || !('IntersectionObserver' in window) || !el.value) return
  shown.value = format(0)
  io = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    io?.disconnect()
    run()
  }, { threshold: 0.6 })
  io.observe(el.value)
})

// Se cambia la lingua mentre si è sulla pagina, mostra direttamente il nuovo valore
watch(() => props.value, (v) => {
  cancelAnimationFrame(raf)
  shown.value = v
})

onBeforeUnmount(() => {
  io?.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<template>
  <!-- Il valore finale invisibile tiene la larghezza, così il testo non "balla" mentre conta -->
  <span ref="el" class="inline-grid tabular-nums">
    <span class="invisible col-start-1 row-start-1" aria-hidden="true">{{ value }}</span>
    <span class="col-start-1 row-start-1" aria-hidden="true">{{ shown }}</span>
    <span class="sr-only">{{ value }}</span>
  </span>
</template>
