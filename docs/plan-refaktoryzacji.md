# Plan refaktoryzacji

## Zakres

Przegląd głównych widoków, komponentów, composable i styli względem
`.github/instructions`. Nie uwzględniam drobnych różnic formatowania ani
pojedynczych wartości CSS.

## Priorytet 1 — SEO i status nieistniejącej książki

- Dodać unikalny `meta description` dla każdej indeksowalnej strony; dla
  dynamicznej strony książki treść powinna wynikać z danych książki.
- Dla nieznanego `slug` zwracać prawdziwy status HTTP 404 przez mechanizm Nuxt,
  zamiast renderować komunikat „Nie znaleziono książki” jako zwykłą stronę 200.
- Zachować czytelny ekran błędu i sprawdzić metadane w HTML renderowanym po
  stronie serwera.

**Kryterium akceptacji:** strony mają właściwe, różne tytuły i opisy, a
bezpośrednie wejście na nieistniejący adres książki zwraca HTTP 404.

## Priorytet 2 — dostępność i obsługa wysyłki formularza

- W formularzu kontaktowym nie usuwać widocznego obrysu fokusu. Obecne
  `outline: none` pozostawia zmianę koloru obramowania, ale osłabia wyraźny
  wskaźnik klawiatury.
- Dodać obsługę `prefers-reduced-motion` dla przejść CSS używanych w
  interaktywnych elementach.
- Uporządkować błędy wysyłki: jawnie sprawdzać odpowiedź HTTP przed
  interpretacją JSON i utrzymać zrozumiały komunikat dla użytkownika. Jeśli
  dodane zostanie logowanie, nie rejestrować klucza ani treści wiadomości.

**Kryterium akceptacji:** formularz jest w pełni obsługiwalny klawiaturą,
fokus jest widoczny, preferencja ograniczenia ruchu jest respektowana, a błędy
sieci i odpowiedzi API nie są traktowane jak sukces.

## Priorytet 3 — stopniowe ujednolicenie Vue i typowania danych

- Wspólny composable `useBooks.js` nie opisuje kształtu danych książek;
  wprowadzić model typowany i sprawdzać odpowiedź API w miejscu jej pobrania.
- W kolejnych zmianach ujednolicić kluczowe komponenty i widoki do
  Composition API / `<script setup>`; obecnie projekt miesza je z Options API.
- Wykonywać migrację etapami, bez niepotrzebnej zmiany wyglądu ani publicznego
  API komponentów.

**Kryterium akceptacji:** dane książek mają jawny typ, odpowiedzi spoza
oczekiwanego kształtu są obsługiwane jawnie, a migracja nie zmienia istniejącego
zachowania widoków.

## Walidacja wdrożenia

- Uruchomić `npm run build`.
- Sprawdzić renderowanie SSR, stronę nieistniejącej książki, fokus klawiatury,
  tryb ograniczonego ruchu oraz scenariusze sukcesu i błędu formularza.
- Projekt nie definiuje obecnie skryptów testów ani lintowania w `package.json`;
  dodać testy ukierunkowane na powyższe zachowania przy realizacji tych zmian.

