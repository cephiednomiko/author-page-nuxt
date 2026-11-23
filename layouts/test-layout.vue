<template>
  <div class="test-layout">
    <slot />
  </div>
</template>

<style lang="scss">
.test-layout {
  background: white;
  padding: 3em;
  color: black;
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: black;
  }
}
</style>
