<template>
  <div class="app-shell">
    <SiteHeader />
    <main class="app-shell__main">
      <section class="page container">
        <p class="eyebrow">Błąd {{ error.statusCode }}</p>
        <h1 class="page-title">{{ title }}</h1>
        <p v-if="error.statusCode === 404" class="lead">
          Adres, którego szukasz, nie istnieje. Wróć na profil autora i wybierz
          jedną z książek albo przejdź do kontaktu.
        </p>
        <p v-else class="lead">Spróbuj ponownie za chwilę.</p>
        <button class="button" @click="handleError">
          Wróć na stronę główną
        </button>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
const props = defineProps({ error: { type: Object, required: true } });
const title = computed(() => {
  if (props.error.statusCode !== 404) return 'Nie udało się wyświetlić strony';
  return props.error.statusMessage === 'Book not found'
    ? 'Nie znaleziono książki'
    : 'Nie znaleziono strony';
});

useSeoMeta({ title: () => title.value, robots: 'noindex' });

const handleError = () => clearError({ redirect: '/' });
</script>
