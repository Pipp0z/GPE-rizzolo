import { resolve4, resolve6, resolveMx } from 'node:dns/promises'
import nodemailer from 'nodemailer'
// Regole dei campi condivise con il modulo nel browser
import { cleanField, contactLimits, hasMarkup, isValidEmail, isValidPhone } from '#shared/utils/contact'

// Limiti tenuti in memoria: si azzerano al riavvio del server, sufficienti per un sito di queste dimensioni.

// 1) Per indirizzo IP: massimo 5 richieste ogni 10 minuti (contro chi tempesta il modulo).
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

// 2) Tetto complessivo: massimo 50 email inviate nelle ultime 24 ore, da chiunque arrivino.
//    Protegge la casella e l'account di posta anche da chi cambia IP di continuo.
//    Superato il tetto il modulo smette di inviare e invita a scrivere direttamente all'indirizzo email.
const DAY_MS = 24 * 60 * 60 * 1000
const MAX_PER_DAY = 50
let sentToday: number[] = []

function dailyCapReached(): boolean {
  const now = Date.now()
  sentToday = sentToday.filter(t => now - t < DAY_MS)
  return sentToday.length >= MAX_PER_DAY
}

/**
 * Il dominio dell'email riceve posta? Chiede al DNS i server di posta (MX) del dominio;
 * se non ne ha, vale anche un indirizzo del dominio stesso (regola standard della posta).
 * Ferma gli indirizzi inventati o con errori di battitura nel dominio (es. "gmial.com").
 * Se è il DNS a non rispondere (rete, tempo scaduto) l'email si accetta: meglio non perdere un cliente vero.
 */
async function domainReceivesMail(email: string): Promise<boolean> {
  const domain = email.split('@')[1]!.toLowerCase()
  const withTimeout = <T>(p: Promise<T>) => Promise.race([
    p,
    new Promise<never>((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), 4000)),
  ])
  const notFound = (e: any) => e?.code === 'ENOTFOUND' || e?.code === 'ENODATA'
  try {
    const mx = await withTimeout(resolveMx(domain))
    // MX "nullo" (punto vuoto): il dominio dichiara di non ricevere posta
    return mx.some(r => r.exchange && r.exchange !== '.')
  }
  catch (e) {
    if (!notFound(e)) return true
  }
  for (const lookup of [resolve4, resolve6]) {
    try {
      if ((await withTimeout(lookup(domain))).length) return true
    }
    catch (e) {
      if (!notFound(e)) return true
    }
  }
  return false
}

function tooMany(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  // Pulizia occasionale degli IP non più attivi
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (v.every(t => now - t >= WINDOW_MS)) hits.delete(k)
  }
  return recent.length > MAX_PER_WINDOW
}

const bad = (statusMessage: string) => createError({ statusCode: 400, statusMessage })

export default defineEventHandler(async (event) => {
  const raw = await readBody<Record<string, unknown> | null>(event).catch(() => null)
  const body = raw && typeof raw === 'object' ? raw : {}

  // I bot compilano il campo nascosto: rispondiamo ok senza inviare nulla.
  if (body.website) return { ok: true }

  if (tooMany(getRequestIP(event, { xForwardedFor: true }) ?? 'sconosciuto')) {
    throw createError({ statusCode: 429, statusMessage: 'Troppe richieste, riprova tra qualche minuto.' })
  }

  const L = contactLimits
  const name = cleanField(body.name, L.name)
  const company = cleanField(body.company, L.company)
  const email = cleanField(body.email, L.email)
  const phone = cleanField(body.phone, L.phone)
  const product = cleanField(body.product, L.product)
  const essence = cleanField(body.essence, L.essence)
  const message = cleanField(body.message, L.message, true)

  if (!name || !isValidEmail(email) || message.length < 5) throw bad('Compila nome, email valida e messaggio.')
  if (phone && !isValidPhone(phone)) throw bad('Numero di telefono non valido.')
  if ([name, company, product, essence, message].some(hasMarkup)) throw bad('Il testo contiene codice HTML.')
  if (body.privacy !== true) throw bad('Devi accettare l’informativa privacy.')
  if (!(await domainReceivesMail(email))) {
    // `data.field` dice al modulo sotto quale campo mostrare l'errore
    throw createError({ statusCode: 400, statusMessage: 'Il dominio dell’email non riceve posta.', data: { field: 'email' } })
  }

  if (dailyCapReached()) {
    console.warn(`[contact] Raggiunto il tetto di ${MAX_PER_DAY} richieste in 24 ore: invio sospeso.`)
    throw createError({ statusCode: 503, statusMessage: 'Invio non disponibile al momento. Scrivici a info@gperizzolo.it.' })
  }

  const { smtp } = useRuntimeConfig(event)
  if (!smtp.host) {
    console.warn('[contact] SMTP non configurato, richiesta non inviata:', { name, email })
    throw createError({ statusCode: 503, statusMessage: 'Invio non disponibile al momento. Scrivici a info@gperizzolo.it.' })
  }

  const lines = [
    `Nome: ${name}`,
    `Azienda: ${company || '-'}`,
    `Email: ${email}`,
    `Telefono: ${phone || '-'}`,
    `Prodotto: ${product || '-'}`,
    `Essenza: ${essence || '-'}`,
    '',
    message,
  ]

  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: Number(smtp.port),
    secure: Number(smtp.port) === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  })

  // Solo testo semplice (niente HTML): anche se qualcosa sfuggisse ai controlli, nella mail non verrebbe eseguito
  await transport.sendMail({
    from: smtp.from || smtp.user,
    to: smtp.to,
    replyTo: email,
    subject: `Richiesta preventivo dal sito - ${product || name}`,
    text: lines.join('\n'),
  })
  sentToday.push(Date.now())

  return { ok: true }
})
