<script setup lang="ts">
definePageMeta({
  layout: 'auth1',
})

const route = useRoute()
const token = (route.query.token as string) || ''

const status = ref<'loading' | 'success' | 'error'>('loading')
const message = ref('Verifying your email...')

onMounted(async () => {
  if (!token) {
    status.value = 'error'
    message.value = 'No verification token provided.'
    return
  }

  try {
    await navigateTo('/api/auth/verify-email?token=' + encodeURIComponent(token), {
      external: true,
    })
  } catch {
    status.value = 'error'
    message.value = 'Failed to verify your email. The link may have expired.'
  }
})
</script>

<template>
  <UiCard class="w-full">
    <UiCardContent class="pt-6 text-center space-y-4">
      <template v-if="status === 'loading'">
        <UiSkeleton class="mx-auto h-12 w-12 rounded-full" />
        <UiCardTitle>Verifying your email</UiCardTitle>
        <UiCardDescription>Please wait a moment...</UiCardDescription>
      </template>

      <template v-else-if="status === 'error'">
        <div class="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <svg class="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <UiCardTitle>Verification Failed</UiCardTitle>
        <UiCardDescription>{{ message }}</UiCardDescription>
        <NuxtLink to="/login">
          <UiButton variant="outline" class="mt-4">Back to Login</UiButton>
        </NuxtLink>
      </template>
    </UiCardContent>
  </UiCard>
</template>
