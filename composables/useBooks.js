// Pobiera książki z API (GET /books). Stały klucz sprawia, że dane
// są pobierane raz i współdzielone między komponentami (też po SSR).
export function useBooks() {
  const { apiUrl } = useRuntimeConfig().public
  return useFetch('/books', {
    baseURL: apiUrl,
    key: 'books',
    default: () => [],
  })
}
