<script setup lang="ts">
import {
  LayoutDashboardIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
} from 'lucide-vue-next'

const config = useRuntimeConfig()
const route = useRoute()
const { user, clear: clearSession } = useUserSession()
const isMobileOpen = ref(false)

const isMobile = useMediaQuery('(max-width: 767px)')

const navItems = [
  { label: 'Overview', to: '/dashboard/overview', icon: LayoutDashboardIcon },
  { label: 'Profile', to: '/dashboard/profile', icon: UserIcon },
]

function isActive(to: string): boolean {
  return route.path === to || route.path.startsWith(to + '/')
}

async function handleLogout() {
  await clearSession()
  await navigateTo('/')
}

function closeMobile() {
  isMobileOpen.value = false
}
</script>

<template>
  <!-- Mobile hamburger + Sheet -->
  <template v-if="isMobile">
    <div class="fixed top-0 left-0 z-40 flex h-14 items-center border-b bg-background px-4 w-full">
      <UiSheet v-model:open="isMobileOpen">
        <UiSheetTrigger as-child>
          <UiButton variant="ghost" size="icon" class="md:hidden">
            <MenuIcon class="size-5" />
          </UiButton>
        </UiSheetTrigger>
        <UiSheetContent side="left" class="w-64 p-0">
          <UiSheetHeader class="border-b px-4 py-3">
            <NuxtLink to="/" class="font-semibold text-lg" @click="closeMobile">
              {{ config.public.appName }}
            </NuxtLink>
          </UiSheetHeader>
          <nav class="flex flex-1 flex-col justify-between h-[calc(100%-3.5rem)]">
            <div class="flex-1 px-2 py-3 space-y-1">
              <NuxtLink
                v-for="item in navItems"
                :key="item.to"
                :to="item.to"
                class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
                :class="isActive(item.to) ? 'bg-accent text-accent-foreground font-medium' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'"
                @click="closeMobile"
              >
                <component :is="item.icon" class="size-4" />
                {{ item.label }}
              </NuxtLink>
            </div>
            <div class="border-t px-2 py-3 space-y-1">
              <button
                class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
              >
                <SettingsIcon class="size-4" />
                Settings
              </button>
              <button
                class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                @click="handleLogout"
              >
                <LogOutIcon class="size-4" />
                Sign Out
              </button>
            </div>
          </nav>
        </UiSheetContent>
      </UiSheet>
      <div class="flex-1 text-center font-semibold text-lg">
        <NuxtLink to="/dashboard/overview">{{ config.public.appName }}</NuxtLink>
      </div>
      <!-- Spacer to balance the hamburger on the left -->
      <div class="w-10" />
    </div>
    <!-- Spacer so content doesn't go under fixed header -->
    <div class="h-14" />
  </template>

  <!-- Desktop sidebar -->
  <aside
    v-else
    class="fixed top-0 left-0 z-30 flex h-screen w-60 flex-col border-r bg-background"
  >
    <div class="flex h-14 items-center border-b px-4">
      <NuxtLink to="/dashboard/overview" class="font-semibold text-lg">
        {{ config.public.appName }}
      </NuxtLink>
    </div>

    <nav class="flex flex-1 flex-col justify-between">
      <div class="flex-1 px-3 py-4 space-y-1">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
          :class="isActive(item.to) ? 'bg-accent text-accent-foreground font-medium' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'"
        >
          <component :is="item.icon" class="size-4" />
          {{ item.label }}
        </NuxtLink>
      </div>

      <div class="border-t px-3 py-3 space-y-1">
        <button
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
        >
          <SettingsIcon class="size-4" />
          Settings
        </button>
        <button
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          @click="handleLogout"
        >
          <LogOutIcon class="size-4" />
          Sign Out
        </button>
      </div>
    </nav>
  </aside>
</template>
