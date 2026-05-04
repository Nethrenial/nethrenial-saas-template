<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  middleware: ['guest'],
})

const name = ref('')
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const error = ref<string | null>(null)
const isSuccess = ref(false)

async function handleSignup() {
  error.value = null
  isLoading.value = true

  try {
    await $fetch('/api/auth/signup', {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
        name: name.value || undefined,
      },
    })

    isSuccess.value = true
  } catch (err) {
    const e = err as { statusCode?: number; statusMessage?: string; data?: { message?: string } }
    error.value = e.statusMessage || e.data?.message || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md space-y-8">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold tracking-tight">Create your account</h1>
        <p class="mt-2 text-muted-foreground">
          Get started with a free account
        </p>
      </div>

      <!-- Error Alert -->
      <UiAlert v-if="error" variant="destructive">
        <UiAlertDescription>{{ error }}</UiAlertDescription>
      </UiAlert>

      <!-- Success State -->
      <UiCard v-if="isSuccess">
        <UiCardContent class="pt-6 text-center space-y-4">
          <div class="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <svg class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>
          <UiCardTitle>Check your email</UiCardTitle>
          <UiCardDescription>
            We've sent a verification link to <strong>{{ email }}</strong>.
            Please check your inbox and click the link to activate your account.
          </UiCardDescription>
        </UiCardContent>
      </UiCard>

      <!-- Signup Form -->
      <UiCard v-else>
        <UiCardContent class="pt-6">
          <form class="space-y-4" @submit.prevent="handleSignup">
            <div class="space-y-2">
              <UiLabel for="name">Name <span class="text-muted-foreground">(optional)</span></UiLabel>
              <UiInput
                id="name"
                v-model="name"
                type="text"
                placeholder="John Doe"
                autocomplete="name"
                :disabled="isLoading"
              />
            </div>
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
                placeholder="Min 8 chars, upper, lower, number, special"
                autocomplete="new-password"
                :disabled="isLoading"
                required
              />
              <p class="text-xs text-muted-foreground">
                At least 8 characters with uppercase, lowercase, number, and special character
              </p>
            </div>
            <UiButton type="submit" class="w-full" :disabled="isLoading">
              <span v-if="isLoading">Creating account...</span>
              <span v-else>Create Account</span>
            </UiButton>
          </form>
        </UiCardContent>
      </UiCard>

      <!-- Divider -->
      <div v-if="!isSuccess" class="relative">
        <div class="absolute inset-0 flex items-center">
          <UiSeparator class="w-full" />
        </div>
        <div class="relative flex justify-center text-xs uppercase">
          <span class="bg-background px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <!-- Google OAuth -->
      <UiButton v-if="!isSuccess" variant="outline" class="w-full" as-child>
        <a href="/api/auth/google">
          <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Sign up with Google
        </a>
      </UiButton>

      <!-- Login Link -->
      <p v-if="!isSuccess" class="text-center text-sm text-muted-foreground">
        Already have an account?
        <NuxtLink to="/login" class="font-medium text-primary hover:underline">
          Sign in
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
