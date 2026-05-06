<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12 relative">
    <!-- Subtle background glow -->
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/4 via-transparent to-transparent pointer-events-none" />

    <div class="relative w-full max-w-md space-y-8">
      <!-- Logo / Home link -->
      <div class="flex justify-center">
        <NuxtLink to="/" class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          {{ config.public.appName }}
        </NuxtLink>
      </div>

      <slot />
    </div>
  </div>
</template>
