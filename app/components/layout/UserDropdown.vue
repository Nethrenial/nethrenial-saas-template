<script setup lang="ts">
import {
  LayoutDashboardIcon,
  UserIcon,
  LogOutIcon,
} from 'lucide-vue-next'

const { user, clear: clearSession } = useUserSession()

function getInitials(name: string | null | undefined): string {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

async function handleLogout() {
  await clearSession()
  await navigateTo('/')
}
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <UiButton variant="ghost" size="icon" class="rounded-full">
        <UiAvatar size="sm">
          <UiAvatarImage v-if="user?.avatarUrl" :src="user.avatarUrl" :alt="user?.name || 'User'" />
          <UiAvatarFallback>{{ getInitials(user?.name) }}</UiAvatarFallback>
        </UiAvatar>
      </UiButton>
    </UiDropdownMenuTrigger>
    <UiDropdownMenuContent align="end" :side-offset="8">
      <UiDropdownMenuLabel class="font-normal">
        <div class="flex flex-col space-y-1">
          <p class="text-sm font-medium leading-none">{{ user?.name || 'User' }}</p>
          <p class="text-xs leading-none text-muted-foreground">{{ user?.email }}</p>
        </div>
      </UiDropdownMenuLabel>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuItem as-child>
        <NuxtLink to="/dashboard/overview" class="cursor-pointer">
          <LayoutDashboardIcon class="mr-2 size-4" />
          Dashboard
        </NuxtLink>
      </UiDropdownMenuItem>
      <UiDropdownMenuItem as-child>
        <NuxtLink to="/dashboard/profile" class="cursor-pointer">
          <UserIcon class="mr-2 size-4" />
          Profile
        </NuxtLink>
      </UiDropdownMenuItem>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuItem variant="destructive" @click="handleLogout">
        <LogOutIcon class="mr-2 size-4" />
        Log out
      </UiDropdownMenuItem>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
