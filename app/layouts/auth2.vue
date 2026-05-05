<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <div class="min-h-screen flex flex-col lg:flex-row">
    <!-- Left panel: branding -->
    <div class="relative hidden lg:flex lg:w-1/2 bg-muted/50 items-center justify-center p-12">
      <div class="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
      <div class="relative max-w-md space-y-6">
        <NuxtLink to="/" class="inline-block text-2xl font-bold tracking-tight">
          {{ config.public.appName }}
        </NuxtLink>
        <p class="text-lg text-muted-foreground leading-relaxed">
          A production-ready SaaS starter built with Nuxt 4, designed to help you ship faster.
        </p>
        <div class="space-y-4 pt-6">
          <div class="flex items-start gap-3">
            <div class="mt-0.5 size-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <svg class="size-3 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <span class="text-sm text-muted-foreground">Multi-method authentication ready</span>
          </div>
          <div class="flex items-start gap-3">
            <div class="mt-0.5 size-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <svg class="size-3 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <span class="text-sm text-muted-foreground">Modern UI with shadcn-vue & Tailwind CSS</span>
          </div>
          <div class="flex items-start gap-3">
            <div class="mt-0.5 size-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <svg class="size-3 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <span class="text-sm text-muted-foreground">Serverless PostgreSQL with Drizzle ORM</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right panel: auth form -->
    <div class="flex-1 flex items-center justify-center px-4 py-12 lg:py-0">
      <!-- Mobile branding banner (visible only on small screens) -->
      <div class="absolute top-6 left-0 right-0 text-center lg:hidden">
        <NuxtLink to="/" class="text-sm text-muted-foreground hover:text-foreground transition-colors">
          &larr; {{ config.public.appName }}
        </NuxtLink>
      </div>

      <slot />
    </div>
  </div>
</template>
