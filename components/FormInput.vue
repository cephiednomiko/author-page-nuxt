<template>
  <input v-model="model" class="form-input" />
</template>

<script setup lang="ts">
const model = defineModel<string>({ required: true });
</script>

<style lang="scss" scoped>
@use '~/assets/form-control' as form;

.form-input {
  @include form.control;
}
</style>
