# Business Days API — documentation

English version. [Wersja polska](workdays.md).
Shared rules (headers, CORS, errors, privacy, credit): [common.en.md](common.en.md).

## 1. Endpoint

```
GET https://moeit.eu/api/v1/workdays
```

It counts business days: either the date N business days later, or the number of
business days between two dates. Weekends and public holidays are skipped.

> **Scope: Poland.** Days off are Polish weekends and Polish public holidays.
> Other countries are not supported — every response has `country` set to `pl`.

## 2. Modes

| Request | What it returns |
|---|---|
| `?from=2026-12-01&add=5` | the date 5 business days after 1 December 2026 |
| `?from=2026-12-01&to=2026-12-31` | the number of business days in December 2026 |

Provide `add` or `to` — not both. `add` may be negative (moving back in time).

## 3. Parameters

| Parameter | Required | Type | Description |
|---|---|---|---|
| `from` | yes | string | Start date `YYYY-MM-DD`. |
| `add` | yes* | integer | Number of business days, from −3650 to 3650. |
| `to` | yes* | string | End date `YYYY-MM-DD`. |
| `lang` | no | string | `pl` (default) or `en`. |

\* Provide `add` or `to`.

In `to` mode the end date may be at most 10 years away. Dates must fall between
1900 and 2100.

## 4. Response: the date N days later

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
  "credit": "Business days: moeit.eu",
  "attribution": {
    "text": "Source: the Act on non-working days",
    "name": "Act on non-working days",
    "url": "https://api.sejm.gov.pl/eli/acts/DU/2020/1920"
  },
  "contact": "api@moeit.eu"
}
```

| Field | Type | Description |
|---|---|---|
| `country` | string | Country of the data: always `pl` (Poland only). |
| `from` | string | Start date. |
| `add` | number | The number of business days from the request. |
| `date` | string | The resulting date. |
| `skipped` | string[] | Skipped days (weekends and holidays), at most 50. |
| `skippedCount` | number | Total number of skipped days. |

## 5. Response: the count between two dates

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
  "credit": "Business days: moeit.eu",
  "attribution": {
    "text": "Source: the Act on non-working days",
    "name": "Act on non-working days",
    "url": "https://api.sejm.gov.pl/eli/acts/DU/2020/1920"
  },
  "contact": "api@moeit.eu"
}
```

| Field | Type | Description |
|---|---|---|
| `country` | string | Country of the data: always `pl` (Poland only). |
| `workdays` | number | The number of business days in the range (both dates inclusive). |
| `holidays` | string[] | Public holidays in the range, at most 50. |

## 6. What counts as a business day

A business day is Monday–Friday that is not a public holiday. Saturdays and
Sundays are skipped. Holidays come from the same ruleset as
`/api/v1/calendar?calendar=public` — including Christmas Eve from 2025 on.

Days off that come from a company schedule (for example an extra day off) are not
included. If you need them, subtract them on your side.

Every response contains `attribution` with the source of the holiday rules —
show it next to the result together with `credit`.

## 7. Errors

| `error` | HTTP | `field` | When |
|---|---|---|---|
| `invalid_date` | 400 | `from` / `to` | The date does not match `YYYY-MM-DD`. |
| `invalid_year` | 400 | `from` / `to` | Year outside 1900–2100. |
| `invalid_add` | 400 | `add` | Number of days outside −3650…3650. |
| `invalid_range` | 400 | `to` / `null` | Reversed range, longer than 10 years, or both `add` and `to`. |
| `missing_parameter` | 400 | `null` | Neither `add` nor `to` was provided. |
| `unavailable` | 503 | `null` | The calendar data is temporarily unavailable. |

## 8. Examples

### curl

```bash
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&add=5&lang=en"
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&to=2026-12-31&lang=en"
```

### Node.js

```js
const params = new URLSearchParams({ from: '2026-12-01', add: '5', lang: 'en' });
const response = await fetch(`https://moeit.eu/api/v1/workdays?${params}`);
const data = await response.json();

if (!data.ok) {
  console.error(data.error, data.contact);
  process.exit(1);
}

console.log(`New date: ${data.date}`);
```

### PHP

```php
$params = http_build_query(['from' => '2026-12-01', 'add' => 5, 'lang' => 'en']);
$data = json_decode(file_get_contents("https://moeit.eu/api/v1/workdays?$params"), true);

if (empty($data['ok'])) {
    echo $data['message'] ?? 'Unknown error';
} else {
    echo "New date: " . $data['date'];
}
```

### Python

```python
import requests

params = {"from": "2026-12-01", "add": 5, "lang": "en"}
data = requests.get("https://moeit.eu/api/v1/workdays", params=params, timeout=5).json()

print("New date:", data.get("date"))
```

Runnable versions: [../examples/workdays/](../examples/workdays/).

## 9. Cache and versioning

- A 200 response is cacheable for 24 hours.
- `version`, `updated` and `validThrough` describe the holiday ruleset.
- Path version: `/api/v1/…`. Within version 1 we only add fields.

## 10. Contact

Questions, bug reports and outages: [api@moeit.eu](mailto:api@moeit.eu).
