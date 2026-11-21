import type { Book } from '~/types/book'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBook(value: unknown): value is Book {
  return isRecord(value)
    && typeof value.id === 'number' && Number.isFinite(value.id)
    && typeof value.slug === 'string'
    && typeof value.title === 'string'
    && typeof value.shortTitle === 'string'
    && (value.subtitle === undefined || typeof value.subtitle === 'string')
    && typeof value.cover === 'string'
    && typeof value.excerpt === 'string'
    && Array.isArray(value.details)
    && value.details.every((detail: unknown) => isRecord(detail)
      && typeof detail.label === 'string' && typeof detail.value === 'string')
}

export function useBooks() {
  const { apiUrl } = useRuntimeConfig().public
  return useAsyncData<Book[]>('books', async () => {
    const data = await $fetch<unknown>('/books', { baseURL: apiUrl })
    if (!Array.isArray(data) || !data.every(isBook)) {
      throw new Error('Nieprawidłowy format danych książek.')
    }
    return data
  }, { default: () => [] })
}
