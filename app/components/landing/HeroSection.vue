<script setup lang="ts">
import { ArrowRightIcon } from 'lucide-vue-next'

const config = useRuntimeConfig()
</script>

<template>
  <section class="relative overflow-hidden">
    <!-- Gradient bg -->
    <div class="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />

    <div class="relative max-w-5xl mx-auto px-4 py-24 sm:py-32 lg:py-40">
      <div class="text-center space-y-8">
        <div class="space-y-4">
          <h1 class="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Build Your SaaS Faster with
            <span class="text-primary">{{ config.public.appName }}</span>
          </h1>
          <p class="max-w-2xl mx-auto text-lg text-muted-foreground sm:text-xl">
            A production-ready Nuxt 4 template with authentication, billing-ready structure, and modern UI components — so you can focus on what makes your product unique.
          </p>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <NuxtLink to="/signup">
            <UiButton size="lg" class="gap-2">
              Get Started
              <ArrowRightIcon class="size-4" />
            </UiButton>
          </NuxtLink>
          <a href="#features">
            <UiButton variant="outline" size="lg">
              Learn More
            </UiButton>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
