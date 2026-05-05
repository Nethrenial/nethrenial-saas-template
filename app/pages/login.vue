<script setup lang="ts">

definePageMeta({
  middleware: ['guest'],
  layout: 'auth2'
})

</script>

<template>
  <AuthUserLoginForm />
</template>
