<template>
  <section class="page container">
    <div class="add-book">
      <p class="eyebrow">Nowa książka</p>
      <h1 class="page-title">Dodaj książkę</h1>
      <p class="lead">
        Uzupełnij dane książki, które zostaną zapisane w bazie.
      </p>
      <form class="add-book__form" @submit.prevent="onSubmit">
        <label class="add-book__label" for="title">Tytuł</label>
        <FormInput id="title" v-model.trim="form.title" name="title" required />

        <label class="add-book__label" for="slug">Slug (adres URL)</label>
        <FormInput id="slug" v-model.trim="form.slug" name="slug" required />

        <label class="add-book__label" for="short-title">Krótki tytuł</label>
        <FormInput
          id="short-title"
          v-model.trim="form.shortTitle"
          name="shortTitle"
          required
        />

        <label class="add-book__label" for="subtitle">Podtytuł</label>
        <FormInput id="subtitle" v-model.trim="form.subtitle" name="subtitle" />

        <label class="add-book__label" for="excerpt">Opis</label>
        <FormTextarea
          id="excerpt"
          v-model.trim="form.excerpt"
          name="excerpt"
          rows="6"
          required
        />

        <label class="add-book__label" for="release-date">Data premiery</label>
        <FormInput
          id="release-date"
          v-model.trim="details['Data premiery']"
          name="releaseDate"
        />

        <label class="add-book__label" for="publisher">Wydawnictwo</label>
        <FormInput
          id="publisher"
          v-model.trim="details['Wydawnictwo']"
          name="publisher"
        />

        <label class="add-book__label" for="pages">Liczba stron</label>
        <FormInput
          id="pages"
          v-model.trim="details['Liczba stron']"
          name="pages"
        />

        <label class="add-book__label" for="cover-type">Format okładki</label>
        <FormInput
          id="cover-type"
          v-model.trim="details['Format okładki']"
          name="coverType"
        />

        <label class="add-book__label" for="isbn">ISBN</label>
        <FormInput id="isbn" v-model.trim="details['ISBN']" name="isbn" />

        <label class="add-book__label" for="availability">Dostępność</label>
        <FormInput
          id="availability"
          v-model.trim="details['Dostępność']"
          name="availability"
        />

        <p v-if="errors.length" class="add-book__errors" role="alert">
          <span
            v-for="error in errors"
            :key="error"
            class="add-book__error-item"
          >
            {{ error }}
          </span>
        </p>
        <button class="button" type="submit" :disabled="sending">
          {{ sending ? 'Zapisywanie…' : 'Dodaj książkę' }}
        </button>
        <p v-if="failed" class="add-book__failed" role="alert">
          Nie udało się zapisać książki — sprawdź, czy działa serwer API, i
          spróbuj ponownie.
        </p>
      </form>
    </div>
  </section>
</template>

<script setup>
import { storeToRefs } from 'pinia';
import { createBook } from '~/services/books';

defineOptions({ name: 'AddBookView' });

useSeoMeta({
  title: 'Dodaj książkę',
  description: 'Formularz dodawania nowej książki do bazy.',
});

const DETAIL_LABELS = [
  'Data premiery',
  'Wydawnictwo',
  'Liczba stron',
  'Format okładki',
  'ISBN',
  'Dostępność',
];

const PLACEHOLDER_COVER = 'images/cover-book-3.svg';

const { apiUrl } = useRuntimeConfig().public;
const store = useBooksStore();
const { books } = storeToRefs(store);

const form = reactive({
  title: '',
  slug: '',
  shortTitle: '',
  subtitle: '',
  excerpt: '',
});
const details = reactive(
  Object.fromEntries(DETAIL_LABELS.map((label) => [label, ''])),
);
const errors = ref([]);
const sending = ref(false);
const failed = ref(false);

function normalizeSlug(value) {
  return value.trim().toLowerCase().replace(/\s+/g, '-');
}

function validate() {
  const errors = [];
  const slug = normalizeSlug(form.slug);
  if (!form.title) errors.push('Tytuł jest wymagany.');
  if (!slug) errors.push('Slug (adres URL) jest wymagany.');
  if (!form.shortTitle) errors.push('Krótki tytuł jest wymagany.');
  if (!form.excerpt) errors.push('Opis nie może być pusty.');
  if (slug && books.value.some((book) => normalizeSlug(book.slug) === slug)) {
    errors.push('Książka o tym adresie URL już istnieje.');
  }
  return errors;
}

async function onSubmit() {
  errors.value = validate();
  if (errors.value.length) return;
  failed.value = false;
  sending.value = true;
  try {
    const payload = {
      slug: normalizeSlug(form.slug),
      title: form.title,
      shortTitle: form.shortTitle,
      subtitle: form.subtitle || undefined,
      cover: PLACEHOLDER_COVER,
      excerpt: form.excerpt,
      details: DETAIL_LABELS.map((label) => ({
        label,
        value: details[label] || 'TBD',
      })),
    };
    const book = await createBook(apiUrl, payload);
    store.addBook({ ...payload, ...book });
    await navigateTo('/');
  } catch {
    failed.value = true;
  } finally {
    sending.value = false;
  }
}
</script>

<style lang="scss" scoped>
.add-book {
  max-width: 640px;

  &__form {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-top: 1.6rem;
  }

  &__label {
    font-size: 0.78rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--c-text-faint);
    margin-top: 0.6rem;
  }

  &__errors {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0.4rem 0 0;
  }

  &__error-item {
    color: var(--c-danger, #d08770);
    font-size: 0.9rem;
    margin: 0;
  }

  &__failed {
    color: var(--c-danger, #d08770);
    font-size: 0.88rem;
    margin: 0.4rem 0 0;
  }
}

.button {
  margin-top: 0.8rem;
  align-self: flex-start;
}
</style>
