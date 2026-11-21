import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compileScript, parse } from '@vue/compiler-sfc';
import { computed, reactive, ref } from 'vue';

const source = readFileSync(
  new URL('../pages/kontakt.vue', import.meta.url),
  'utf8',
);
const script = compileScript(parse(source).descriptor, { id: 'contact-test' })
  .content.replace(
    "import site from '~/data/site.json'",
    "const site = { contact: { intro: '' } }",
  )
  .replace('export default', 'return');

function createForm(fetch, configured = true) {
  const component = new Function(
    'fetch',
    'computed',
    'reactive',
    'ref',
    'useSeoMeta',
    'useRuntimeConfig',
    script,
  )(
    fetch,
    computed,
    reactive,
    ref,
    () => {},
    () => ({ public: { web3formsAccessKey: configured ? 'test-key' : '' } }),
  );
  const context = component.setup({}, { expose: () => {} });
  context.form.email = 'test@example.com';
  context.form.message = 'Testowa wiadomość';
  return context;
}

test('poprawna odpowiedź API kończy wysyłkę i czyści formularz', async () => {
  let resolveResponse;
  const form = createForm(
    () =>
      new Promise((resolve) => {
        resolveResponse = resolve;
      }),
  );
  const sending = form.onSubmit();
  assert.equal(form.sending.value, true);
  resolveResponse({ ok: true, json: async () => ({ success: true }) });
  await sending;
  assert.equal(form.sending.value, false);
  assert.equal(form.sent.value, true);
  assert.equal(form.failed.value, false);
  assert.deepEqual(form.form, { email: '', message: '' });
});

test('błędy HTTP, API, JSON i sieci nie są traktowane jako sukces', async (t) => {
  const scenarios = [
    [
      'HTTP z pozornym sukcesem',
      async () => ({
        ok: false,
        json: async () => {
          throw new Error('JSON nie powinien być odczytany');
        },
      }),
    ],
    [
      'odmowa API',
      async () => ({ ok: true, json: async () => ({ success: false }) }),
    ],
    [
      'niepoprawny format sukcesu',
      async () => ({ ok: true, json: async () => ({ success: 'true' }) }),
    ],
    [
      'niepoprawny JSON',
      async () => ({
        ok: true,
        json: async () => {
          throw new SyntaxError();
        },
      }),
    ],
    [
      'błąd sieci',
      async () => {
        throw new TypeError();
      },
    ],
  ];
  for (const [name, fetch] of scenarios) {
    await t.test(name, async () => {
      const form = createForm(fetch);
      await form.onSubmit();
      assert.equal(form.sending.value, false);
      assert.equal(form.sent.value, false);
      assert.equal(form.failed.value, true);
      assert.deepEqual(form.form, {
        email: 'test@example.com',
        message: 'Testowa wiadomość',
      });
    });
  }
});

test('tryb demo nie wysyła żądania', async () => {
  let called = false;
  const form = createForm(async () => {
    called = true;
  }, false);
  await form.onSubmit();
  assert.equal(called, false);
  assert.equal(form.sent.value, true);
  assert.equal(form.failed.value, false);
});
