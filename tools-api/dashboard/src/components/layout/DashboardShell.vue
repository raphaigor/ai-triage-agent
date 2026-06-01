<template>
  <main class="dashboard-page">
    <div class="dashboard-shell">
      <slot />
    </div>
  </main>
</template>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: #0b1120;
}

.dashboard-shell {
  max-width: 1120px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 32px 24px;
  background: #0f172a;
  color: #e5e7eb;
  font-family:
    Inter,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
}
</style>
