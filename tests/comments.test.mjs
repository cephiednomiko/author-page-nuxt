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
const comments = [
  {
    id: 1,
    bookSlug: books[0].slug,
    author: 'Alicja Testowa',
    content: 'Wyjątkowa historia dla czytelnika.',
    rating: 4,
  },
  {
    id: 2,
    bookSlug: books[1].slug,
    author: 'Bartek Testowy',
    content: 'Komentarz dotyczący innej książki.',
    rating: 2,
  },
];
let commentsStatus = 200;
const requests = [];
const api = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  if (request.method === 'GET' && url.pathname === '/books') {
    response
      .writeHead(200, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(books));
    return;
  }
  if (url.pathname === '/comments') {
    requests.push({
      method: request.method,
      slug: url.searchParams.get('bookSlug'),
    });
    if (commentsStatus !== 200) {
      response.writeHead(commentsStatus).end();
      return;
    }
    if (request.method === 'GET') {
      const result = comments.filter(
        (comment) => comment.bookSlug === url.searchParams.get('bookSlug'),
      );
      response
        .writeHead(200, { 'Content-Type': 'application/json' })
        .end(JSON.stringify(result));
      return;
    }
    if (request.method === 'POST') {
      try {
        let body = '';
        for await (const chunk of request) body += chunk;
        const { bookSlug, author, content, rating } = JSON.parse(body);
        if (
          typeof bookSlug !== 'string' ||
          typeof author !== 'string' ||
          typeof content !== 'string' ||
          typeof rating !== 'number'
        ) {
          response.writeHead(400).end();
          return;
        }
        const comment = {
          bookSlug,
          author,
          content,
          rating,
          id: Math.max(0, ...comments.map((item) => item.id)) + 1,
        };
        comments.push(comment);
        response
          .writeHead(201, { 'Content-Type': 'application/json' })
          .end(JSON.stringify(comment));
      } catch {
        response.writeHead(400).end();
      }
      return;
    }
  }
  response.writeHead(404).end();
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
    assert.ok(baseUrl, 'Serwer Nuxt nie uruchomił się; najpierw wykonaj build');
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
  if (api.listening) await new Promise((resolve) => api.close(resolve));
});

const renderedHtml = (html) =>
  html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

test('SSR wyświetla komentarze i ocenę wyłącznie dla wybranej książki', async () => {
  for (const [expected, other] of [
    [comments[0], comments[1]],
    [comments[1], comments[0]],
  ]) {
    const beforeRequests = requests.length;
    const response = await fetch(
      `${baseUrl}/ksiazka/${encodeURIComponent(expected.bookSlug)}`,
    );
    assert.equal(response.status, 200);
    const html = renderedHtml(await response.text());
    assert.ok(
      requests
        .slice(beforeRequests)
        .some(
          (request) =>
            request.method === 'GET' && request.slug === expected.bookSlug,
        ),
      'API otrzymuje filtr bookSlug',
    );
    assert.ok(html.includes(expected.author), 'autor jest widoczny w HTML SSR');
    assert.ok(
      html.includes(expected.content),
      'treść jest widoczna w HTML SSR',
    );
    assert.ok(
      !html.includes(other.author),
      'autor innej książki nie jest wyświetlany',
    );
    assert.ok(
      !html.includes(other.content),
      'komentarz innej książki nie jest wyświetlany',
    );
    const item = [...html.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/gi)]
      .map((match) => match[0])
      .find(
        (value) =>
          value.includes(expected.author) && value.includes(expected.content),
      );
    assert.ok(item, 'autor i treść należą do tego samego komentarza');
    const text = item.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    assert.ok(
      new RegExp(
        `(?:${Array(expected.rating).fill('★').join('\\s*')}|${expected.rating}\\s*(?:/|na|z)\\s*5)`,
      ).test(text),
      'ocena komentarza jest renderowana jako gwiazdki',
    );
  }
});

test('SSR pokazuje czytelny błąd, gdy API komentarzy nie odpowiada poprawnie', async () => {
  commentsStatus = 503;
  try {
    const response = await fetch(
      `${baseUrl}/ksiazka/${encodeURIComponent(books[0].slug)}`,
    );
    assert.equal(response.status, 200);
    const html = renderedHtml(await response.text());
    assert.match(html, /(?:nie udało się|błąd|problem)[^<.]*komentarz/i);
    assert.ok(!html.includes(comments[0].content));
  } finally {
    commentsStatus = 200;
  }
});
