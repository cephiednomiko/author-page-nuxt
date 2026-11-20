# author-page-nuxt

Strona autorska w Nuxt 3 (migracja z Vue CLI). Dane książek są pobierane z API
(`GET /books`), na razie z `json-server` na podstawie `db.json`.

```
npm install
npm run api   # fake API na porcie 3000 (osobny terminal)
npm run dev   # serwer deweloperski
```

Konfiguracja w `.env`: `NUXT_PUBLIC_API_URL`, `NUXT_PUBLIC_WEB3FORMS_ACCESS_KEY`.
Build: `npm run build` (SSR) lub `npm run generate` (API musi działać podczas generowania).
