import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compileScript, parse } from '@vue/compiler-sfc';
import { computed, reactive, ref } from 'vue';

const source = readFileSync(
  new URL('../pages/dodaj-ksiazke.vue', import.meta.url),
  'utf8',
);
const script = compileScript(parse(source).descriptor, { id: 'add-book-test' })
  .content.replace("import { storeToRefs } from 'pinia';", '')
  .replace("import { createBook } from '~/services/books';", '')
  .replace('export default', 'return');

function createForm({ books = [], fetchImpl } = {}) {
  const store = {
    books,
    addBook(book) {
      books.push(book);
    },
  };
  let navigatedTo = null;
  const createBookCalls = [];
  const component = new Function(
    'fetch',
    'computed',
    'reactive',
    'ref',
    'useRuntimeConfig',
    'useBooksStore',
    'storeToRefs',
    'useSeoMeta',
    'navigateTo',
    'createBook',
    script,
  )(
    fetchImpl,
    computed,
    reactive,
    ref,
    () => ({ public: { apiUrl: 'http://api.test' } }),
    () => store,
    (s) => ({ books: { value: s.books } }),
    () => {},
    async (to) => {
      navigatedTo = to;
    },
    async (apiUrl, book) => {
      createBookCalls.push({ apiUrl, book });
      return fetchImpl(apiUrl, book);
    },
  );
  const context = component.setup({}, { expose: () => {} });
  // navigatedTo jest getterem — odczyt dopiero po wywołaniu onSubmit.
  return {
    context,
    createBookCalls,
    get navigatedTo() {
      return navigatedTo;
    },
    store,
  };
}

const validForm = (context) => {
  context.form.title = 'Nowa Książka';
  context.form.slug = 'nowa-ksiazka';
  context.form.shortTitle = 'Nowa';
  context.form.excerpt = 'Opis nowej książki.';
};

test('poprawne dane są zapisywane, a użytkownik trafia na stronę główną', async () => {
  const form = createForm({
    books: [],
    fetchImpl: async () => ({ id: 4, slug: 'nowa-ksiazka' }),
  });
  const { context, createBookCalls, store } = form;
  validForm(context);
  await context.onSubmit();
  assert.equal(createBookCalls.length, 1);
  assert.equal(createBookCalls[0].apiUrl, 'http://api.test');
  assert.equal(context.sending.value, false);
  assert.equal(context.failed.value, false);
  assert.equal(form.navigatedTo, '/');
  assert.equal(store.books.length, 1);
  assert.equal(store.books[0].slug, 'nowa-ksiazka');
});

test('puste pola wymagane blokują wysyłkę', async () => {
  const { context, createBookCalls, store } = createForm({
    books: [],
    fetchImpl: async () => {
      throw new Error('Nie powinno być zapisu');
    },
  });
  await context.onSubmit();
  assert.ok(context.errors.value.length >= 4);
  assert.equal(createBookCalls.length, 0);
  assert.equal(store.books.length, 0);
});

test('duplikat sluga jest odrzucany', async () => {
  const { context, createBookCalls, store } = createForm({
    books: [{ slug: 'istniejaca', title: 'x', shortTitle: 'x', details: [] }],
    fetchImpl: async () => {
      throw new Error('Nie powinno być zapisu');
    },
  });
  validForm(context);
  context.form.slug = 'istniejaca';
  await context.onSubmit();
  assert.ok(context.errors.value.some((e) => e.includes('istnieje')));
  assert.equal(createBookCalls.length, 0);
  assert.equal(store.books.length, 1);
});

test('slug jest normalizowany (wielkość liter i spacje)', async () => {
  const { context, createBookCalls, store } = createForm({
    books: [{ slug: 'Opiekun', title: 'x', shortTitle: 'x', details: [] }],
    fetchImpl: async () => {
      throw new Error('Nie powinno być zapisu');
    },
  });
  validForm(context);
  context.form.slug = '  Opiekun  ';
  await context.onSubmit();
  assert.ok(context.errors.value.some((e) => e.includes('istnieje')));
  assert.equal(createBookCalls.length, 0);

  const { context: ctx2, createBookCalls: calls2, store: store2 } = createForm({
    books: [],
    fetchImpl: async () => ({ id: 4 }),
  });
  validForm(ctx2);
  ctx2.form.slug = '  Nowa  Książka  ';
  await ctx2.onSubmit();
  assert.equal(calls2.length, 1);
  assert.equal(calls2[0].book.slug, 'nowa-książka');
  assert.equal(store2.books.length, 1);
  assert.equal(store2.books[0].slug, 'nowa-książka');
});

test('błąd API nie nawiguje i pokazuje komunikat', async () => {
  const form = createForm({
    books: [],
    fetchImpl: async () => {
      throw new Error('network');
    },
  });
  const { context, createBookCalls, store } = form;
  validForm(context);
  await context.onSubmit();
  assert.equal(createBookCalls.length, 1);
  assert.equal(context.failed.value, true);
  assert.equal(form.navigatedTo, null);
  assert.equal(store.books.length, 0);
});

test('payload zawiera okładkę zastępczą i szczegóły', async () => {
  const { context, createBookCalls } = createForm({
    books: [],
    fetchImpl: async () => ({ id: 4 }),
  });
  validForm(context);
  context.details['Data premiery'] = '01.01.2026';
  await context.onSubmit();
  assert.equal(createBookCalls.length, 1);
  const savedPayload = createBookCalls[0].book;
  assert.equal(savedPayload.cover, 'images/cover-book-3.svg');
  assert.equal(savedPayload.details.length, 6);
  assert.deepEqual(
    savedPayload.details.find((d) => d.label === 'Data premiery'),
    { label: 'Data premiery', value: '01.01.2026' },
  );
  assert.deepEqual(
    savedPayload.details.find((d) => d.label === 'ISBN'),
    { label: 'ISBN', value: 'TBD' },
  );
});
