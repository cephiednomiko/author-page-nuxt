<script setup lang="ts">
definePageMeta({
  layout: 'test-layout',
});

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const { data, pending, error, refresh } = await useFetch<Post[]>(
  'https://jsonplaceholder.typicode.com/posts',
);
</script>

<template>
  <div>
    <div v-if="pending">Ładowanie…</div>
    <div v-else-if="error">Wystąpił błąd podczas ładowania danych.</div>
    <ul v-else>
      <li v-for="post in data" :key="post.id">
        <div>
          <h2>{{ post.title }}</h2>
          <p>{{ post.body }}</p>
        </div>
      </li>
    </ul>
    <button :disabled="pending" @click="refresh()">Pobierz dane</button>
  </div>
</template>

<style lang="scss" scoped></style>
