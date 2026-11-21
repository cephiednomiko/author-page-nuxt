<template>
  <section class="comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading">Komentarze</h2>
    <p v-if="pending">Ładowanie komentarzy…</p>
    <div v-else-if="error" class="comments__error" role="alert">
      <p>Nie udało się pobrać komentarzy.</p>
      <button
        type="button"
        class="button"
        :disabled="sending"
        @click="refresh()"
      >
        Spróbuj ponownie
      </button>
    </div>
    <p v-else-if="!comments.length">
      Brak komentarzy. Dodaj pierwszy komentarz.
    </p>
    <ul v-if="!pending && !error && comments.length" class="comments__list">
      <li v-for="comment in comments" :key="comment.id" class="comments__item">
        <h3>{{ comment.author }}</h3>
        <p
          class="comments__rating"
          :aria-label="`Ocena: ${comment.rating} na 5`"
        >
          <span aria-hidden="true"
            >{{ '★'.repeat(comment.rating)
            }}{{ '☆'.repeat(5 - comment.rating) }}</span
          >
        </p>
        <p class="comments__content">{{ comment.content }}</p>
      </li>
    </ul>

    <h3>Dodaj komentarz</h3>
    <form class="comments__form" @submit.prevent="submitComment">
      <label for="comment-author">Imię</label>
      <FormInput
        id="comment-author"
        v-model="author"
        name="author"
        autocomplete="name"
        :disabled="sending"
        required
      />
      <label for="comment-content">Komentarz</label>
      <FormTextarea
        id="comment-content"
        v-model="content"
        name="content"
        rows="6"
        :disabled="sending"
        required
      />
      <fieldset class="comments__stars" :disabled="sending">
        <legend>Ocena</legend>
        <label v-for="star in 5" :key="star" class="comments__star">
          <input
            v-model.number="rating"
            class="comments__sr-only"
            type="radio"
            name="rating"
            :value="star"
            required
          />
          <span aria-hidden="true">{{ star <= rating ? '★' : '☆' }}</span>
          <span class="comments__sr-only"
            >{{ star }}
            {{
              star === 1 ? 'gwiazdka' : star < 5 ? 'gwiazdki' : 'gwiazdek'
            }}</span
          >
        </label>
      </fieldset>
      <p v-if="formError" class="comments__error" role="alert">
        {{ formError }}
      </p>
      <p v-if="submitted" role="status">Komentarz został dodany.</p>
      <button
        class="button"
        type="submit"
        :disabled="sending || pending || !!error"
      >
        {{ sending ? 'Zapisywanie…' : 'Dodaj komentarz' }}
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ bookSlug: string }>();
const { apiUrl } = useRuntimeConfig().public;
const store = useCommentsStore();
const { pending, error, refresh } = await useAsyncData(
  `comments:${props.bookSlug}`,
  () => store.fetchComments(apiUrl, props.bookSlug),
  { dedupe: 'defer' },
);
const comments = computed(() => store.commentsByBook[props.bookSlug] ?? []);
const author = ref('');
const content = ref('');
const rating = ref(0);
const sending = ref(false);
const submitted = ref(false);
const formError = ref('');

async function submitComment() {
  if (sending.value) return;
  submitted.value = false;
  formError.value = '';
  const name = author.value.trim();
  const text = content.value.trim();
  if (
    !name ||
    !text ||
    !Number.isInteger(rating.value) ||
    rating.value < 1 ||
    rating.value > 5
  ) {
    formError.value = 'Podaj imię, treść komentarza i ocenę od 1 do 5.';
    return;
  }
  sending.value = true;
  try {
    await store.addComment(apiUrl, {
      bookSlug: props.bookSlug,
      author: name,
      content: text,
      rating: rating.value,
    });
    author.value = '';
    content.value = '';
    rating.value = 0;
    submitted.value = true;
  } catch {
    formError.value = 'Nie udało się zapisać komentarza. Spróbuj ponownie.';
  } finally {
    sending.value = false;
  }
}
</script>

<style lang="scss" scoped>
.comments {
  max-width: 640px;
  margin-top: 3rem;
  border-top: 1px solid var(--c-border-soft);
  padding-top: 2rem;

  &__list {
    padding: 0;
    list-style: none;
    display: grid;
    gap: 1rem;
  }

  &__item {
    padding: 1rem;
    border: 1px solid var(--c-border-soft);
    background: var(--c-surface);

    h3 {
      margin-bottom: 0.25rem;
    }
  }

  &__rating {
    color: var(--c-accent-bright);
    margin: 0 0 0.5rem;
  }
  &__content {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin: 0;
  }
  &__form {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  &__form > label {
    margin-top: 0.6rem;
  }
  &__form > .button {
    align-self: flex-start;
    margin-top: 0.8rem;
  }
  &__error {
    color: var(--c-danger, #d08770);
  }
  &__stars {
    border: 0;
    padding: 0;
    margin: 0.6rem 0 0;
  }
  &__star {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    margin-right: 0.6rem;
    color: var(--c-accent-bright);
    cursor: pointer;
  }
  &__star span[aria-hidden] {
    font-size: 1.5rem;
  }
  &__star input:focus-visible + span {
    outline: 2px solid var(--c-accent);
    outline-offset: 3px;
  }
  &__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
}
</style>
