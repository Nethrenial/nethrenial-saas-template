<script setup lang="ts">
const config = useRuntimeConfig()

definePageMeta({
  middleware: ['guest'],
})

setPageLayout(config.public.authLayout as 'auth1' | 'auth2')
</script>

<template>
  <AuthUserSignupForm />
</template>
