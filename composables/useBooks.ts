export function useBooks() {
  const { apiUrl } = useRuntimeConfig().public;
  const store = useBooksStore();

  return useAsyncData('books', () => store.fetchBooks(apiUrl), {
    dedupe: 'defer',
  });
}
