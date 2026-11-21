<template>
  <header class="site-header">
    <div class="container site-header__inner">
      <NuxtLink class="site-header__brand" to="/">{{
        site.author.name
      }}</NuxtLink>
      <nav class="site-header__nav" aria-label="Nawigacja główna">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          class="site-header__link"
          :to="item.to"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { storeToRefs } from 'pinia';
import site from '~/data/site.json';

const { books } = storeToRefs(useBooksStore());
await useBooks();

const navItems = computed(() => [
  ...books.value.map((book) => ({
    to: `/ksiazka/${book.slug}`,
    label: book.shortTitle,
  })),
  { to: '/kontakt', label: 'Kontakt' },
]);
</script>

<style lang="scss" scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(14, 18, 25, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--c-border-soft);

  &__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    padding-block: 0.9rem;
  }

  &__brand {
    font-family: var(--font-serif);
    font-size: 1.35rem;
    letter-spacing: 0.02em;
    color: var(--c-text);
    text-decoration: none;
    order: 1;
  }

  &__nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.6rem;
    order: 2;
    margin-left: auto;
  }

  &__link {
    font-size: 0.82rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--c-text-muted);
    text-decoration: none;
    padding-block: 0.3rem;
    position: relative;
    transition: color 0.2s ease;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 100%;
      bottom: 0;
      height: 1px;
      background: var(--c-accent);
      transition: right 0.25s ease;
    }

    @media (prefers-reduced-motion: reduce) {
      &,
      &::after {
        transition: none;
      }
    }

    &:hover,
    &:focus-visible {
      color: var(--c-text);
    }

    &.router-link-exact-active {
      color: var(--c-accent-bright);

      &::after {
        right: 0;
        background: var(--c-accent);
      }
    }
  }
}
</style>
