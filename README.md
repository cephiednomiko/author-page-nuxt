# author-page-nuxt

Strona autorska w Nuxt 3 (migracja z Vue CLI). Dane książek są pobierane z API
(`GET /books`), na razie z `json-server` na podstawie `db.json`. Serwis
`services/books.ts` używa Axios do pobierania i walidacji odpowiedzi API.
Odpowiedź musi być tablicą książek zgodną z modelem w `types/book.ts`; błędny format jest
traktowany jak błąd pobierania danych. Książki są przechowywane w stanie Pinia,
który jest przesyłany z SSR do przeglądarki i współdzielony przez widoki. Dane
są pobierane raz dla instancji aplikacji (również dla pustej listy); po błędzie
kolejne wejście do widoku ponawia próbę.

```
npm install
npm run api   # fake API na porcie 3000 (osobny terminal)
npm run dev   # serwer deweloperski
```

Konfiguracja w `.env`: `NUXT_PUBLIC_API_URL`, `NUXT_PUBLIC_WEB3FORMS_ACCESS_KEY`.
Build: `npm run build` (SSR) lub `npm run generate` (API musi działać podczas generowania).
Po buildzie SSR uruchom `npm run test:seo`, aby sprawdzić metadane i statusy stron
książek z lokalnym testowym API. Testy obsługi formularza kontaktowego uruchom
przez `npm run test:contact`.
