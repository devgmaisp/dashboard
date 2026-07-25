// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Server-only. The Sanctum bearer token never crosses this boundary.
    apiBaseUrl: process.env.NUXT_API_BASE_URL || process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
    sessionName: process.env.NUXT_SESSION_NAME || 'saas_session',
    // Sealed-cookie key. Must be at least 32 characters and set from the environment in production.
    sessionPassword: process.env.NUXT_SESSION_PASSWORD || 'dev-only-insecure-session-password-change-me',
    sessionMaxAge: Number(process.env.NUXT_SESSION_MAX_AGE || 60 * 60 * 8),
    sessionCookieSecure: process.env.NUXT_SESSION_COOKIE_SECURE === 'true',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
    }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
