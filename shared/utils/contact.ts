// Regole del modulo contatti, condivise da ContactForm.vue (controllo immediato nel browser)
// e da server/api/contact.post.ts (controllo vero: quello del browser si può aggirare).

/** Lunghezze massime dei campi */
export const contactLimits = {
  name: 120,
  company: 160,
  email: 254,
  phone: 16,
  product: 120,
  essence: 120,
  message: 5000,
} as const

/**
 * Email valida: parte prima della @ con lettere, numeri e . _ % + ' -,
 * dominio con almeno un punto, niente punti doppi o in testa/coda, estensione di almeno 2 lettere.
 */
const EMAIL_RE = /^(?!\.)(?!.*\.\.)[\w.%+'-]+(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i

export function isValidEmail(v: string): boolean {
  return v.length <= contactLimits.email && EMAIL_RE.test(v)
}

/** Telefono (facoltativo): solo cifre, con un eventuale + iniziale per il prefisso internazionale; da 6 a 15 cifre */
export function isValidPhone(v: string): boolean {
  return /^\+?\d{6,15}$/.test(v)
}

/**
 * Prefissi internazionali del menu del modulo (codice paese ISO → prefisso senza +).
 * Europa, Balcani, Turchia e Nord America; i nomi dei paesi li traduce il browser (Intl.DisplayNames).
 */
export const dialCodes: Record<string, string> = {
  it: '39', us: '1', al: '355', ad: '376', at: '43', be: '32', ba: '387', bg: '359', ca: '1', cy: '357', hr: '385',
  dk: '45', ee: '372', fi: '358', fr: '33', de: '49', gr: '30', ie: '353', lv: '371', li: '423', lt: '370',
  lu: '352', mk: '389', mt: '356', mc: '377', me: '382', no: '47', nl: '31', pl: '48', pt: '351', gb: '44',
  cz: '420', ro: '40', sm: '378', rs: '381', sk: '421', si: '386', es: '34', se: '46', ch: '41',
  tr: '90', hu: '36',
}

/** Numero completo da inviare: +prefisso e cifre (vuoto se il numero non è stato scritto) */
export function fullPhone(country: string, digits: string): string {
  return digits ? `+${dialCodes[country] ?? ''}${digits}` : ''
}

/**
 * Numero incollato o compilato in automatico, magari già con il prefisso ("+39 333 1234567", "0041 44…"):
 * riconosce il prefisso (il più lungo che corrisponde) e restituisce paese e sole cifre.
 * Senza prefisso restituisce solo le cifre e lascia il paese com'è.
 */
export function splitPhone(text: string, current: string): { country: string, digits: string } {
  const s = text.trim()
  const digits = s.replace(/\D/g, '')
  const intl = s.startsWith('+') ? digits : s.startsWith('00') ? digits.slice(2) : ''
  if (intl) {
    // Se il paese scelto ha già quel prefisso lo si tiene (es. +1: Stati Uniti o Canada)
    const own = dialCodes[current]
    if (own && intl.startsWith(own)) return { country: current, digits: intl.slice(own.length) }
    const match = Object.entries(dialCodes)
      .filter(([, code]) => intl.startsWith(code))
      .sort((a, b) => b[1].length - a[1].length)[0]
    if (match) return { country: match[0], digits: intl.slice(match[1].length) }
  }
  return { country: current, digits }
}

/** Codice HTML o script nel testo: tag come <script>, <a href…>, </div>, oppure "javascript:" */
export function hasMarkup(v: string): boolean {
  return /<\s*\/?\s*[a-z!][^>]*>/i.test(v) || /javascript\s*:/i.test(v)
}

/**
 * Pulisce un campo: toglie i caratteri di controllo invisibili e gli spazi in testa/coda,
 * taglia alla lunghezza massima. Nei campi di una riga toglie anche gli a capo
 * (così niente può finire nelle intestazioni della mail, es. l'oggetto).
 */
export function cleanField(v: unknown, max: number, multiline = false): string {
  const s = typeof v === 'string' ? v : ''
  const noControl = multiline
    ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    : s.replace(/[\u0000-\u001F\u007F]+/g, ' ')
  return noControl.trim().slice(0, max)
}
