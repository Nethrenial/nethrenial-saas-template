<script setup lang="ts">
import { UsersIcon, CreditCardIcon, TrendingUpIcon } from 'lucide-vue-next'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})

const { user } = useUserSession()

const metrics = [
  { label: 'Total Users', value: '—', icon: UsersIcon, change: 'Setup your database to see metrics' },
  { label: 'Monthly Revenue', value: '—', icon: CreditCardIcon, change: 'Connect payments to track' },
  { label: 'Active Now', value: '—', icon: TrendingUpIcon, change: 'Add analytics integration' },
]
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-3xl font-bold tracking-tight">Overview</h1>
      <p class="mt-1 text-muted-foreground">
        Welcome back, {{ user?.name || user?.email }}
      </p>
    </div>

    <!-- Metric Cards -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UiCard v-for="metric in metrics" :key="metric.label">
        <UiCardHeader class="flex-row items-center justify-between pb-2">
          <UiCardTitle class="text-sm font-medium text-muted-foreground">
            {{ metric.label }}
          </UiCardTitle>
          <component :is="metric.icon" class="size-4 text-muted-foreground" />
        </UiCardHeader>
        <UiCardContent>
          <div class="text-2xl font-bold">{{ metric.value }}</div>
          <p class="text-xs text-muted-foreground mt-1">{{ metric.change }}</p>
        </UiCardContent>
      </UiCard>
    </div>

    <!-- Placeholder Chart Area -->
    <UiCard>
      <UiCardHeader>
        <UiCardTitle>Activity</UiCardTitle>
        <UiCardDescription>Your application metrics will appear here</UiCardDescription>
      </UiCardHeader>
      <UiCardContent>
        <div class="space-y-3">
          <UiSkeleton class="h-4 w-full" />
          <UiSkeleton class="h-4 w-3/4" />
          <UiSkeleton class="h-4 w-1/2" />
          <UiSkeleton class="h-40 w-full rounded-xl" />
        </div>
      </UiCardContent>
    </UiCard>
  </div>
</template>
