<template>
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <p class="site-footer__brand">{{ site.author.name }}</p>
      <SocialLinks :socials="site.author.socials" show-labels />
      <p class="site-footer__copyright">
        {{ copyright }}
      </p>
    </div>
  </footer>
</template>

<script>
import site from '~/data/site.json'

export default {
  name: 'SiteFooter',
  data() {
    return {
      site,
    }
  },
  computed: {
    copyright() {
      return '© ' + new Date().getFullYear() + ' ' + site.author.name + '. Wszystkie prawa zastrzeżone.'
    },
  },
}
</script>

<style lang="scss" scoped>
.site-footer {
  margin-top: auto;
  border-top: 1px solid var(--c-border-soft);
  background: #0a0e14;
  padding-block: 2.2rem;

  &__inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    text-align: center;
  }

  &__brand {
    font-family: var(--font-serif);
    font-size: 1.1rem;
    color: var(--c-text);
    margin: 0;
  }

  &__copyright {
    font-size: 0.8rem;
    color: var(--c-text-faint);
    margin: 0;
  }
}
</style>
