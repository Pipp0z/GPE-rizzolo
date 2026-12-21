# Istruzioni per Claude

## Comunicazione
- Scrivere sempre e solo in italiano: risposte finali, messaggi intermedi tra un'azione e l'altra, domande e riepiloghi. Codice e nomi di file restano come sono.

## Sito GPE-rizzolo (Nuxt)
- Niente indici numerati delle sezioni (es. "01 La nostra storia"): sono stati tolti da home e pagina Azienda (righe `kicker` commentate). Non reintrodurli.
- Le voci del menu portano tutte a pagine dedicate (non ad ancore nella home).
- Traduzioni: i file `i18n/locales/*.json` sono generati da `scripts/i18n/build.py`, che legge `gen5.py` (elenco completo dei testi it/en, stesso ordine dei `.json`; le bozze fr/de restano in `gen1`–`gen4`). Ogni testo nuovo o modificato va scritto sia nei `.json` sia in `gen5.py`, altrimenti si perde alla rigenerazione.
- Gli slug inglesi delle pagine prodotto stanno in `app/utils/site.ts` (campo `en`), gli indirizzi tradotti delle altre pagine in `nuxt.config.ts` (`i18n.pages`).
