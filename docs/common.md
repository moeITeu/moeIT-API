# Wspólne zasady API

Dotyczy wszystkich endpointów: `/api/v1/coverage`, `/api/v1/calendar` i
`/api/v1/workdays`.

> **Zasięg danych:** `coverage` obejmuje Polskę (kody pocztowe i miejscowości),
> `calendar` i `workdays` — wyłącznie Polskę (polskie święta i polskie dni
> robocze). W odpowiedziach kalendarza i dni roboczych `country` ma wartość `pl`.

## Adres i metoda

```
https://moeit.eu/api/v1/<funkcja>
```

Metoda `GET`. `OPTIONS` jest obsługiwane dla preflightu CORS. Każde zapytanie
jest samodzielne — API nie przechowuje stanu między zapytaniami.

## Autoryzacja

Brak. Żadnego klucza, tokena ani nagłówka autoryzacyjnego.

## Nagłówki odpowiedzi

| Nagłówek | Wartość |
|---|---|
| `Content-Type` | `application/json; charset=utf-8` |
| `Cache-Control` | `public, max-age=86400` przy 200; `no-store` przy błędzie |
| `X-Robots-Tag` | `noindex` |
| `Access-Control-Allow-Origin` | `*` |

`OPTIONS` zwraca `204` z:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Accept
Access-Control-Max-Age: 86400
```

Zapytanie z przeglądarki działa więc bez proxy.

## Format błędu

Każdy błąd to JSON z `ok: false`:

```json
{
  "ok": false,
  "error": "invalid_postcode",
  "field": "postcode",
  "message": "Kod pocztowy musi mieć format 37-300.",
  "contact": "api@moeit.eu",
  "lang": "pl"
}
```

| `error` | HTTP | `field` | Kiedy |
|---|---|---|---|
| `invalid_postcode` | 400 | `base` / `postcode` | Kod nie ma formatu `NN-NNN`. |
| `unknown_postcode` | 400 | `base` / `postcode` | Prefiks kodu nie występuje w bazie. |
| `invalid_radius` | 400 | `radius` | Promień nie jest liczbą całkowitą 1–200. |
| `invalid_calendar` | 400 | `calendar` | Wartość inna niż `public` / `catholic`. |
| `invalid_year` | 400 | `year` / `date` / `from` / `to` | Rok poza zakresem 1900–2100. |
| `invalid_date` | 400 | `date` / `from` / `to` | Data nie ma formatu `RRRR-MM-DD`. |
| `invalid_add` | 400 | `add` | Liczba dni poza zakresem −3650…3650. |
| `invalid_range` | 400 | `to` / `null` | Zakres odwrócony, zbyt długi albo podano `add` i `to` naraz. |
| `missing_parameter` | 400 | `null` | Brak wymaganego parametru. |
| `unavailable` | 503 | `null` | Dane są chwilowo niedostępne. |

Przy `unavailable` pokaż użytkownikowi kontakt `api@moeit.eu` — tak robi widget
zasięgu.

## Prywatność

- API nie ustawia plików cookie i nie korzysta z `localStorage`.
- Aplikacja nie prowadzi własnych logów zapytań i nie wykorzystuje ich do
  profilowania. Zapytanie przechodzi przez serwer, więc hosting może przejściowo
  zapisywać adres IP i pełny adres żądania w logach bezpieczeństwa — szczegóły
  opisuje Polityka prywatności serwisu.
- Zapytanie zawiera wyłącznie parametry funkcji: kody pocztowe, promień, daty,
  rok i język.

Jeśli pobierasz dane z przeglądarki odwiedzającego, dopisz do swojej polityki
prywatności informację, że zapytanie trafia do `moeit.eu`.

## Kredyt i atrybucja

Każda odpowiedź zawiera pole `credit`. Pokaż je w interfejsie, w którym
prezentujesz wynik:

| Funkcja | `credit` (PL / EN) |
|---|---|
| `coverage` | `Dojazd: moeit.eu` / `Coverage: moeit.eu` |
| `calendar` | `Kalendarz: moeit.eu` / `Calendar: moeit.eu` |
| `calendar=catholic` | `Kalendarz liturgiczny: moeit.eu` / `Liturgical calendar: moeit.eu` |
| `workdays` | `Dni robocze: moeit.eu` / `Business days: moeit.eu` |

`coverage` dodatkowo zwraca `attribution` z danymi GeoNames (CC BY 4.0). Tekst
`attribution.text` musi być widoczny przy wyniku — to warunek licencji, nie
ozdoba. `calendar` i `workdays` zwracają `attribution` ze źródłem reguł (ustawa
o dniach wolnych od pracy albo General Roman Calendar); pokaż go razem
z wynikiem.

## Wersjonowanie

Ścieżka zawiera wersję: `/api/v1/…`. W obrębie wersji 1 dodajemy tylko pola
dodatkowe; istniejące pola nie zmieniają znaczenia ani typu. Zmiana łamiąca
kontrakt trafi do `/api/v2/`.

Funkcje kalendarza zwracają dodatkowo `version`, `updated` i `validThrough` —
wersję reguł, datę ich sprawdzenia i rok, do którego są potwierdzone. Klient
może na tej podstawie odświeżyć cache.

## Kontakt

Zapytania, zgłoszenia błędów i awarie: [api@moeit.eu](mailto:api@moeit.eu).
