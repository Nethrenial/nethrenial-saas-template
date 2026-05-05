<script setup lang="ts">
import { ArrowRightIcon } from 'lucide-vue-next'
</script>

<template>
  <section class="border-t py-24 sm:py-32">
    <div class="max-w-3xl mx-auto px-4 text-center space-y-8">
      <div class="space-y-4">
        <h2 class="text-3xl font-bold tracking-tight sm:text-4xl">
          Ready to Start Building?
        </h2>
        <p class="text-muted-foreground text-lg">
          Get up and running in minutes with a fully-configured SaaS starter.
        </p>
      </div>
      <NuxtLink to="/signup">
        <UiButton size="lg" class="gap-2">
          Get Started Free
          <ArrowRightIcon class="size-4" />
        </UiButton>
      </NuxtLink>
    </div>
  </section>
</template>
