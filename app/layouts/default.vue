<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'en' },
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-background text-foreground antialiased">
    <LayoutPublicHeader />

    <main class="flex-1">
      <slot />
    </main>

    <LayoutPublicFooter />
  </div>
</template>
