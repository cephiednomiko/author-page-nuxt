import { defineStore } from 'pinia';
import { getBooks } from '../services/books';
import type { Book } from '../types/book';

export const useBooksStore = defineStore('books', {
  state: () => ({
    books: [] as Book[],
    loaded: false,
  }),
  actions: {
    addBook(book: Book) {
      this.books.push(book);
    },
    async fetchBooks(apiUrl: string) {
      if (this.loaded) return true;

      this.books = await getBooks(apiUrl);
      this.loaded = true;
      return true;
    },
  },
});
