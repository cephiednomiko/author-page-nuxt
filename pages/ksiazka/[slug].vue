<template>
  <section class="page container">
    <p v-if="error" class="lead">Nie udało się pobrać danych książki.</p>
    <div v-else-if="book" class="book">
      <figure class="book__cover">
        <img :src="assetUrl(book.cover)" :alt="'Okładka: ' + book.title" />
      </figure>
      <div class="book__info">
        <p class="eyebrow">Książka</p>
        <h1 class="page-title">{{ book.title }}</h1>
        <p v-if="book.subtitle" class="lead book__subtitle">
          {{ book.subtitle }}
        </p>
        <p class="book__excerpt">{{ book.excerpt }}</p>
        <table class="book__details">
          <caption class="book__details-caption">
            Szczegóły wydania
          </caption>
          <tbody>
            <tr v-for="detail in book.details" :key="detail.label">
              <th scope="row">{{ detail.label }}</th>
              <td>{{ detail.value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <BookComments
      v-if="!error && book"
      :key="book.slug"
      :book-slug="book.slug"
    />
  </section>
</template>

<script setup>
import { storeToRefs } from 'pinia';

const route = useRoute();
const { books } = storeToRefs(useBooksStore());
const { error } = await useBooks();
const book = computed(() =>
  books.value?.find((entry) => entry.slug === route.params.slug),
);

if (error.value) {
  const event = useRequestEvent();
  if (event) setResponseStatus(event, 503);
} else if (!book.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Book not found',
    fatal: import.meta.client,
  });
}

useSeoMeta({
  title: () => book.value?.title ?? 'Książka',
  description: () => {
    if (!book.value?.excerpt) return undefined;
    const excerpt = book.value.excerpt.trim().replace(/\s+/g, ' ');
    return excerpt.split(/(?<=[.!?])\s+/, 1)[0];
  },
});
</script>

<style lang="scss" scoped>
.book {
  display: grid;
  grid-template-columns: minmax(220px, 320px) 1fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;

  &__cover {
    margin: 0;
    border: 1px solid var(--c-border);
    background: var(--c-surface);
    box-shadow: var(--shadow-lg);
    padding: 0.6rem;

    img {
      width: 100%;
      aspect-ratio: 2 / 3;
      object-fit: cover;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  &__subtitle {
    margin-bottom: 0;
  }

  &__excerpt {
    max-width: 62ch;
    color: var(--c-text-muted);
  }

  &__details {
    width: 100%;
    max-width: 560px;
    border-collapse: collapse;
    border: 1px solid var(--c-border-soft);
    background: var(--c-surface);
    font-size: 0.95rem;

    caption {
      text-align: left;
      caption-side: top;
      padding: 0.8rem 1rem;
      font-size: 0.75rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--c-accent);
      border-bottom: 1px solid var(--c-border-soft);
    }

    th,
    td {
      padding: 0.65rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--c-border-soft);
    }

    tr:last-child {
      th,
      td {
        border-bottom: none;
      }
    }

    th {
      font-weight: 400;
      color: var(--c-text-faint);
      white-space: nowrap;
    }

    td {
      color: var(--c-text);
    }
  }

  @media (max-width: 720px) {
    & {
      grid-template-columns: 1fr;
    }

    &__cover {
      max-width: 280px;
    }
  }
}
</style>
