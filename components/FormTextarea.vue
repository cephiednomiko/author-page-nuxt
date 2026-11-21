<template>
  <textarea v-model="model" class="form-textarea"></textarea>
</template>

<script setup lang="ts">
const model = defineModel<string>({ required: true });
</script>

<style lang="scss" scoped>
@use '~/assets/form-control' as form;

.form-textarea {
  @include form.control;
  resize: vertical;
  min-height: 140px;
}
</style>
