export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  
  modules: ['@nuxtjs/tailwindcss'],
  
  css: ['~/assets/css/main.css'],
  
  runtimeConfig: {
    secretKey: process.env.SECRET_KEY || 'tree-hole-secret-key-2024',
  },
  
  nitro: {
    cookies: {
      parseJSON: true,
    },
  },

  routeRules: {
    '/api/**': {
      cors: true,
    },
  },
})
