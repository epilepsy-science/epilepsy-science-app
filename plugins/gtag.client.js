// Google Analytics 4, as the Google tag Google gives for this property
// (gtm.js; what it sends is set in the tag's settings in Google Analytics).
// Loads when the environment has a measurement id (nuxt.config.ts), not on
// localhost, and not for visitors with the internal traffic cookie (app.vue
// tells them their metrics are not tracked). Page views on client-side
// navigation come from GA4's enhanced measurement (browser history events).
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public
  const id = config.ga_measurement_id
  if (!id) return
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return

  const internalTraffic = useCookie(config.INTERNAL_TRAFFIC_KEY)
  if (internalTraffic.value == config.INTERNAL_TRAFFIC_VALUE) return

  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())

  useHead({
    script: [{ src: `https://www.googletagmanager.com/gtm.js?id=${id}`, async: true }],
  })
})
