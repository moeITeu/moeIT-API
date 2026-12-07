# Changelog

Wszystkie istotne zmiany w tym repozytorium. Format daty: `RRRR-MM-DD`.

## [1.2.1] — 2026-12-06

### Zmienione

- Kalendarz katolicki: dodane proprecje polskie (NMP Królowej Polski, św. Wojciecha,
  św. Stanisława, NMP Częstochowskiej) oraz brakujące święta ogólne
  (Przemienienie Pańskie, Narodzenie NMP, Poświęcenie Bazyliki Laterańskiej,
  Katedra św. Piotra). `version` → `2026.2`.
- API zwraca JSON 404 dla nieznanych ścieżek `/api/*` i JSON 405 z nagłówkiem
  `Allow` dla metod innych niż GET/OPTIONS.
- Rate limiting: 120 żądań na minutę na adres IP (`API_RATE_LIMIT`), odpowiedź
  429 z `Retry-After`.
- Opisy „bez danych osobowych” zastąpione precyzyjnym opisem logów hostingu.

### Naprawione

- Canonical i `hreflang` są spójne dla wersji polskiej i angielskiej.
- Cookie języka ma flagę `Secure` przy HTTPS, a CSP nie dopuszcza już skryptów
  inline.

## [1.2.0] — 2026-12-05

### Dodane

- `GET /api/v1/calendar` — święta państwowe i kalendarz liturgiczny. Tryb roczny
  (`year`) i jednodniowy (`date`); `calendar=public` albo `calendar=catholic`.
- `GET /api/v1/workdays` — data po N dniach roboczych (`add`) albo liczba dni
  roboczych między datami (`to`). Weekendy i święta państwowe są pomijane.
- Reguły zamiast tabel dat: `fixed`, `easter` (offset), `nthWeekday`, `advent`.
  Wielkanoc liczy algorytm Meeus/Jones/Butcher, więc święta ruchome są poprawne
  dla dowolnego roku 1900–2100.
- Reguły mają `since` / `until` i roczne `overrides`; zmiana prawa to jedna
  reguła i bump `version`, a nie coroczna aktualizacja.
- Pola metadanych w odpowiedziach: `version`, `updated`, `validThrough`,
  `legalBasis` (kalendarz publiczny) i `source` (kalendarz katolicki).
- Strona `/api` — trzy osobne mini-dema (zasięg, kalendarz, dni robocze) i link
  do dokumentacji. Bez cookies i bez zasobów zewnętrznych.
- Dokumentacja per funkcja: `docs/common.md`, `docs/coverage.md`,
  `docs/calendar.md`, `docs/workdays.md` (+ wersje EN).
- Przykłady w `examples/coverage/`, `examples/calendar/`, `examples/workdays/`.

### Zmienione

- `README.md` / `README.en.md` to teraz krótki indeks; szczegóły przeniesione do
  `docs/`.
- `docs/API.md` / `docs/API.en.md` → `docs/coverage.md` / `docs/coverage.en.md`.
- `openapi.yaml`: tytuł i wersja `1.2.0`, tagi `coverage`, `calendar`,
  `workdays`; nowe schematy i kody błędów.
- `ATTRIBUTION.md`: źródła kalendarza i kredyty dla nowych funkcji.
- `ErrorResponse` obejmuje `invalid_calendar`, `invalid_year`, `invalid_date`,
  `invalid_add`, `invalid_range` i `missing_parameter`.
- Zakres danych opisany wprost: `coverage` obejmuje Polskę, a `calendar` i
  `workdays` — wyłącznie Polskę. Odpowiedzi kalendarza i dni roboczych mają
  zawsze `country: pl`; na stronie `/api` karty kalendarza i dni roboczych noszą
  oznaczenie „Tylko Polska”.

## [1.1.0] — 2026-12-04

### Dodane

- Przybliżenie dla kodów, których nie ma w bazie GeoNames (kody uliczne w
  dużych miastach, kody skrytek): zamiast błędu API podaje środek okręgu
  pocztowego i oznacza odpowiedź jako `approximate: true`.
- Nowe pola odpowiedzi: `approximate` (boolean), `uncertaintyKm` (górna granica
  błędu) i `approximateFrom` (najbliższy znany kod).
- Widget pokazuje przy wyniku informację o przybliżeniu wraz z jego dokładnością.
- Wycinek implementacji w `reference/coverage-core.js` (normalizacja kodu,
  haversine, progi, czas dojazdu, przybliżenie) oraz opis w `reference/`.

### Zmienione

- `unknown_postcode` oznacza teraz brak **prefiksu** kodu w bazie, a nie brak
  samego kodu — pełne kody spoza GeoNames są obsługiwane przez przybliżenie.
- Widget: wersja `v=2`.

## [1.0.0] — 2026-12-04

### Dodane

- Publiczne API `GET /api/v1/coverage` — odległość, zasięg i szacowany czas
  dojazdu między dwoma kodami pocztowymi.
- Parametry `base`, `postcode`, `radius` (1–200 km, domyślnie 50) i `lang`
  (`pl` / `en`).
- Progi `local`, `standard` i `outside`; poza zasięgiem `eta` to `null`.
- Czas dojazdu: odległość w linii prostej × 1,3 ÷ 90 km/h, zaokrąglony do 5
  minut, minimum 5 minut.
- Gotowe komunikaty PL/EN w polu `message` oraz kredyt `credit`
  („Dojazd: moeit.eu” / „Coverage: moeit.eu”).
- Pole `attribution` z atrybucją GeoNames (CC BY 4.0) i adresem kontaktowym
  `api@moeit.eu`.
- Obsługa `OPTIONS` i nagłówki CORS (`Access-Control-Allow-Origin: *`),
  cache na 24 godziny przy `200`, `no-store` przy błędach, `X-Robots-Tag: noindex`.
- Dokumentacja: `docs/API.md` (PL), `docs/API.en.md` (EN),
  `docs/widget.md` (PL), `docs/widget.en.md` (EN).
- Specyfikacja `openapi.yaml` (OpenAPI 3.1).
- Przykłady: `curl.sh`, `node-server-side.mjs`, `php-server-side.php`,
  `python-server-side.py`, `static-widget.html`.
- Licencja dokumentacji: CC BY 4.0 (`LICENSE`), zasady atrybucji w
  `ATTRIBUTION.md`.
