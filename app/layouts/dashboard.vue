<template>
  <div class="min-h-screen bg-background">
    <LayoutAppSidebar />

    <!-- Main content area — offset for desktop sidebar -->
    <main class="md:pl-60">
      <div class="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <slot />
      </div>
    </main>
  </div>
</template>
