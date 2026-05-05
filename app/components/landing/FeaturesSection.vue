<script setup lang="ts">
import {
  FingerprintIcon,
  PaletteIcon,
  DatabaseIcon,
} from 'lucide-vue-next'

const features = [
  {
    icon: FingerprintIcon,
    title: 'Authentication Built-In',
    description:
      'Email/password, magic links, passkeys, and Google OAuth — all pre-configured and ready to go with secure session management.',
  },
  {
    icon: PaletteIcon,
    title: 'Modern UI Components',
    description:
      'Beautiful, accessible UI primitives powered by shadcn-vue and Tailwind CSS v4. Dark mode ready out of the box.',
  },
  {
    icon: DatabaseIcon,
    title: 'Serverless-Ready DB',
    description:
      'Neon serverless PostgreSQL with Drizzle ORM. Type-safe database queries, migrations, and zero-downtime scaling.',
  },
]
</script>

<template>
  <section id="features" class="border-t py-24 sm:py-32">
    <div class="max-w-6xl mx-auto px-4">
      <div class="text-center space-y-4 mb-16">
        <h2 class="text-3xl font-bold tracking-tight sm:text-4xl">
          Everything You Need to Ship Fast
        </h2>
        <p class="max-w-2xl mx-auto text-muted-foreground text-lg">
          Start with a solid foundation. Add your business logic and design — we've handled the rest.
        </p>
      </div>

      <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <UiCard
          v-for="feature in features"
          :key="feature.title"
          class="border-0 bg-muted/50"
        >
          <UiCardHeader>
            <div class="mb-3 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <component :is="feature.icon" class="size-5 text-primary" />
            </div>
            <UiCardTitle>{{ feature.title }}</UiCardTitle>
          </UiCardHeader>
          <UiCardContent>
            <UiCardDescription class="text-sm leading-relaxed">
              {{ feature.description }}
            </UiCardDescription>
          </UiCardContent>
        </UiCard>
      </div>
    </div>
  </section>
</template>
