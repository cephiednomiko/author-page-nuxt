<template>
  <section class="page container">
    <div class="profile">
      <figure class="profile__photo">
        <img
          :src="assetUrl(site.author.photo)"
          :alt="'Zdjęcie: ' + site.author.name"
        />
      </figure>
      <div class="profile__info">
        <p class="eyebrow">Profil autora</p>
        <h1 class="page-title">{{ site.author.name }}</h1>
        <p class="lead profile__bio">{{ site.author.shortBio }}</p>
        <SocialLinks :socials="site.author.socials" show-labels />
        <div class="profile__books">
          <h2>Moje książki</h2>
          <p v-if="pending">Ładowanie…</p>
          <p v-else-if="error">Nie udało się pobrać listy książek.</p>
          <ul v-else class="profile__book-list">
            <li v-for="book in books" :key="book.slug">
              <NuxtLink class="text-link" :to="'/ksiazka/' + book.slug">
                {{ book.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { storeToRefs } from 'pinia';
import { getAvailableTrips } from '~/composables/test2';
import site from '~/data/site.json';
import type { Trip } from '~/types/book';

useSeoMeta({
  title: site.author.name,
  description: `${site.author.name} — poznaj autorkę opowieści z elementami fantastyki i odkryj jej książki.`,
});

export default {
  async setup() {
    const { books } = storeToRefs(useBooksStore());
    const { pending, error } = await useBooks();

    return {
      site,
      books,
      pending,
      error,
    };
  },
};
</script>

<style lang="scss" scoped>
.profile {
  display: grid;
  grid-template-columns: minmax(240px, 340px) 1fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;

  &__photo {
    margin: 0;
    border: 1px solid var(--c-border);
    background: var(--c-surface);
    box-shadow: var(--shadow-lg);
    padding: 0.6rem;

    img {
      width: 100%;
      aspect-ratio: 4 / 5;
      object-fit: cover;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.1rem;
  }

  &__bio {
    max-width: 58ch;
  }

  &__books {
    width: 100%;
    border-top: 1px solid var(--c-border-soft);
    padding-top: 1.5rem;
    margin-top: 0.5rem;

    h2 {
      font-size: 1.15rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
  }

  &__book-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  @media (max-width: 720px) {
    & {
      grid-template-columns: 1fr;
    }

    &__photo {
      max-width: 300px;
    }
  }
}
</style>
