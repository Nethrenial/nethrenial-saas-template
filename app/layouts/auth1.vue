<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
    <div class="relative w-full max-w-md">
      <!-- Back to home -->
      <div class="absolute -top-12 left-0">
        <NuxtLink to="/" class="text-sm text-muted-foreground hover:text-foreground transition-colors">
          &larr; {{ config.public.appName }}
        </NuxtLink>
      </div>

      <slot />
    </div>
  </div>
</template>
