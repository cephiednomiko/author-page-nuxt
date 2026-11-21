<template>
  <ul class="social-links" :class="{ 'social-links--stacked': stacked }">
    <li v-for="social in socials" :key="social.name">
      <a
        class="social-links__link"
        :href="social.url"
        target="_blank"
        rel="noopener"
        :aria-label="social.name"
      >
        <SocialIcon :icon="social.icon || social.name.toLowerCase()" />
        <span v-if="showLabels" class="social-links__label">{{
          social.name
        }}</span>
      </a>
    </li>
  </ul>
</template>

<script setup>
import SocialIcon from '~/components/SocialIcon.vue';

defineProps({
  socials: {
    type: Array,
    required: true,
  },
  stacked: {
    type: Boolean,
    default: false,
  },
  showLabels: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
.social-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  list-style: none;
  margin: 0;
  padding: 0;

  &--stacked {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--c-text-muted);
    text-decoration: none;
    border: 1px solid var(--c-border);
    border-radius: 4px;
    padding: 0.45rem 0.8rem;
    transition:
      color 0.2s ease,
      border-color 0.2s ease,
      background-color 0.2s ease;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }

    &:hover,
    &:focus-visible {
      color: var(--c-text);
      border-color: var(--c-accent);
      background-color: var(--c-accent-soft);
    }
  }

  &__label {
    font-size: 0.85rem;
  }
}
</style>
