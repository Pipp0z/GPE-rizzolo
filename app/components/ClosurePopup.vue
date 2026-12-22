<script setup lang="ts">
// Popup di chiusura straordinaria (ferie, festività): si apre da solo una volta per visita,
// poco dopo il caricamento. Si riapre dalla scritta nella barra in alto (AppHeader, stato condiviso 'closure-popup').
// Su telefono è un pannello che sale dal basso e lascia vedere la pagina (Google penalizza i popup a tutto schermo).
const { closure } = useClosure()
const open = useState('closure-popup', () => false)
const dialog = ref<HTMLDialogElement>()
const panel = ref<HTMLElement>()
const overlay = ref<HTMLElement>()
const okBtn = ref<HTMLButtonElement>()
const SEEN = 'closure-popup-seen'

// Prima apertura automatica: solo se in questa visita non è ancora comparso
watch(closure, (c) => {
  if (!c || sessionStorage.getItem(SEEN)) return
  setTimeout(() => { open.value = true }, 700)
})

watch(open, async (v) => {
  await nextTick()
  const d = dialog.value
  if (!v || !d || d.open) return
  sessionStorage.setItem(SEEN, '1')
  d.showModal()
  document.documentElement.style.overflow = 'hidden'
  okBtn.value?.focus()
})

let closing = false
function close() {
  const d = dialog.value
  if (!d?.open || closing) return
  const finish = () => {
    d.close()
    document.documentElement.style.overflow = ''
    open.value = false
    closing = false
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
  closing = true
  // Uscita: il timbro si stacca, il pannello scende e sfuma, lo sfondo si schiarisce
  panel.value?.querySelector('.stamp')?.animate(
    [{ opacity: 1, transform: 'scale(1) rotate(-6deg)' }, { opacity: 0, transform: 'scale(1.6) rotate(-14deg) translateY(-30px)' }],
    { duration: 240, easing: 'ease-in', fill: 'forwards' },
  )
  overlay.value?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 120, easing: 'ease-out', fill: 'forwards' })
  // Su telefono il pannello riscende fino a uscire dallo schermo, su computer scende di poco e sfuma
  const sheet = window.matchMedia('(max-width: 767px)').matches
  const anim = panel.value?.animate(
    sheet
      ? [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }]
      : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(60px)' }],
    { duration: sheet ? 420 : 380, delay: 120, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
  )
  if (anim) anim.onfinish = finish
  else finish()
}

// Esc: chiusura con animazione invece di quella istantanea del browser
function onCancel(e: Event) {
  e.preventDefault()
  close()
}

// Chiusura fatta dal browser senza passare da close() (es. Esc premuto due volte in Chrome)
function onClosed() {
  document.documentElement.style.overflow = ''
  open.value = false
  closing = false
}

onBeforeUnmount(() => { document.documentElement.style.overflow = '' })
</script>

<template>
  <dialog
    v-if="closure"
    ref="dialog"
    aria-labelledby="closure-title"
    class="m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    @cancel="onCancel"
    @close="onClosed"
  >
    <div v-if="open" class="flex h-full items-end justify-center md:items-center md:p-6">
      <div ref="overlay" class="closure-overlay absolute inset-0 bg-ink/70 backdrop-blur-[2px]" aria-hidden="true" @click="close" />

      <div
        ref="panel"
        class="closure-panel blueprint-dark relative max-h-[88vh] w-full overflow-y-auto overflow-x-hidden border-t-[6px] border-brand bg-ink text-white md:max-w-[660px] md:border-[6px] md:shadow-[14px_14px_0_#ee7623]"
      >
        <button
          type="button"
          class="absolute right-3 top-3 z-10 grid size-11 place-items-center border-2 border-white/30 text-[22px] leading-none text-white/80 transition hover:border-brand hover:bg-brand hover:text-ink"
          :aria-label="$t('closure.dismiss')"
          @click="close"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div class="px-6 pb-7 pt-8 md:px-10 md:pb-10 md:pt-11">
          <!-- Timbro: cade dall'alto e "sbatte" sul pannello -->
          <div class="relative inline-block">
            <span class="stamp-burst pointer-events-none absolute inset-0 border-[5px] border-brand" aria-hidden="true" />
            <p class="stamp display border-[5px] border-brand px-4 pb-1 pt-2 text-[clamp(2.4rem,7vw,3.8rem)] !leading-none text-brand shadow-[6px_6px_0_rgb(238_118_35/.35)]">
              {{ closure.active ? $t('closure.stampNow') : $t('closure.stampSoon') }}
            </p>
          </div>

          <p id="closure-title" class="mt-7 flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[.16em] text-brand">
            <span class="relative flex size-2.5">
              <span class="absolute inline-flex size-full rounded-full bg-brand opacity-75 motion-safe:animate-ping" />
              <span class="relative inline-flex size-2.5 rounded-full bg-brand" />
            </span>
            {{ closure.title }}
          </p>
          <p class="display mt-2 text-[clamp(2.6rem,9vw,4.6rem)] !text-white">
            {{ closure.fromShort }} <span class="text-brand" aria-hidden="true">→</span><span class="sr-only">–</span> {{ closure.toShort }}
          </p>

          <div class="mt-5 border-t border-white/15 pt-5">
            <p class="font-mono text-[12px] uppercase tracking-[.16em] text-white/60">{{ $t('closure.backLabel') }}</p>
            <p class="display mt-1 text-[clamp(1.5rem,4vw,2.1rem)] !text-brand">{{ closure.backDate }}</p>
            <p class="mt-3 text-[15px] leading-relaxed text-white/75">{{ $t('closure.write') }}</p>
          </div>

          <div class="mt-7 flex flex-wrap gap-3">
            <button ref="okBtn" type="button" class="btn" @click="close">{{ $t('closure.ok') }}</button>
            <NuxtLinkLocale to="/contatti" class="btn btn-light" @click="close">{{ $t('closure.cta') }} <span aria-hidden="true">→</span></NuxtLinkLocale>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.stamp,
.stamp-burst {
  transform: rotate(-6deg);
}

.stamp-burst {
  opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .closure-overlay {
    animation: overlay-in .35s ease-out both;
  }

  .closure-panel {
    animation: panel-in .45s cubic-bezier(.2, .8, .2, 1) both, panel-shake .32s ease-out .73s;
  }

  /* Timbro: entra quando il pannello è arrivato, colpisce a metà animazione */
  .stamp {
    opacity: 0;
    animation: stamp-in .6s cubic-bezier(.5, 0, .75, 0) .4s forwards;
  }

  .stamp-burst {
    animation: stamp-burst .7s ease-out .73s;
  }
}

@keyframes overlay-in {
  from { opacity: 0; }
}

@keyframes panel-in {
  from { opacity: 0; transform: translateY(60px); }
}

/* Telefono: pannello che sale da sotto il bordo dello schermo */
@media (prefers-reduced-motion: no-preference) and (max-width: 767px) {
  .closure-panel {
    animation: sheet-in .5s cubic-bezier(.2, .8, .2, 1) both, panel-shake .32s ease-out .73s;
  }
}

@keyframes sheet-in {
  from { transform: translateY(100%); }
}

@keyframes stamp-in {
  0% { opacity: 0; transform: scale(3.2) rotate(-20deg); filter: blur(3px); }
  55% { opacity: 1; transform: scale(.9) rotate(-5deg); filter: blur(0); animation-timing-function: ease-out; }
  75% { transform: scale(1.05) rotate(-6.5deg); }
  100% { opacity: 1; transform: scale(1) rotate(-6deg); }
}

@keyframes stamp-burst {
  0% { opacity: .7; transform: scale(1) rotate(-6deg); }
  100% { opacity: 0; transform: scale(1.7) rotate(-6deg); }
}

@keyframes panel-shake {
  0%, 100% { transform: translate(0, 0); }
  20% { transform: translate(-3px, 2px); }
  40% { transform: translate(3px, -1px); }
  60% { transform: translate(-2px, 1px); }
  80% { transform: translate(1px, 0); }
}
</style>
