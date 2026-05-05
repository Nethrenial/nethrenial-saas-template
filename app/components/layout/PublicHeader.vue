<script setup lang="ts">
const config = useRuntimeConfig()
const { loggedIn } = useUserSession()
</script>

<template>
  <header
    class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60"
  >
    <div class="max-w-6xl mx-auto flex h-14 items-center justify-between px-4">
      <NuxtLink to="/" class="font-semibold text-lg">
        {{ config.public.appName }}
      </NuxtLink>

      <nav class="flex items-center gap-2">
        <template v-if="loggedIn">
          <LayoutUserDropdown />
        </template>
        <template v-else>
          <NuxtLink to="/login">
            <UiButton variant="ghost" size="sm">Log in</UiButton>
          </NuxtLink>
          <NuxtLink to="/signup">
            <UiButton size="sm">Sign up</UiButton>
          </NuxtLink>
        </template>
      </nav>
    </div>
  </header>
</template>
