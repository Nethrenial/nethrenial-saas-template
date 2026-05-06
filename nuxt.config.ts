import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: {
    enabled: false,
  },
  css: ['~/assets/css/tailwind.css'],

  runtimeConfig: {
    // Public (exposed to client)
    public: {
      appUrl: process.env.NUXT_APP_URL || 'http://localhost:3000',
      /** Brand name used across the app — change via NUXT_PUBLIC_APP_NAME */
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'Stetch',
      /** Auth page layout style — 'auth1' (centered card) or 'auth2' (split screen) */
      authLayout: (process.env.NUXT_PUBLIC_AUTH_LAYOUT as 'auth1' | 'auth2') || 'auth2',
    },
    // Private (server only)
    oauth: {
      google: {
        clientId: process.env.NUXT_OAUTH_GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.NUXT_OAUTH_GOOGLE_CLIENT_SECRET || '',
        redirectUrl: process.env.NUXT_OAUTH_GOOGLE_REDIRECT_URL || '',
      },
    },
    resend: {
      apiKey: process.env.NUXT_RESEND_API_KEY || '',
      from: process.env.NUXT_RESEND_FROM || '',
    },
    session: {
      maxAge: 60 * 60 * 24 * 7, // 1 week
    },
  },

  // nuxt-auth-utils configuration
  auth: {
    webAuthn: true,
  },

  vite: {
    plugins: [
      {
        name: 'vite-plugin-ignore-sourcemap-warnings',
        apply: 'build',
        configResolved(config) {
          config.build.rollupOptions.onwarn = (warning, warn) => {
            if (
              warning.code === 'SOURCEMAP_BROKEN'
              && warning.plugin === '@tailwindcss/vite:generate:build'
            ) {
              return
            }

            warn(warning)
          }
        },
      },
      tailwindcss(),
    ],
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
        'class-variance-authority',
        'reka-ui',
        'clsx',
        'tailwind-merge',
        'lucide-vue-next',
      ]
    }
  },

  modules: [
    'shadcn-nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils',
    '@nuxtjs/html-validator',
    '@nuxt/fonts',
  ],
})
