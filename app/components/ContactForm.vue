<script setup lang="ts">
import { contactLimits, dialCodes, fullPhone, hasMarkup, isValidEmail, isValidPhone, splitPhone } from '#shared/utils/contact'

const route = useRoute()
const { t, locale } = useI18n()
const { families, familyBySlug, essences } = useContent()

const initialProduct = familyBySlug(String(route.query.prodotto ?? ''))?.name ?? ''
const detail = String(route.query.dettaglio ?? '')

const form = reactive({
  name: '',
  company: '',
  email: '',
  /** Paese del prefisso internazionale (menu accanto al telefono) */
  phoneCountry: 'it',
  /** Solo le cifre del numero, senza prefisso */
  phone: '',
  product: initialProduct,
  essence: '',
  message: detail ? `${t('form.prefill', { detail })}\n` : '',
  privacy: false,
  website: '',
})

const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const error = ref('')
const errorBox = ref<HTMLElement>()

// Controllo dei campi prima dell'invio, con le stesse regole del server (shared/utils/contact.ts).
// Gli errori compaiono dopo il primo tentativo di invio e poi si aggiornano mentre si scrive.
type Checked = 'name' | 'company' | 'email' | 'phone' | 'essence' | 'message' | 'privacy'
/** Stesso ordine dei campi nella pagina: il cursore va sul primo da correggere */
const order: Checked[] = ['name', 'company', 'email', 'phone', 'essence', 'message', 'privacy']
const tried = ref(false)
/** Errore sull'email arrivato dal server (il dominio non riceve posta): sparisce appena si corregge l'indirizzo */
const emailServerError = ref('')
watch(() => form.email, () => { emailServerError.value = '' })
// ---- Telefono: menu del prefisso + campo con sole cifre ----
/** Bandiera emoji di un paese dal codice ISO (it → 🇮🇹): due "lettere regionali" che insieme formano la bandiera */
const flagOf = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65))
/**
 * Paesi del menu: si mostrano bandiera emoji e prefisso. Chrome ed Edge su Windows non disegnano
 * le bandiere emoji e mostrano al loro posto le due lettere del paese (es. "IT +39"): scelta voluta.
 * Ordine: Italia per prima, poi per nome del paese nella lingua della pagina.
 */
const phoneCountries = computed(() => {
  const names = new Intl.DisplayNames([locale.value], { type: 'region' })
  const list = Object.entries(dialCodes).map(([code, dial]) => ({ code, dial, flag: flagOf(code), name: names.of(code.toUpperCase()) ?? code.toUpperCase() }))
  return [list.find(c => c.code === 'it')!, ...list.filter(c => c.code !== 'it').sort((a, b) => a.name.localeCompare(b.name, locale.value))]
})
/** Mentre si scrive, i caratteri che non sono cifre non entrano proprio (il cursore resta dov'è) */
function onlyDigitsWhileTyping(e: InputEvent) {
  if (e.inputType === 'insertText' && e.data && /\D/.test(e.data)) e.preventDefault()
}
// Numero incollato o compilato in automatico dal browser: se ha il prefisso (+39…, 0041…) lo si sposta
// nel menu, e nel campo restano solo le cifre
watch(() => form.phone, (v) => {
  if (!/\D/.test(v)) return
  const { country, digits } = splitPhone(v, form.phoneCountry)
  form.phoneCountry = country
  form.phone = digits
})
const errors = computed<Record<Checked, string>>(() => {
  const html = (v: string) => (hasMarkup(v) ? t('form.errHtml') : '')
  return {
    name: !form.name.trim() ? t('form.errName') : html(form.name),
    company: html(form.company),
    email: isValidEmail(form.email.trim()) ? emailServerError.value : t('form.errEmail'),
    // Almeno 6 cifre nel numero vero e proprio, e numero completo valido (massimo 15 cifre con il prefisso)
    phone: form.phone && (form.phone.length < 6 || !isValidPhone(fullPhone(form.phoneCountry, form.phone))) ? t('form.errPhone') : '',
    essence: html(form.essence),
    message: form.message.trim().length < 5 ? t('form.errMessage') : html(form.message),
    privacy: form.privacy ? '' : t('form.errPrivacy'),
  }
})
const shown = (k: Checked) => (tried.value ? errors.value[k] : '')
/** Attributi per collegare il messaggio d'errore al campo (lettori di schermo) */
const a11y = (k: Checked) => ({
  'aria-invalid': shown(k) ? 'true' : undefined,
  'aria-describedby': shown(k) ? `cf-${k}-err` : undefined,
})

async function submit() {
  tried.value = true
  const firstInvalid = order.find(k => errors.value[k])
  if (firstInvalid) {
    // Porta il cursore (e il lettore di schermo) sul primo campo da correggere
    document.getElementById(`cf-${firstInvalid}`)?.focus()
    return
  }
  status.value = 'sending'
  error.value = ''
  try {
    // Al server il telefono arriva già completo di prefisso (+39…), come lo controlla
    await $fetch('/api/contact', { method: 'POST', body: { ...form, phone: fullPhone(form.phoneCountry, form.phone) } })
    status.value = 'sent'
  }
  catch (e: any) {
    const code = e?.statusCode ?? e?.data?.statusCode
    // Email scritta bene ma con un dominio che non riceve posta: errore sotto il campo email
    if (code === 400 && e?.data?.data?.field === 'email') {
      emailServerError.value = t('form.errEmailDomain')
      status.value = 'idle'
      await nextTick()
      document.getElementById('cf-email')?.focus()
      return
    }
    error.value = code === 400
      ? t('form.errValid')
      : code === 429
        ? t('form.errTooMany')
        : code === 503
          ? t('form.errUnavail', { email: company.email })
          : t('form.errGeneric', { email: company.email })
    status.value = 'error'
    // Porta l'attenzione sul riquadro d'errore (anche per chi usa la tastiera o un lettore di schermo)
    await nextTick()
    errorBox.value?.focus()
  }
}

const L = contactLimits
const field = 'w-full border-2 border-ink bg-cream px-3.5 py-3 text-[15px] text-ink outline-none transition focus:bg-white focus:shadow-[4px_4px_0_#ee7623]'
const label = 'mb-1.5 block font-mono text-[12px] font-medium uppercase tracking-[.1em] text-ink'
const invalid = '!border-red-700'
const errText = 'mt-1.5 text-[13px] font-semibold text-red-700'
</script>

<template>
  <div v-if="status === 'sent'" class="border-2 border-ink bg-cream p-8 shadow-[8px_8px_0_#ee7623]" role="status">
    <h3 class="display text-[40px]">{{ $t('form.sentTitle') }}</h3>
    <p class="mt-3 text-[15px] leading-relaxed text-muted">
      {{ $t('form.sentText', { name: form.name }) }}
    </p>
  </div>

  <form v-else class="grid gap-4 sm:grid-cols-2" novalidate @submit.prevent="submit">
    <p class="text-[13px] text-muted sm:col-span-2">{{ $t('form.required') }}</p>
    <div>
      <label for="cf-name" :class="label">{{ $t('form.name') }}</label>
      <input id="cf-name" v-model="form.name" :class="[field, shown('name') ? invalid : '']" required :maxlength="L.name" autocomplete="name" v-bind="a11y('name')">
      <p v-if="shown('name')" id="cf-name-err" :class="errText">{{ shown('name') }}</p>
    </div>
    <div>
      <label for="cf-company" :class="label">{{ $t('form.company') }}</label>
      <input id="cf-company" v-model="form.company" :class="[field, shown('company') ? invalid : '']" :maxlength="L.company" autocomplete="organization" v-bind="a11y('company')">
      <p v-if="shown('company')" id="cf-company-err" :class="errText">{{ shown('company') }}</p>
    </div>
    <div>
      <label for="cf-email" :class="label">{{ $t('form.email') }}</label>
      <input id="cf-email" v-model="form.email" type="email" :class="[field, shown('email') ? invalid : '']" required :maxlength="L.email" autocomplete="email" v-bind="a11y('email')">
      <p v-if="shown('email')" id="cf-email-err" :class="errText">{{ shown('email') }}</p>
    </div>
    <div>
      <label for="cf-phone" :class="label">{{ $t('form.phone') }}</label>
      <div class="flex gap-2">
        <select
          id="cf-phone-country"
          v-model="form.phoneCountry"
          :aria-label="$t('form.dial')"
          :class="[field, '!w-[6.5rem] shrink-0 !px-2']"
        >
          <option v-for="c in phoneCountries" :key="c.code" :value="c.code">{{ c.flag }} +{{ c.dial }}</option>
        </select>
        <input
          id="cf-phone"
          v-model="form.phone"
          type="tel"
          inputmode="numeric"
          maxlength="15"
          :class="[field, 'min-w-0', shown('phone') ? invalid : '']"
          autocomplete="tel-national"
          v-bind="a11y('phone')"
          @beforeinput="onlyDigitsWhileTyping"
        >
      </div>
      <p v-if="shown('phone')" id="cf-phone-err" :class="errText">{{ shown('phone') }}</p>
    </div>
    <div>
      <label for="cf-product" :class="label">{{ $t('form.product') }}</label>
      <select id="cf-product" v-model="form.product" :class="field">
        <option value="">{{ $t('form.select') }}</option>
        <option v-for="f in families" :key="f.slug" :value="f.name">{{ f.name }}</option>
        <option :value="$t('form.other')">{{ $t('form.other') }}</option>
      </select>
    </div>
    <div>
      <label for="cf-essence" :class="label">{{ $t('form.essence') }}</label>
      <input id="cf-essence" v-model="form.essence" list="essences" :class="[field, shown('essence') ? invalid : '']" :maxlength="L.essence" :placeholder="$t('form.essencePh')" v-bind="a11y('essence')">
      <datalist id="essences"><option v-for="e in essences" :key="e" :value="e" /></datalist>
      <p v-if="shown('essence')" id="cf-essence-err" :class="errText">{{ shown('essence') }}</p>
    </div>
    <div class="sm:col-span-2">
      <label for="cf-message" :class="label">{{ $t('form.message') }}</label>
      <textarea
        id="cf-message"
        v-model="form.message"
        rows="5"
        :class="[field, shown('message') ? invalid : '']"
        required
        :maxlength="L.message"
        :placeholder="$t('form.messagePh')"
        v-bind="a11y('message')"
      />
      <p v-if="shown('message')" id="cf-message-err" :class="errText">{{ shown('message') }}</p>
    </div>

    <!-- honeypot -->
    <input v-model="form.website" class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true">

    <div class="sm:col-span-2">
      <label class="flex items-start gap-2.5 text-[13px] leading-snug text-muted">
        <input id="cf-privacy" v-model="form.privacy" type="checkbox" class="mt-0.5 size-4 accent-brand" required v-bind="a11y('privacy')">
        <i18n-t keypath="form.privacy" tag="span" scope="global">
          <template #link><NuxtLinkLocale to="/privacy" class="font-semibold text-brand-ink underline">{{ $t('form.privacyLink') }}</NuxtLinkLocale></template>
        </i18n-t>
      </label>
      <p v-if="shown('privacy')" id="cf-privacy-err" :class="errText">{{ shown('privacy') }}</p>
    </div>

    <!-- Errore di invio (server non raggiungibile, invio non riuscito, troppe richieste…): i dati scritti restano nel modulo -->
    <div
      v-if="status === 'error'"
      ref="errorBox"
      tabindex="-1"
      role="alert"
      class="flex items-start gap-3 border-2 border-red-700 bg-red-50 p-4 text-red-800 outline-none sm:col-span-2"
    >
      <svg viewBox="0 0 24 24" class="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 7v6M12 16.5v.5" stroke-linecap="round" />
      </svg>
      <div>
        <p class="font-mono text-[12px] font-medium uppercase tracking-[.1em]">{{ $t('form.errTitle') }}</p>
        <p class="mt-1 text-[14px] font-semibold leading-snug">{{ error }}</p>
      </div>
    </div>

    <div class="sm:col-span-2">
      <button type="submit" class="btn disabled:opacity-60" :disabled="status === 'sending'">
        <template v-if="status === 'sending'">{{ $t('form.sending') }}</template>
        <template v-else>{{ $t('form.send') }} <span aria-hidden="true">↗</span></template>
      </button>
    </div>
  </form>
</template>
