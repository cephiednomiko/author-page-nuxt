export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/main.scss'],
  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
      titleTemplate: '%s — Strona autorska',
      title: 'Strona autorska',
    },
  },
  // Nadpisywane zmiennymi NUXT_PUBLIC_API_URL i NUXT_PUBLIC_WEB3FORMS_ACCESS_KEY
  runtimeConfig: {
    public: {
      apiUrl: 'http://localhost:3000',
      web3formsAccessKey: '',
    },
  },
});
