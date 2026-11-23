import axios from 'axios';
import type { Book } from '../types/book';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBook(value: unknown): value is Book {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.slug === 'string' &&
    typeof value.title === 'string' &&
    typeof value.shortTitle === 'string' &&
    (value.subtitle === undefined || typeof value.subtitle === 'string') &&
    typeof value.cover === 'string' &&
    typeof value.excerpt === 'string' &&
    Array.isArray(value.details) &&
    value.details.every(
      (detail: unknown) =>
        isRecord(detail) &&
        typeof detail.label === 'string' &&
        typeof detail.value === 'string',
    )
  );
}

export async function createBook(
  apiUrl: string,
  book: Omit<Book, 'id'>,
): Promise<Book> {
  const { data } = await axios.post<Book>('/books', book, {
    baseURL: apiUrl,
  });
  if (!isBook(data)) {
    throw new Error('Nieprawidłowa odpowiedź serwera.');
  }
  return data;
}

export async function getBooks(apiUrl: string): Promise<Book[]> {
  const { data } = await axios.get<unknown>('/books', { baseURL: apiUrl });
  if (!Array.isArray(data) || !data.every(isBook)) {
    throw new Error('Nieprawidłowy format danych książek.');
  }
  return data;
}
