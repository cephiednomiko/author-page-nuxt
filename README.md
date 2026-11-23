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
przez `npm run test:contact`, a testy komentarzy przez `npm run test:comments` (po buildzie).

Pola `FormInput` i `FormTextarea` w `components/` obsługują `v-model` oraz
standardowe atrybuty HTML, takie jak `id`, `name`, `required` i `placeholder`.
Etykietę pola należy powiązać z jego `id`.

Komentarze książek są pobierane z `GET /comments?bookSlug=...` i zapisywane
przez `POST /comments`. `json-server` utrwala je w tablicy `comments` w `db.json`;
serwer API musi działać i mieć możliwość zapisu tego pliku. Ocena jest liczbą
od 1 do 5, a komentarze są powiązane ze slugiem książki. Store Pinia przechowuje
komentarze osobno dla każdej książki. Przy statycznym generowaniu aplikacji
komentarze widoczne w wygenerowanym HTML odpowiadają stanowi z czasu generowania.
`json-server` jest rozwiązaniem demonstracyjnym: nie zapewnia moderacji ani
walidacji zapisu po stronie serwera i nie powinien być udostępniany publicznie.

Nowa książkę można dodać przez formularz na `/dodaj-ksiazke`. Dane są zapisywane
przez `POST /books` (json-server utrwala je w tablicy `books` w `db.json`),
a okładka ma zawsze wartość zastępczą `images/cover-book-3.svg`. Po udanym
zapisie użytkownik wraca na stronę główną. Testy formularza uruchom przez
`npm run test:add-book`.
