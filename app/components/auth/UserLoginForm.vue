<script setup lang="ts">
import { ref } from 'vue'
import { Mail, Lock, Key, Loader2, ArrowRight, ShieldCheck, LogIn, Eye, EyeOff } from 'lucide-vue-next'

const { fetch: refreshSession } = useUserSession()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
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
    successMessage.value = 'If an account exists, a magic link has been sent.'
  } catch {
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
  <div class="w-full space-y-6">
    <!-- Header -->
    <div class="text-center space-y-2">
      <div class="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
        <LogIn class="size-6 text-primary" />
      </div>
      <h1 class="text-2xl font-bold tracking-tight">Welcome back</h1>
      <p class="text-sm text-muted-foreground">
        Sign in to your account to continue
      </p>
    </div>

    <!-- Error Alert -->
    <div
      v-if="error"
      class="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive animate-[fade-in_200ms_ease-out]"
    >
      <ShieldCheck class="size-4 shrink-0" />
      <span>{{ error }}</span>
    </div>

    <!-- Success Alert -->
    <div
      v-if="successMessage"
      class="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary animate-[fade-in_200ms_ease-out]"
    >
      <ShieldCheck class="size-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>

    <!-- Glass Card -->
    <div class="rounded-xl border border-border/60 bg-card/80 backdrop-blur-xl shadow-xs overflow-hidden">
      <!-- Auth Mode Tabs -->
      <div class="flex border-b border-border/60">
        <button
          v-for="tab in [
            { id: 'password' as const, label: 'Password', icon: Lock },
            { id: 'magic-link' as const, label: 'Magic Link', icon: Mail },
          ]"
          :key="tab.id"
          type="button"
          :class="[
            'flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200 relative',
            authMode === tab.id
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground/80',
          ]"
          @click="authMode = tab.id"
        >
          <component :is="tab.icon" class="size-4" />
          {{ tab.label }}
          <span
            v-if="authMode === tab.id"
            class="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full"
          />
        </button>
      </div>

      <div class="p-6">
        <!-- Password Login -->
        <form v-if="authMode === 'password'" class="space-y-4" @submit.prevent="handleLogin">
          <div class="space-y-1.5">
            <label for="login-email" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Email
            </label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="login-email"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                autocomplete="email"
                :disabled="isLoading"
                required
                class="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
              >
            </div>
          </div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label for="login-password" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Password
              </label>
              <NuxtLink to="/login" class="text-xs text-muted-foreground hover:text-primary transition-colors">
                Forgot password?
              </NuxtLink>
            </div>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                autocomplete="current-password"
                :disabled="isLoading"
                required
                class="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-10 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
              >
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors cursor-pointer"
                :disabled="isLoading"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
              >
                <EyeOff v-if="showPassword" class="size-4" />
                <Eye v-else class="size-4" />
              </button>
            </div>
          </div>
          <button
            type="submit"
            :disabled="isLoading"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transition-all duration-200 active:scale-[0.98]"
          >
            <Loader2 v-if="isLoading" class="size-4 animate-spin" />
            <span>{{ isLoading ? 'Signing in...' : 'Sign In' }}</span>
            <ArrowRight v-if="!isLoading" class="size-4" />
          </button>
        </form>

        <!-- Magic Link -->
        <form v-if="authMode === 'magic-link'" class="space-y-4" @submit.prevent="handleMagicLink">
          <div class="space-y-1.5">
            <label for="magic-email" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Email
            </label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="magic-email"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                autocomplete="email"
                :disabled="isLoading"
                required
                class="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
              >
            </div>
          </div>
          <button
            type="submit"
            :disabled="isLoading"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transition-all duration-200 active:scale-[0.98]"
          >
            <Loader2 v-if="isLoading" class="size-4 animate-spin" />
            <Mail v-if="!isLoading" class="size-4" />
            <span>{{ isLoading ? 'Sending link...' : 'Send Magic Link' }}</span>
          </button>
          <p class="text-xs text-center text-muted-foreground/70">
            We'll email you a secure login link
          </p>
        </form>
      </div>
    </div>

    <!-- Divider -->
    <div class="relative">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-border/60" />
      </div>
      <div class="relative flex justify-center">
        <span class="bg-background px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Or continue with
        </span>
      </div>
    </div>

    <!-- Social & Passkey -->
    <div class="grid grid-cols-2 gap-3">
      <a
        href="/api/auth/google"
        class="inline-flex items-center justify-center gap-2 rounded-lg border border-border/60 bg-card/50 backdrop-blur-xs px-4 py-2.5 text-sm font-medium hover:bg-accent/50 hover:border-border transition-all duration-200 active:scale-[0.98]"
      >
        <svg class="size-4 shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Google
      </a>
      <button
        type="button"
        :disabled="isLoading"
        class="inline-flex items-center justify-center gap-2 rounded-lg border border-border/60 bg-card/50 backdrop-blur-xs px-4 py-2.5 text-sm font-medium hover:bg-accent/50 hover:border-border transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        @click="handlePasskeyLogin"
      >
        <Key class="size-4 shrink-0" />
        Passkey
      </button>
    </div>

    <!-- Sign Up Link -->
    <p class="text-center text-sm text-muted-foreground">
      Don't have an account?
      <NuxtLink to="/signup" class="font-semibold text-primary hover:underline underline-offset-4 transition-all">
        Create one
      </NuxtLink>
    </p>
  </div>
</template>
