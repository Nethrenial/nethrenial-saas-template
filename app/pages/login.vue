<script setup lang="ts">
import { ref } from 'vue'
import { z } from 'zod'

definePageMeta({
  middleware: ['guest'],
})

const { fetch: refreshSession } = useUserSession()
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const error = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const authMode = ref<'password' | 'magic-link'>('password')

async function handleLogin() {
  error.value = null
  isLoading.value = true

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })

    await refreshSession()
    await navigateTo('/')
  } catch (err) {
    const e = err as { statusCode?: number; statusMessage?: string; data?: { message?: string } }
    error.value = e.statusMessage || e.data?.message || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}

async function handleMagicLink() {
  error.value = null
  successMessage.value = null
  isLoading.value = true

  try {
    await $fetch('/api/auth/magic-link/send', {
      method: 'POST',
      body: { email: email.value },
    })

    successMessage.value = 'Check your email for a magic link to sign in.'
  } catch {
    // Always show success to prevent email enumeration
    successMessage.value = 'If an account exists, a magic link has been sent.'
  } finally {
    isLoading.value = false
  }
}

async function handlePasskeyLogin() {
  error.value = null
  try {
    const { authenticate } = useWebAuthn({
      authenticateEndpoint: '/api/auth/webauthn/authenticate',
    })
    await authenticate(email.value || undefined)
    await refreshSession()
    await navigateTo('/')
  } catch (err) {
    const e = err as { message?: string }
    error.value = e.message || 'Passkey authentication failed'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md space-y-8">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p class="mt-2 text-muted-foreground">
          Sign in to your account to continue
        </p>
      </div>

      <!-- Error Alert -->
      <UiAlert v-if="error" variant="destructive">
        <UiAlertDescription>{{ error }}</UiAlertDescription>
      </UiAlert>

      <!-- Success Alert -->
      <UiAlert v-if="successMessage">
        <UiAlertDescription>{{ successMessage }}</UiAlertDescription>
      </UiAlert>

      <!-- Auth Mode Tabs -->
      <UiTabs v-model="authMode" class="w-full">
        <UiTabsList class="grid w-full grid-cols-2">
          <UiTabsTrigger value="password">Password</UiTabsTrigger>
          <UiTabsTrigger value="magic-link">Magic Link</UiTabsTrigger>
        </UiTabsList>

        <!-- Password Login -->
        <UiTabsContent value="password">
          <UiCard>
            <UiCardContent class="pt-6">
              <form class="space-y-4" @submit.prevent="handleLogin">
                <div class="space-y-2">
                  <UiLabel for="email">Email</UiLabel>
                  <UiInput
                    id="email"
                    v-model="email"
                    type="email"
                    placeholder="you@example.com"
                    autocomplete="email"
                    :disabled="isLoading"
                    required
                  />
                </div>
                <div class="space-y-2">
                  <UiLabel for="password">Password</UiLabel>
                  <UiInput
                    id="password"
                    v-model="password"
                    type="password"
                    placeholder="••••••••"
                    autocomplete="current-password"
                    :disabled="isLoading"
                    required
                  />
                </div>
                <UiButton type="submit" class="w-full" :disabled="isLoading">
                  <span v-if="isLoading">Signing in...</span>
                  <span v-else>Sign In</span>
                </UiButton>
              </form>
            </UiCardContent>
          </UiCard>
        </UiTabsContent>

        <!-- Magic Link -->
        <UiTabsContent value="magic-link">
          <UiCard>
            <UiCardContent class="pt-6">
              <form class="space-y-4" @submit.prevent="handleMagicLink">
                <div class="space-y-2">
                  <UiLabel for="magic-email">Email</UiLabel>
                  <UiInput
                    id="magic-email"
                    v-model="email"
                    type="email"
                    placeholder="you@example.com"
                    autocomplete="email"
                    :disabled="isLoading"
                    required
                  />
                </div>
                <UiButton type="submit" class="w-full" :disabled="isLoading">
                  <span v-if="isLoading">Sending...</span>
                  <span v-else>Send Magic Link</span>
                </UiButton>
              </form>
            </UiCardContent>
          </UiCard>
        </UiTabsContent>
      </UiTabs>

      <!-- Divider -->
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <UiSeparator class="w-full" />
        </div>
        <div class="relative flex justify-center text-xs uppercase">
          <span class="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <!-- Social & Passkey Buttons -->
      <div class="grid grid-cols-2 gap-3">
        <UiButton variant="outline" as-child>
          <a href="/api/auth/google">
            <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </a>
        </UiButton>
        <UiButton variant="outline" @click="handlePasskeyLogin" :disabled="isLoading">
          <svg class="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
          </svg>
          Passkey
        </UiButton>
      </div>

      <!-- Sign Up Link -->
      <p class="text-center text-sm text-muted-foreground">
        Don't have an account?
        <NuxtLink to="/signup" class="font-medium text-primary hover:underline">
          Sign up
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
