# API „Kalendarz” — dokumentacja

Wersja polska. [English version](calendar.en.md).
Wspólne zasady (nagłówki, CORS, błędy, prywatność, kredyt): [common.md](common.md).

## 1. Adres

```
GET https://moeit.eu/api/v1/calendar
```

Bez klucza i bez rejestracji. Odpowiedź to JSON w języku `lang`.

> **Zakres: Polska.** Święta państwowe wynikają z polskiej ustawy, a kalendarz
> liturgiczny to kalendarz rzymskokatolicki używany w Polsce. Inne kraje nie są
> obsługiwane — w każdej odpowiedzi `country` ma wartość `pl`.

## 2. Tryby

| Zapytanie | Co zwraca |
|---|---|
| `?year=2027&calendar=public` | wszystkie święta państwowe w 2027 roku |
| `?year=2027&calendar=catholic` | kalendarz liturgiczny na 2027 rok |
| `?date=2027-04-05&calendar=public` | jeden dzień: czy wolny, jakie święto |
| `?date=2027-04-05&calendar=catholic` | jeden dzień: okres, kolor, wspomnienia |

`calendar` domyślnie wynosi `public`. Gdy podasz `date`, rok wynika z daty —
`year` nie jest wtedy potrzebny.

## 3. Parametry

| Parametr | Wymagany | Typ | Domyślnie | Opis |
|---|---|---|---|---|
| `year` | tak* | liczba całkowita | — | Rok w zakresie 1900–2100. |
| `date` | tak* | string | — | Data `RRRR-MM-DD`. Zastępuje `year`. |
| `calendar` | nie | string | `public` | `public` albo `catholic`. |
| `lang` | nie | string | `pl` | `pl` albo `en`. |

\* Podaj `year` albo `date`.

## 4. Odpowiedź: rok, kalendarz państwowy

```
GET /api/v1/calendar?year=2027&calendar=public
```

```json
{
  "ok": true,
  "calendar": "public",
  "country": "pl",
  "year": 2027,
  "version": "2026.1",
  "updated": "2026-12-05",
  "validThrough": 2030,
  "legalBasis": "Ustawa z dnia 18 stycznia 1951 r. o dniach wolnych od pracy (Dz.U. z 2020 r. poz. 1920, z późn. zm.)",
  "days": [
    {
      "date": "2027-01-01",
      "id": "nowy-rok",
      "name": "Nowy Rok",
      "kind": "public",
      "workday": false,
      "legalBasis": "art. 1 pkt 1 lit. a"
    },
    {
      "date": "2027-03-28",
      "id": "wielkanoc",
      "name": "Wielkanoc",
      "kind": "public",
      "workday": false,
      "legalBasis": "art. 1 pkt 1 lit. c"
    }
  ],
  "credit": "Kalendarz: moeit.eu",
  "attribution": {
    "text": "Źródło: ustawa o dniach wolnych od pracy",
    "name": "Ustawa o dniach wolnych od pracy",
    "url": "https://api.sejm.gov.pl/eli/acts/DU/2020/1920"
  },
  "contact": "api@moeit.eu"
}
```

| Pole | Typ | Opis |
|---|---|---|
| `country` | string | Kraj danych: zawsze `pl` (tylko Polska). |
| `days[].date` | string | Data `RRRR-MM-DD`. |
| `days[].id` | string | Stabilny identyfikator reguły (np. `wigilia`). |
| `days[].name` | string | Nazwa w języku `lang`. |
| `days[].kind` | string | `public`. |
| `days[].workday` | boolean | Zawsze `false` — to dzień wolny. |
| `days[].legalBasis` | string | Podstawa prawna z ustawy. |
| `version` | string | Wersja reguł. |
| `updated` | string | Data ostatniego sprawdzenia reguł. |
| `validThrough` | number | Rok, do którego reguły są potwierdzone. |
| `attribution` | object | Źródło reguł (`text`, `name`, `url`) do pokazania przy wyniku. |

## 5. Odpowiedź: rok, kalendarz katolicki

```
GET /api/v1/calendar?year=2027&calendar=catholic
```

```json
{
  "ok": true,
  "calendar": "catholic",
  "country": "pl",
  "year": 2027,
  "version": "2026.2",
  "updated": "2026-12-06",
  "validThrough": 2100,
  "source": "General Roman Calendar",
  "days": [
    {
      "date": "2027-03-28",
      "id": "wielkanoc-k",
      "name": "Wielkanoc",
      "kind": "solemnity",
      "season": "easter",
      "color": "white",
      "colorLabel": "biały"
    }
  ],
  "credit": "Kalendarz liturgiczny: moeit.eu",
  "contact": "api@moeit.eu"
}
```

Dodatkowe pola: `season` (identyfikator okresu), `color` (identyfikator koloru)
i `colorLabel` (nazwa koloru w języku `lang`). Okresy: `advent`, `christmas`,
`ordinary`, `lent`, `triduum`, `easter`. Kolory: `violet`, `white`, `green`,
`red`.

## 6. Odpowiedź: jeden dzień

```
GET /api/v1/calendar?date=2027-01-01&calendar=public
```

```json
{
  "ok": true,
  "calendar": "public",
  "country": "pl",
  "date": "2027-01-01",
  "workday": false,
  "isHoliday": true,
  "holidays": [
    {
      "id": "nowy-rok",
      "name": "Nowy Rok",
      "kind": "public",
      "legalBasis": "art. 1 pkt 1 lit. a"
    }
  ],
  "version": "2026.1",
  "updated": "2026-12-05",
  "validThrough": 2030,
  "credit": "Kalendarz: moeit.eu",
  "contact": "api@moeit.eu"
}
```

Dla `calendar=catholic` odpowiedź zawiera `season`, `seasonLabel`, `color`,
`colorLabel` i tablicę `celebrations` (może być pusta, gdy danego dnia nie ma
wspomnienia w kalendarzu ogólnym). Każda odpowiedź zawiera też `attribution` ze
źródłem reguł — pokaż je przy wyniku razem z `credit`.

## 7. Skąd bierze się kalendarz

Kalendarz nie jest listą dat na kolejne lata. Jest zbiorem **reguł**:

| Typ reguły | Przykład |
|---|---|
| `fixed` | 25 grudnia — Boże Narodzenie |
| `easter` | Wielkanoc + 60 dni — Boże Ciało |
| `nthWeekday` | druga niedziela maja |
| `advent` | pierwsza niedziela Adwentu |

Wielkanoc liczy algorytm Meeus/Jones/Butcher, więc święta ruchome są poprawne
dla dowolnego roku. Reguły mają `since` / `until` (np. Trzech Króli od 2011,
Wigilia od 2025), a wyjątki jednoroczne trafiają do `overrides`.

To oznacza, że **nie aktualizujesz kalendarza co roku**. Ręcznej zmiany wymaga
tylko zmiana prawa. Przykład: Wigilia stała się dniem wolnym od 1 lutego 2025 r.
(ustawa z 6 grudnia 2024 r., Dz.U. 2024 poz. 1965) — u nas to jedna reguła z
`since: 2025`, a wszystkie strony korzystające z API widzą zmianę po odświeżeniu
cache.

Podstawa prawna: [ustawa o dniach wolnych od pracy](https://api.sejm.gov.pl/eli/acts/DU/2020/1920).
Kalendarz katolicki obejmuje kalendarz rzymski ogólny oraz proprecje polskie
(m.in. NMP Królowej Polski, św. Wojciecha, św. Stanisława, NMP Częstochowskiej).
Lokalne odpusty i święta patronalne parafii są danymi klienta, nie częścią API.

## 8. Błędy

| `error` | HTTP | `field` | Kiedy |
|---|---|---|---|
| `invalid_calendar` | 400 | `calendar` | Wartość inna niż `public` / `catholic`. |
| `invalid_year` | 400 | `year` / `date` | Rok poza zakresem 1900–2100. |
| `invalid_date` | 400 | `date` | Data nie ma formatu `RRRR-MM-DD`. |
| `unavailable` | 503 | `null` | Dane kalendarza są chwilowo niedostępne. |

## 9. Przykłady

### curl

```bash
curl "https://moeit.eu/api/v1/calendar?year=2027&calendar=public&lang=pl"
curl "https://moeit.eu/api/v1/calendar?date=2027-04-05&calendar=catholic&lang=pl"
```

### Node.js

```js
const params = new URLSearchParams({ year: '2027', calendar: 'public', lang: 'pl' });
const response = await fetch(`https://moeit.eu/api/v1/calendar?${params}`);
const data = await response.json();

if (!data.ok) {
  console.error(data.error, data.contact);
  process.exit(1);
}

for (const day of data.days) console.log(day.date, day.name);
```

### PHP

```php
$params = http_build_query(['year' => 2027, 'calendar' => 'public', 'lang' => 'pl']);
$data = json_decode(file_get_contents("https://moeit.eu/api/v1/calendar?$params"), true);

if (empty($data['ok'])) {
    echo $data['message'] ?? 'Nieznany błąd';
} else {
    foreach ($data['days'] as $day) {
        echo $day['date'] . ' ' . $day['name'] . "\n";
    }
}
```

### Python

```python
import requests

params = {"year": 2027, "calendar": "public", "lang": "pl"}
data = requests.get("https://moeit.eu/api/v1/calendar", params=params, timeout=5).json()

for day in data.get("days", []):
    print(day["date"], day["name"])
```

Pełne, uruchamialne wersje: [../examples/calendar/](../examples/calendar/).

## 10. Cache i wersjonowanie

- Odpowiedź 200 jest cache’owalna na 24 godziny.
- `version`, `updated` i `validThrough` pozwalają wykryć zmianę reguł.
- Wersja ścieżki: `/api/v1/…`. W obrębie wersji 1 dodajemy tylko pola dodatkowe.

## 11. Kontakt

Zapytania, zgłoszenia błędów i awarie: [api@moeit.eu](mailto:api@moeit.eu).
