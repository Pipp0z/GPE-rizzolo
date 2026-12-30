<script setup lang="ts">
defineProps<{ items: { q: string, a: string }[] }>()

// Domande aperte: la prima parte aperta. Apertura e chiusura animate (altezza + dissolvenza).
const open = ref(new Set<number>([0]))
const isOpen = (i: number) => open.value.has(i)
function toggle(i: number) {
  const next = new Set(open.value)
  if (next.has(i)) next.delete(i)
  else next.add(i)
  open.value = next
}
const uid = useId()

// Senza JavaScript le risposte restano tutte aperte (vedi le classi scripting:none nel template):
// per questo gli attributi che nascondono le risposte chiuse si mettono solo dopo il caricamento.
const ready = ref(false)
onMounted(() => { ready.value = true })
</script>

<template>
  <section class="section-pad bg-paper">
    <div class="wrap grid gap-10 lg:grid-cols-12">
      <div v-reveal class="lg:col-span-4">
        <p class="kicker"><b>?</b> FAQ</p>
        <h2 class="display mt-4 text-[clamp(2.4rem,5vw,4rem)]">{{ $t('faq.title') }}</h2>
      </div>
      <div class="lg:col-span-8">
        <div v-for="(it, i) in items" :key="it.q" v-reveal="100 + i * 90" class="border-t-2 border-ink py-5">
          <button
            :id="`${uid}-q${i}`"
            type="button"
            :aria-expanded="isOpen(i)"
            :aria-controls="`${uid}-a${i}`"
            class="flex w-full cursor-pointer items-center justify-between gap-6 text-left font-display text-[26px] font-bold uppercase leading-tight text-ink"
            @click="toggle(i)"
          >
            {{ it.q }}
            <span class="shrink-0 font-mono text-2xl transition-transform duration-300 [@media(scripting:none)]:hidden" :class="isOpen(i) ? 'rotate-45' : ''" aria-hidden="true">+</span>
          </button>
          <div
            :id="`${uid}-a${i}`"
            role="region"
            :aria-labelledby="`${uid}-q${i}`"
            :aria-hidden="ready && !isOpen(i) ? 'true' : undefined"
            :inert="ready && !isOpen(i)"
            class="grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none [@media(scripting:none)]:grid-rows-[1fr] [@media(scripting:none)]:opacity-100"
            :class="isOpen(i) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
          >
            <div class="overflow-hidden">
              <p class="max-w-[640px] pt-3 text-[16px] leading-[1.75]">
                <!-- Il numero di telefono nella risposta diventa un link cliccabile -->
                <template v-for="(part, j) in it.a.split(company.phone)" :key="j">
                  <a
                    v-if="j > 0"
                    :href="company.phoneHref"
                    :title="$t('faq.callPhone')"
                    class="whitespace-nowrap font-medium text-brand-ink underline underline-offset-2 hover:no-underline"
                  >{{ company.phone }}</a>{{ part }}
                </template>
              </p>
            </div>
          </div>
        </div>
        <div class="border-t-2 border-ink" />
      </div>
    </div>
  </section>
</template>
