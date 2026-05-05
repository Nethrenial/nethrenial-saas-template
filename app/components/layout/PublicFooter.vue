<script setup lang="ts">
const config = useRuntimeConfig()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t py-6">
    <div class="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
      &copy; {{ year }} {{ config.public.appName }}. All rights reserved.
    </div>
  </footer>
</template>
