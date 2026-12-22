<script setup lang="ts">
const { t } = useI18n()
const siteUrl = useRuntimeConfig().public.siteUrl as string

// html lang/dir, hreflang e canonical per ogni lingua.
// useHead riceve una funzione: così i valori si aggiornano quando cambiano pagina o lingua.
const i18nHead = useLocaleHead({ dir: true, seo: true })

useHead(() => ({
  htmlAttrs: { lang: i18nHead.value.htmlAttrs?.lang, dir: i18nHead.value.htmlAttrs?.dir },
  link: [...(i18nHead.value.link ?? [])],
  meta: [...(i18nHead.value.meta ?? [])],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [{
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        'url': siteUrl,
        'name': company.name,
        'inLanguage': ['it-IT', 'en-GB'],
        'publisher': { '@id': `${siteUrl}/#organization` },
      }, {
      '@type': ['Organization', 'LocalBusiness'],
      '@id': `${siteUrl}/#organization`,
      'name': company.legalName,
      'alternateName': company.name,
      'url': siteUrl,
      'logo': `${siteUrl}${images.logo}`,
      'image': `${siteUrl}${images.share}`,
      'description': t('seo.home.desc'),
      'foundingDate': String(company.since),
      'vatID': `IT${company.vat}`,
      'sameAs': socials.map(s => s.href),
      'telephone': company.phone,
      'email': company.email,
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': company.address.street,
        'postalCode': company.address.zip,
        'addressLocality': company.address.city,
        'addressRegion': company.address.province,
        'addressCountry': 'IT',
      },
      'geo': { '@type': 'GeoCoordinates', ...geo },
      'openingHoursSpecification': [
        ...company.hours.map(h => ({
          '@type': 'OpeningHoursSpecification',
          'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          ...h,
        })),
        // Chiusure straordinarie: per schema.org "chiuso tutto il giorno" = opens e closes 00:00 nel periodo indicato
        ...closures.map(c => ({
          '@type': 'OpeningHoursSpecification',
          'opens': '00:00',
          'closes': '00:00',
          'validFrom': c.from,
          'validThrough': c.to,
        })),
      ],
      'hasMap': `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${company.name}, ${company.address.street}, ${company.address.zip} ${company.address.city}`)}`,
      // Paesi serviti: Italia + quelli della mappa export (utils/site.ts)
      'areaServed': ['IT', ...exportCountries.map(c => c.key.toUpperCase())],
      }],
    }),
  }],
}))
</script>

<template>
  <div class="pb-[52px] md:pb-0">
    <NuxtRouteAnnouncer />
    <a href="#contenuto" class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:bg-white focus:p-3">{{ $t('nav.skip') }}</a>
    <ClosurePopup />
    <AppHeader />
    <main id="contenuto">
      <NuxtPage />
    </main>
    <AppFooter />
    <MobileContactBar />
    <BackToTop />
  </div>
</template>
