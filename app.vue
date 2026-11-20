<template>
  <div class="app-shell">
    <SiteHeader />
    <main class="app-shell__main">
      <NuxtPage />
    </main>
    <SiteFooter />
  </div>
</template>

<style lang="scss" scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  &__main {
    flex: 1;
  }
}
</style>
