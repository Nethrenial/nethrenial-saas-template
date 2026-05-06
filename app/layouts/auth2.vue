<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <div class="min-h-screen flex flex-col lg:flex-row bg-background">
    <!-- Left panel: branding -->
    <div class="relative hidden lg:flex lg:w-1/2 items-center justify-center p-12 overflow-hidden">
      <!-- Animated gradient background -->
      <div class="absolute inset-0 bg-linear-to-br from-primary/15 via-primary/5 to-background" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      <div class="absolute top-1/4 -right-32 size-96 rounded-full bg-primary/5 blur-3xl" />

      <!-- Glass card with branding -->
      <div class="relative max-w-md w-full space-y-8">
        <!-- Logo/Brand -->
        <NuxtLink to="/" class="inline-flex items-center gap-3 group">
          <div class="size-10 rounded-xl bg-primary/10 backdrop-blur-xs border border-primary/10 flex items-center justify-center transition-all duration-300 group-hover:bg-primary/15 group-hover:scale-105">
            <svg class="size-5 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <span class="text-2xl font-bold tracking-tight text-foreground">
            {{ config.public.appName }}
          </span>
        </NuxtLink>

        <div class="space-y-3">
          <h2 class="text-3xl font-bold tracking-tight text-foreground leading-tight">
            Build & ship
            <span class="text-primary"> faster</span>
          </h2>
          <p class="text-base text-muted-foreground leading-relaxed">
            A production-ready SaaS starter built with Nuxt 4, designed to help you ship faster with everything you need out of the box.
          </p>
        </div>

        <!-- Feature list with glass cards -->
        <div class="space-y-3">
          <div
            v-for="(feature, i) in [
              { title: 'Multi-method Auth', desc: 'Password, passkeys, magic links & OAuth' },
              { title: 'Modern UI Kit', desc: 'shadcn-vue components with Tailwind CSS v4' },
              { title: 'Serverless DB', desc: 'PostgreSQL via Neon with Drizzle ORM' },
            ]"
            :key="i"
            class="group flex items-start gap-4 p-4 rounded-xl bg-white/5 backdrop-blur-xs border border-border/50 hover:bg-white/10 hover:border-primary/20 transition-all duration-300"
          >
            <div class="mt-0.5 size-5 rounded-full bg-primary/15 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-primary/25">
              <svg class="size-3 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <div>
              <span class="text-sm font-medium text-foreground">{{ feature.title }}</span>
              <p class="text-xs text-muted-foreground mt-0.5">{{ feature.desc }}</p>
            </div>
          </div>
        </div>

        <!-- Testimonial-style quote -->
        <div class="pt-4 border-t border-border/50">
          <blockquote class="text-sm text-muted-foreground italic leading-relaxed">
            "The perfect starting point for any SaaS. Everything just works."
          </blockquote>
        </div>
      </div>
    </div>

    <!-- Right panel: auth form -->
    <div class="flex-1 flex items-center justify-center px-4 py-12 lg:py-0 relative">
      <!-- Subtle right-panel gradient -->
      <div class="absolute inset-0 bg-linear-to-bl from-primary/3 via-transparent to-transparent pointer-events-none" />

      <!-- Mobile branding banner -->
      <div class="absolute top-6 left-0 right-0 flex justify-center lg:hidden">
        <NuxtLink to="/" class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          {{ config.public.appName }}
        </NuxtLink>
      </div>

      <div class="relative w-full max-w-md animate-[fade-in_400ms_ease-out]">
        <slot />
      </div>
    </div>
  </div>
</template>
