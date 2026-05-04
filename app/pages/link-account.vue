<script setup lang="ts">
import { ref } from 'vue'

const route = useRoute()
const token = (route.query.token as string) || ''

const status = ref<'confirm' | 'linking' | 'success' | 'error'>('confirm')
const message = ref('')
const error = ref<string | null>(null)

async function handleLinkAccounts() {
  status.value = 'linking'
  error.value = null

  try {
    await $fetch('/api/auth/link-account', {
      method: 'POST',
      body: { token },
    })

    const { fetch: refreshSession } = useUserSession()
    await refreshSession()

    status.value = 'success'
    message.value = 'Your Google account has been linked! Redirecting...'

    setTimeout(() => {
      navigateTo('/')
    }, 2000)
  } catch (err) {
    status.value = 'error'
    const e = err as { statusMessage?: string; data?: { message?: string } }
    error.value = e.statusMessage || e.data?.message || 'Failed to link accounts'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-12">
    <UiCard class="w-full max-w-md">
      <UiCardContent class="pt-6 text-center space-y-4">
        <!-- Confirmation -->
        <template v-if="status === 'confirm'">
          <div class="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <svg class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"/>
            </svg>
          </div>
          <UiCardTitle>Link Your Accounts</UiCardTitle>
          <UiCardDescription>
            This email is already registered with another sign-in method.
            Would you like to link your Google account so you can sign in with either method?
          </UiCardDescription>
          <div class="flex gap-3 justify-center pt-2">
            <UiButton @click="handleLinkAccounts">
              Link Accounts
            </UiButton>
            <NuxtLink to="/login">
              <UiButton variant="outline">Cancel</UiButton>
            </NuxtLink>
          </div>
        </template>

        <!-- Linking -->
        <template v-else-if="status === 'linking'">
          <UiSkeleton class="mx-auto h-12 w-12 rounded-full" />
          <UiCardTitle>Linking accounts...</UiCardTitle>
        </template>

        <!-- Success -->
        <template v-else-if="status === 'success'">
          <div class="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
            </svg>
          </div>
          <UiCardTitle>Accounts Linked!</UiCardTitle>
          <UiCardDescription>{{ message }}</UiCardDescription>
        </template>

        <!-- Error -->
        <template v-else>
          <div class="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <svg class="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
            </svg>
          </div>
          <UiCardTitle>Linking Failed</UiCardTitle>
          <UiCardDescription>{{ error }}</UiCardDescription>
          <NuxtLink to="/login">
            <UiButton variant="outline" class="mt-2">Back to Login</UiButton>
          </NuxtLink>
        </template>
      </UiCardContent>
    </UiCard>
  </div>
</template>
