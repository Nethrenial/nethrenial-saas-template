<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({
  middleware: ['auth'],
})

const { user, clear: clearSession } = useUserSession()
const isLoading = ref(false)
const error = ref<string | null>(null)
const successMessage = ref<string | null>(null)

// Add password state
const newPassword = ref('')
const showAddPassword = ref(false)
const addingPassword = ref(false)

// Passkey state
const addingPasskey = ref(false)
const passkeyError = ref<string | null>(null)

// Fetch user's passkeys
const passkeys = ref<Array<{ id: string; createdAt: Date }>>([])

async function fetchPasskeys() {
  try {
    const data = await $fetch('/api/auth/webauthn/credentials') as Array<{ id: string; createdAt: Date }>
    passkeys.value = data
  } catch {
    // User may not have any passkeys yet
  }
}

onMounted(() => {
  fetchPasskeys()
})

async function handleLogout() {
  await clearSession()
  await navigateTo('/login')
}

async function handleAddPassword() {
  error.value = null
  successMessage.value = null
  addingPassword.value = true

  try {
    await $fetch('/api/auth/add-password', {
      method: 'POST',
      body: { password: newPassword.value },
    })
    successMessage.value = 'Password added successfully!'
    showAddPassword.value = false
    newPassword.value = ''
  } catch (err) {
    const e = err as { statusMessage?: string; data?: { message?: string } }
    error.value = e.statusMessage || e.data?.message || 'Failed to add password'
  } finally {
    addingPassword.value = false
  }
}

async function handleAddPasskey() {
  passkeyError.value = null
  addingPasskey.value = true

  try {
    const { register } = useWebAuthn({
      registerEndpoint: '/api/auth/webauthn/register',
    })
    await register({ userName: user.value?.email || '' })
    await fetchPasskeys()
    successMessage.value = 'Passkey added successfully!'
  } catch (err) {
    const e = err as { message?: string }
    passkeyError.value = e.message || 'Failed to register passkey'
  } finally {
    addingPasskey.value = false
  }
}
</script>

<template>
  <div class="min-h-screen px-4 py-12">
    <div class="max-w-2xl mx-auto space-y-8">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p class="mt-1 text-muted-foreground">
            Welcome back, {{ user?.name || user?.email }}
          </p>
        </div>
        <UiButton variant="outline" @click="handleLogout">
          Sign Out
        </UiButton>
      </div>

      <!-- Alerts -->
      <UiAlert v-if="error" variant="destructive">
        <UiAlertDescription>{{ error }}</UiAlertDescription>
      </UiAlert>
      <UiAlert v-if="successMessage">
        <UiAlertDescription>{{ successMessage }}</UiAlertDescription>
      </UiAlert>

      <!-- Account Info -->
      <UiCard>
        <UiCardHeader>
          <UiCardTitle>Account</UiCardTitle>
          <UiCardDescription>Your account details</UiCardDescription>
        </UiCardHeader>
        <UiCardContent class="space-y-2">
          <div class="flex justify-between">
            <span class="text-muted-foreground">Email</span>
            <span class="font-medium">{{ user?.email }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Name</span>
            <span class="font-medium">{{ user?.name || 'Not set' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Verified</span>
            <span :class="user?.emailVerified ? 'text-green-600' : 'text-yellow-600'" class="font-medium">
              {{ user?.emailVerified ? 'Yes' : 'No' }}
            </span>
          </div>
        </UiCardContent>
      </UiCard>

      <!-- Add Password (only if no password set) -->
      <UiCard>
        <UiCardHeader>
          <UiCardTitle>Password</UiCardTitle>
          <UiCardDescription>
            Add a password to sign in with email and password
          </UiCardDescription>
        </UiCardHeader>
        <UiCardContent>
          <div v-if="!showAddPassword">
            <UiButton variant="outline" @click="showAddPassword = true">
              Add Password
            </UiButton>
          </div>
          <form v-else class="space-y-4" @submit.prevent="handleAddPassword">
            <div class="space-y-2">
              <UiLabel for="new-password">New Password</UiLabel>
              <UiInput
                id="new-password"
                v-model="newPassword"
                type="password"
                placeholder="Min 8 chars, upper, lower, number, special"
                autocomplete="new-password"
                :disabled="addingPassword"
                required
              />
            </div>
            <div class="flex gap-2">
              <UiButton type="submit" :disabled="addingPassword">
                <span v-if="addingPassword">Adding...</span>
                <span v-else>Save Password</span>
              </UiButton>
              <UiButton variant="ghost" @click="showAddPassword = false" :disabled="addingPassword">
                Cancel
              </UiButton>
            </div>
          </form>
        </UiCardContent>
      </UiCard>

      <!-- Passkeys -->
      <UiCard>
        <UiCardHeader class="flex-row items-center justify-between">
          <div>
            <UiCardTitle>Passkeys</UiCardTitle>
            <UiCardDescription>Secure sign-in with biometrics or device PIN</UiCardDescription>
          </div>
          <UiButton variant="outline" @click="handleAddPasskey" :disabled="addingPasskey">
            <span v-if="addingPasskey">Registering...</span>
            <span v-else>Add Passkey</span>
          </UiButton>
        </UiCardHeader>
        <UiCardContent>
          <UiAlert v-if="passkeyError" variant="destructive" class="mb-4">
            <UiAlertDescription>{{ passkeyError }}</UiAlertDescription>
          </UiAlert>
          <div v-if="passkeys.length === 0" class="text-sm text-muted-foreground text-center py-4">
            No passkeys registered yet. Add one for faster, more secure sign-in.
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="passkey in passkeys"
              :key="passkey.id"
              class="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
            >
              <div class="flex items-center gap-3">
                <svg class="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                </svg>
                <span class="text-sm font-medium">Passkey</span>
              </div>
              <span class="text-xs text-muted-foreground">
                Added {{ new Date(passkey.createdAt).toLocaleDateString() }}
              </span>
            </div>
          </div>
        </UiCardContent>
      </UiCard>
    </div>
  </div>
</template>
