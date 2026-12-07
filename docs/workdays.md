# API „Dni robocze” — dokumentacja

Wersja polska. [English version](workdays.en.md).
Wspólne zasady (nagłówki, CORS, błędy, prywatność, kredyt): [common.md](common.md).

## 1. Adres

```
GET https://moeit.eu/api/v1/workdays
```

Liczy dni robocze: albo datę po N dniach roboczych, albo liczbę dni roboczych
między dwiema datami. Weekendy i święta państwowe są pomijane.

> **Zakres: Polska.** Dni wolne to polskie weekendy i polskie święta państwowe.
> Inne kraje nie są obsługiwane — w każdej odpowiedzi `country` ma wartość `pl`.

## 2. Tryby

| Zapytanie | Co zwraca |
|---|---|
| `?from=2026-12-01&add=5` | datę po 5 dniach roboczych od 1 grudnia 2026 |
| `?from=2026-12-01&to=2026-12-31` | liczbę dni roboczych w grudniu 2026 |

Podaj `add` albo `to` — nie oba naraz. `add` może być ujemne (cofanie w czasie).

## 3. Parametry

| Parametr | Wymagany | Typ | Opis |
|---|---|---|---|
| `from` | tak | string | Data początkowa `RRRR-MM-DD`. |
| `add` | tak* | liczba całkowita | Liczba dni roboczych, od −3650 do 3650. |
| `to` | tak* | string | Data końcowa `RRRR-MM-DD`. |
| `lang` | nie | string | `pl` (domyślnie) albo `en`. |

\* Podaj `add` albo `to`.

Zakres daty końcowej w trybie `to` to najwyżej 10 lat. Daty muszą mieścić się
między 1900 a 2100 rokiem.

## 4. Odpowiedź: data po N dniach

```
GET /api/v1/workdays?from=2026-12-01&add=5
```

```json
{
  "ok": true,
  "country": "pl",
  "from": "2026-12-01",
  "add": 5,
  "date": "2026-12-08",
  "skipped": ["2026-12-05", "2026-12-06"],
  "skippedCount": 2,
  "version": "2026.1",
  "updated": "2026-12-05",
  "validThrough": 2030,
  "legalBasis": "Ustawa z dnia 18 stycznia 1951 r. o dniach wolnych od pracy (Dz.U. z 2020 r. poz. 1920, z późn. zm.)",
  "credit": "Dni robocze: moeit.eu",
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
| `from` | string | Data początkowa. |
| `add` | number | Liczba dni roboczych z zapytania. |
| `date` | string | Wynikowa data. |
| `skipped` | string[] | Pominięte dni (weekendy i święta), maks. 50. |
| `skippedCount` | number | Łączna liczba pominiętych dni. |

## 5. Odpowiedź: liczba dni między datami

```
GET /api/v1/workdays?from=2026-12-01&to=2026-12-31
```

```json
{
  "ok": true,
  "country": "pl",
  "from": "2026-12-01",
  "to": "2026-12-31",
  "workdays": 21,
  "holidays": ["2026-12-24", "2026-12-25", "2026-12-26"],
  "version": "2026.1",
  "updated": "2026-12-05",
  "validThrough": 2030,
  "legalBasis": "Ustawa z dnia 18 stycznia 1951 r. o dniach wolnych od pracy (Dz.U. z 2020 r. poz. 1920, z późn. zm.)",
  "credit": "Dni robocze: moeit.eu",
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
| `workdays` | number | Liczba dni roboczych w zakresie (włącznie z obiema datami). |
| `holidays` | string[] | Święta państwowe w zakresie, maks. 50. |

## 6. Co liczy się jako dzień roboczy

Dzień roboczy to poniedziałek–piątek, który nie jest świętem państwowym.
Soboty i niedziele są pomijane. Święta bierzemy z tego samego zestawu reguł co
`/api/v1/calendar?calendar=public` — łącznie z Wigilią od 2025 roku.

Dni wolne wynikające z indywidualnego grafiku (np. dodatkowy dzień wolny
w firmie) nie są uwzględniane. Jeśli ich potrzebujesz, odejmij je po swojej
stronie.

Każda odpowiedź zawiera `attribution` ze źródłem reguł świąt — pokaż je przy
wyniku razem z `credit`.

## 7. Błędy

| `error` | HTTP | `field` | Kiedy |
|---|---|---|---|
| `invalid_date` | 400 | `from` / `to` | Data nie ma formatu `RRRR-MM-DD`. |
| `invalid_year` | 400 | `from` / `to` | Rok poza zakresem 1900–2100. |
| `invalid_add` | 400 | `add` | Liczba dni poza zakresem −3650…3650. |
| `invalid_range` | 400 | `to` / `null` | Zakres odwrócony, dłuższy niż 10 lat albo podano `add` i `to` naraz. |
| `missing_parameter` | 400 | `null` | Brak `add` i `to`. |
| `unavailable` | 503 | `null` | Dane kalendarza są chwilowo niedostępne. |

## 8. Przykłady

### curl

```bash
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&add=5&lang=pl"
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&to=2026-12-31&lang=pl"
```

### Node.js

```js
const params = new URLSearchParams({ from: '2026-12-01', add: '5', lang: 'pl' });
const response = await fetch(`https://moeit.eu/api/v1/workdays?${params}`);
const data = await response.json();

if (!data.ok) {
  console.error(data.error, data.contact);
  process.exit(1);
}

console.log(`Nowa data: ${data.date}`);
```

### PHP

```php
$params = http_build_query(['from' => '2026-12-01', 'add' => 5, 'lang' => 'pl']);
$data = json_decode(file_get_contents("https://moeit.eu/api/v1/workdays?$params"), true);

if (empty($data['ok'])) {
    echo $data['message'] ?? 'Nieznany błąd';
} else {
    echo "Nowa data: " . $data['date'];
}
```

### Python

```python
import requests

params = {"from": "2026-12-01", "add": 5, "lang": "pl"}
data = requests.get("https://moeit.eu/api/v1/workdays", params=params, timeout=5).json()

print("Nowa data:", data.get("date"))
```

Pełne, uruchamialne wersje: [../examples/workdays/](../examples/workdays/).

## 9. Cache i wersjonowanie

- Odpowiedź 200 jest cache’owalna na 24 godziny.
- `version`, `updated` i `validThrough` opisują zestaw reguł świąt.
- Wersja ścieżki: `/api/v1/…`. W obrębie wersji 1 dodajemy tylko pola dodatkowe.

## 10. Kontakt

Zapytania, zgłoszenia błędów i awarie: [api@moeit.eu](mailto:api@moeit.eu).
