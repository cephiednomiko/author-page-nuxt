import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline';
import { after, before, test } from 'node:test';

const { books } = JSON.parse(
  readFileSync(new URL('../db.json', import.meta.url), 'utf8'),
);
let apiAvailable = true;
let apiBooks = books;
let apiStatus = 200;
let apiRequests = 0;
const api = createServer((request, response) => {
  if (request.url === '/books') apiRequests++;
  if (request.url !== '/books' || !apiAvailable) {
    response.writeHead(503).end();
    return;
  }
  response
    .writeHead(apiStatus, { 'Content-Type': 'application/json' })
    .end(JSON.stringify(apiBooks));
});
let server;
let baseUrl;

before(async () => {
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: {
      ...process.env,
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: '0',
      NUXT_PUBLIC_API_URL: `http://127.0.0.1:${api.address().port}`,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const lines = createInterface({ input: server.stdout });
  const timeout = setTimeout(() => lines.close(), 10_000);
  try {
    for await (const line of lines) {
      const match = line.match(/^Listening on (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        baseUrl = match[1];
        break;
      }
    }
    assert.ok(baseUrl, 'Serwer Nuxt nie uruchomił się');
  } finally {
    clearTimeout(timeout);
    lines.close();
  }
});

after(async () => {
  if (server?.pid && server.exitCode === null && server.signalCode === null) {
    const closed = once(server, 'close');
    server.kill();
    await closed;
  }
  await new Promise((resolve) => api.close(resolve));
});

test('strony indeksowalne mają różne tytuły i opisy w HTML SSR', async () => {
  const pages = [
    ['/', 'Anna Chrustowska', 'opowieści z elementami fantastyki'],
    ['/kontakt', 'Kontakt', 'spotkaniach autorskich'],
    ...books.map((book) => [
      `/ksiazka/${book.slug}`,
      book.title,
      book.excerpt.slice(0, 24),
    ]),
  ];
  const titles = new Set();
  const descriptions = new Set();

  for (const [path, expectedTitle, expectedDescription] of pages) {
    const response = await fetch(baseUrl + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const tags = [
      ...html.matchAll(/<meta name="description" content="([^"]+)"[^>]*>/g),
    ];
    assert.ok(title?.startsWith(`${expectedTitle} — `), path);
    assert.equal(tags.length, 1, path);
    assert.ok(tags[0][1].includes(expectedDescription), path);
    titles.add(title);
    descriptions.add(tags[0][1]);
  }

  assert.equal(titles.size, pages.length);
  assert.equal(descriptions.size, pages.length);
});

test('formularz kontaktowy renderuje nazwane i wymagane pola w SSR', async () => {
  const response = await fetch(`${baseUrl}/kontakt`);
  const html = await response.text();
  assert.match(html, /<label[^>]*for="email"[^>]*>Twój e-mail<\/label>/);
  assert.match(
    html,
    /<input\b(?=[^>]*id="email")(?=[^>]*type="email")(?=[^>]*name="email")(?=[^>]*autocomplete="email")(?=[^>]*\brequired\b)[^>]*>/,
  );
  assert.match(html, /<label[^>]*for="message"[^>]*>Wiadomość<\/label>/);
  assert.match(
    html,
    /<textarea\b(?=[^>]*id="message")(?=[^>]*name="message")(?=[^>]*rows="6")(?=[^>]*\brequired\b)[^>]*>/,
  );
});

test('stan Pinia zawiera książki w payloadzie SSR i jest izolowany między żądaniami', async () => {
  const { parse } = await import('devalue');
  const readState = async () => {
    const response = await fetch(baseUrl);
    const html = await response.text();
    const payload = html.match(
      /<script type="application\/json"[^>]*id="__NUXT_DATA__"[^>]*>(.*?)<\/script>/,
    )?.[1];
    assert.ok(payload);
    return parse(payload, {
      ShallowReactive: (value) => value,
      Reactive: (value) => value,
    }).pinia.books;
  };

  const previousRequests = apiRequests;
  const first = await readState();
  assert.deepEqual(first.books, books);
  assert.equal(first.loaded, true);
  assert.equal(apiRequests - previousRequests, 1);

  apiBooks = [];
  try {
    const second = await readState();
    assert.deepEqual(second.books, []);
    assert.equal(second.loaded, true);
    assert.equal(apiRequests - previousRequests, 2);
  } finally {
    apiBooks = books;
  }
});

test('nieznana książka zwraca HTTP 404 i czytelny, nieindeksowalny ekran błędu', async () => {
  const response = await fetch(`${baseUrl}/ksiazka/nieznana-ksiazka`, {
    headers: { Accept: 'text/html' },
  });
  assert.equal(response.status, 404);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>Nie znaleziono książki<\/h1>/);
  assert.match(html, /<meta name="robots" content="noindex"/);
});

test('nieprawidłowe dane API są błędem, a nie brakiem książki', async (t) => {
  const invalidResponses = [
    ['obiekt zamiast tablicy', { books }],
    ['null zamiast tablicy', null],
    ['brak wymaganego pola', [{ ...books[0], title: undefined }]],
    ['nieprawidłowy typ pola', [{ ...books[0], slug: 1 }]],
    [
      'nieprawidłowy szczegół',
      [{ ...books[0], details: [{ label: 'ISBN', value: 123 }] }],
    ],
  ];
  try {
    for (const [name, value] of invalidResponses) {
      await t.test(name, async () => {
        apiBooks = value;
        const response = await fetch(`${baseUrl}/ksiazka/${books[0].slug}`);
        assert.equal(response.status, 503);
        assert.match(
          await response.text(),
          /Nie udało się pobrać danych książki/,
        );
        const homepage = await fetch(baseUrl);
        assert.match(
          await homepage.text(),
          /Nie udało się pobrać listy książek/,
        );
      });
    }
  } finally {
    apiBooks = books;
  }
});

test('pusta lista książek pozostaje prawidłową odpowiedzią', async () => {
  apiBooks = [];
  try {
    const response = await fetch(`${baseUrl}/ksiazka/${books[0].slug}`);
    assert.equal(response.status, 404);
  } finally {
    apiBooks = books;
  }
});

test('odpowiedź HTTP z błędem nie zapisuje poprawnie wyglądających danych w stanie', async () => {
  apiStatus = 500;
  try {
    const response = await fetch(`${baseUrl}/ksiazka/${books[0].slug}`);
    assert.equal(response.status, 503);
    assert.match(await response.text(), /Nie udało się pobrać danych książki/);
  } finally {
    apiStatus = 200;
  }
});

test('awaria API książek nie jest traktowana jako brak książki', async () => {
  apiAvailable = false;
  try {
    const response = await fetch(`${baseUrl}/ksiazka/${books[0].slug}`);
    assert.equal(response.status, 503);
    assert.match(await response.text(), /Nie udało się pobrać danych książki/);
  } finally {
    apiAvailable = true;
  }
});
