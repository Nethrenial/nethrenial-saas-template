<script setup lang="ts">
import { computed, ref } from 'vue'
import { Mail, Lock, User, Loader2, ArrowRight, ShieldCheck, MailCheck, Eye, EyeOff } from 'lucide-vue-next'

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const error = ref<string | null>(null)
const isSuccess = ref(false)

const passwordsMatch = computed(() => {
  if (!confirmPassword.value) return true
  return password.value === confirmPassword.value
})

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
  <div class="w-full space-y-6">
    <!-- Header -->
    <div class="text-center space-y-2">
      <div class="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
        <MailCheck class="size-6 text-primary" />
      </div>
      <h1 class="text-2xl font-bold tracking-tight">Create your account</h1>
      <p class="text-sm text-muted-foreground">
        Get started with a free account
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

    <!-- Success State -->
    <div
      v-if="isSuccess"
      class="rounded-xl border border-border/60 bg-card/80 backdrop-blur-xl shadow-xs overflow-hidden animate-[fade-in_300ms_ease-out]"
    >
      <div class="p-8 text-center space-y-4">
        <div class="mx-auto size-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <MailCheck class="size-8 text-primary" />
        </div>
        <div class="space-y-1">
          <h3 class="text-lg font-semibold">Check your email</h3>
          <p class="text-sm text-muted-foreground leading-relaxed">
            We've sent a verification link to
            <strong class="text-foreground">{{ email }}</strong>
          </p>
        </div>
        <p class="text-xs text-muted-foreground/70">
          Didn't receive it? Check your spam folder or try again.
        </p>
      </div>
    </div>

    <!-- Signup Form Card -->
    <div
      v-else
      class="rounded-xl border border-border/60 bg-card/80 backdrop-blur-xl shadow-xs overflow-hidden"
    >
      <div class="p-6">
        <form class="space-y-4" @submit.prevent="handleSignup">
          <div class="space-y-1.5">
            <label for="signup-name" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Name <span class="text-muted-foreground/60 font-normal">(optional)</span>
            </label>
            <div class="relative">
              <User class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="signup-name"
                v-model="name"
                type="text"
                placeholder="John Doe"
                autocomplete="name"
                :disabled="isLoading"
                class="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
              >
            </div>
          </div>
          <div class="space-y-1.5">
            <label for="signup-email" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Email
            </label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="signup-email"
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
            <label for="signup-password" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Password
            </label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="signup-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Min 8 chars, upper, lower, number, special"
                autocomplete="new-password"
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
            <p class="text-[0.8rem] text-muted-foreground/70">
              At least 8 characters with uppercase, lowercase, number, and special character
            </p>
          </div>
          <div class="space-y-1.5">
            <label for="signup-confirm-password" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Confirm Password
            </label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <input
                id="signup-confirm-password"
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="Re-enter your password"
                autocomplete="new-password"
                :disabled="isLoading"
                required
                :class="[
                  'flex h-10 w-full rounded-lg border bg-background pl-10 pr-10 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
                  confirmPassword && !passwordsMatch
                    ? 'border-destructive focus-visible:ring-destructive'
                    : 'border-input',
                ]"
              >
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors cursor-pointer"
                :disabled="isLoading"
                @click="showConfirmPassword = !showConfirmPassword"
                :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
              >
                <EyeOff v-if="showConfirmPassword" class="size-4" />
                <Eye v-else class="size-4" />
              </button>
            </div>
            <p v-if="confirmPassword && !passwordsMatch" class="text-[0.8rem] text-destructive animate-[fade-in_150ms_ease-out]">
              Passwords do not match
            </p>
          </div>
          <button
            type="submit"
            :disabled="isLoading"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transition-all duration-200 active:scale-[0.98]"
          >
            <Loader2 v-if="isLoading" class="size-4 animate-spin" />
            <span>{{ isLoading ? 'Creating account...' : 'Create Account' }}</span>
            <ArrowRight v-if="!isLoading" class="size-4" />
          </button>
        </form>
      </div>
    </div>

    <!-- Divider -->
    <div v-if="!isSuccess" class="relative">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-border/60" />
      </div>
      <div class="relative flex justify-center">
        <span class="bg-background px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Or
        </span>
      </div>
    </div>

    <!-- Google OAuth -->
    <a
      v-if="!isSuccess"
      href="/api/auth/google"
      class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border/60 bg-card/50 backdrop-blur-xs px-4 py-2.5 text-sm font-medium hover:bg-accent/50 hover:border-border transition-all duration-200 active:scale-[0.98]"
    >
      <svg class="size-4 shrink-0" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Sign up with Google
    </a>

    <!-- Login Link -->
    <p v-if="!isSuccess" class="text-center text-sm text-muted-foreground">
      Already have an account?
      <NuxtLink to="/login" class="font-semibold text-primary hover:underline underline-offset-4 transition-all">
        Sign in
      </NuxtLink>
    </p>
  </div>
</template>
