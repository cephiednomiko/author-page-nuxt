<template>
  <div class="app-shell">
    <SiteHeader />
    <main class="app-shell__main">
      <section class="page container">
        <p class="eyebrow">Błąd {{ error.statusCode }}</p>
        <h1 class="page-title">Nie znaleziono strony</h1>
        <p class="lead">
          Adres, którego szukasz, nie istnieje. Wróć na profil autora i wybierz
          jedną z książek albo przejdź do kontaktu.
        </p>
        <button class="button" @click="handleError">Wróć na stronę główną</button>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
defineProps({ error: { type: Object, required: true } })
const handleError = () => clearError({ redirect: '/' })
</script>
