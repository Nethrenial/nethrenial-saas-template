<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'en' },
  link: [{ rel: 'icon', href: '/favicon.ico' }],
})

useSeoMeta({
  viewport: 'width=device-width, initial-scale=1',
  title: 'SaaS Template',
  description: 'A production-ready SaaS template built with Nuxt 4',
})
</script>

<template>
  <div class="min-h-screen bg-background text-foreground antialiased">
    <!-- Navigation -->
    <header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div class="max-w-6xl mx-auto flex h-14 items-center justify-between px-4">
        <NuxtLink to="/" class="font-semibold text-lg">
          SaaS Template
        </NuxtLink>

        <nav class="flex items-center gap-2">
          <AuthState v-slot="{ loggedIn, clear }">
            <template v-if="loggedIn">
              <NuxtLink to="/">
                <UiButton variant="ghost" size="sm">Dashboard</UiButton>
              </NuxtLink>
              <UiButton variant="outline" size="sm" @click="clear()">
                Sign Out
              </UiButton>
            </template>
            <template v-else>
              <NuxtLink to="/login">
                <UiButton variant="ghost" size="sm">Sign In</UiButton>
              </NuxtLink>
              <NuxtLink to="/signup">
                <UiButton size="sm">Get Started</UiButton>
              </NuxtLink>
            </template>
          </AuthState>
        </nav>
      </div>
    </header>

    <!-- Page Content -->
    <main>
      <NuxtPage />
    </main>

    <!-- Footer -->
    <footer class="border-t py-6 mt-auto">
      <div class="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
        Built with Nuxt 4 &middot; SaaS Template
      </div>
    </footer>
  </div>
</template>
