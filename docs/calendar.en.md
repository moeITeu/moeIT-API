# Calendar API — documentation

English version. [Wersja polska](calendar.md).
Shared rules (headers, CORS, errors, privacy, credit): [common.en.md](common.en.md).

## 1. Endpoint

```
GET https://moeit.eu/api/v1/calendar
```

No key, no sign-up. The response is JSON in the `lang` language.

> **Scope: Poland.** Public holidays come from Polish law, and the liturgical
> calendar is the Roman Catholic calendar used in Poland. Other countries are
> not supported — every response has `country` set to `pl`.

## 2. Modes

| Request | What it returns |
|---|---|
| `?year=2027&calendar=public` | all public holidays in 2027 |
| `?year=2027&calendar=catholic` | the liturgical calendar for 2027 |
| `?date=2027-04-05&calendar=public` | one day: whether it is a day off and which holiday |
| `?date=2027-04-05&calendar=catholic` | one day: season, colour, celebrations |

`calendar` defaults to `public`. When you pass `date`, the year comes from the
date — `year` is not needed then.

## 3. Parameters

| Parameter | Required | Type | Default | Description |
|---|---|---|---|---|
| `year` | yes* | integer | — | Year in the 1900–2100 range. |
| `date` | yes* | string | — | Date `YYYY-MM-DD`. Replaces `year`. |
| `calendar` | no | string | `public` | `public` or `catholic`. |
| `lang` | no | string | `pl` | `pl` or `en`. |

\* Provide `year` or `date`.

## 4. Response: year, public calendar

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
      "name": "New Year's Day",
      "kind": "public",
      "workday": false,
      "legalBasis": "art. 1 pkt 1 lit. a"
    },
    {
      "date": "2027-03-28",
      "id": "wielkanoc",
      "name": "Easter Sunday",
      "kind": "public",
      "workday": false,
      "legalBasis": "art. 1 pkt 1 lit. c"
    }
  ],
  "credit": "Calendar: moeit.eu",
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
| `days[].date` | string | Date `YYYY-MM-DD`. |
| `days[].id` | string | Stable rule identifier (e.g. `wigilia`). |
| `days[].name` | string | Name in the `lang` language. |
| `days[].kind` | string | `public`. |
| `days[].workday` | boolean | Always `false` — it is a day off. |
| `days[].legalBasis` | string | Legal basis from the Act. |
| `version` | string | Ruleset version. |
| `updated` | string | Date the rules were last reviewed. |
| `validThrough` | number | Year through which the rules are confirmed. |
| `attribution` | object | Source of the rules (`text`, `name`, `url`) to show next to the result. |

## 5. Response: year, Catholic calendar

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
      "name": "Easter Sunday",
      "kind": "solemnity",
      "season": "easter",
      "color": "white",
      "colorLabel": "white"
    }
  ],
  "credit": "Liturgical calendar: moeit.eu",
  "contact": "api@moeit.eu"
}
```

Extra fields: `season` (season identifier), `color` (colour identifier) and
`colorLabel` (colour name in the `lang` language). Seasons: `advent`,
`christmas`, `ordinary`, `lent`, `triduum`, `easter`. Colours: `violet`,
`white`, `green`, `red`.

## 6. Response: one day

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
      "name": "New Year's Day",
      "kind": "public",
      "legalBasis": "art. 1 pkt 1 lit. a"
    }
  ],
  "version": "2026.1",
  "updated": "2026-12-05",
  "validThrough": 2030,
  "credit": "Calendar: moeit.eu",
  "contact": "api@moeit.eu"
}
```

For `calendar=catholic` the response contains `season`, `seasonLabel`, `color`,
`colorLabel` and a `celebrations` array (it may be empty when the day has no
celebration in the General Roman Calendar). Every response also contains
`attribution` with the source of the rules — show it next to the result together
with `credit`.

## 7. Where the calendar comes from

The calendar is not a list of dates for the coming years. It is a set of
**rules**:

| Rule type | Example |
|---|---|
| `fixed` | 25 December — Christmas |
| `easter` | Easter + 60 days — Corpus Christi |
| `nthWeekday` | the second Sunday of May |
| `advent` | the first Sunday of Advent |

Easter is computed with the Meeus/Jones/Butcher algorithm, so movable feasts are
correct for any year. Rules carry `since` / `until` (e.g. Epiphany since 2011,
Christmas Eve since 2025), and one-off exceptions go into `overrides`.

That means **you do not update the calendar every year**. Only a change in the
law needs a manual edit. Example: Christmas Eve became a public holiday on
1 February 2025 (Act of 6 December 2024, Dz.U. 2024 item 1965) — here it is one
rule with `since: 2025`, and every site using the API sees the change after its
cache refreshes.

Legal basis: [the Act on non-working days](https://api.sejm.gov.pl/eli/acts/DU/2020/1920).
The Catholic calendar covers the General Roman Calendar plus Polish propers
(including Our Lady Queen of Poland, St Adalbert, St Stanislaus and Our Lady of
Częstochowa). Local parish feasts and patronal days are client data, not part of
the API.

## 8. Errors

| `error` | HTTP | `field` | When |
|---|---|---|---|
| `invalid_calendar` | 400 | `calendar` | A value other than `public` / `catholic`. |
| `invalid_year` | 400 | `year` / `date` | Year outside 1900–2100. |
| `invalid_date` | 400 | `date` | The date does not match `YYYY-MM-DD`. |
| `unavailable` | 503 | `null` | The calendar data is temporarily unavailable. |

## 9. Examples

### curl

```bash
curl "https://moeit.eu/api/v1/calendar?year=2027&calendar=public&lang=en"
curl "https://moeit.eu/api/v1/calendar?date=2027-04-05&calendar=catholic&lang=en"
```

### Node.js

```js
const params = new URLSearchParams({ year: '2027', calendar: 'public', lang: 'en' });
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
$params = http_build_query(['year' => 2027, 'calendar' => 'public', 'lang' => 'en']);
$data = json_decode(file_get_contents("https://moeit.eu/api/v1/calendar?$params"), true);

if (empty($data['ok'])) {
    echo $data['message'] ?? 'Unknown error';
} else {
    foreach ($data['days'] as $day) {
        echo $day['date'] . ' ' . $day['name'] . "\n";
    }
}
```

### Python

```python
import requests

params = {"year": 2027, "calendar": "public", "lang": "en"}
data = requests.get("https://moeit.eu/api/v1/calendar", params=params, timeout=5).json()

for day in data.get("days", []):
    print(day["date"], day["name"])
```

Runnable versions: [../examples/calendar/](../examples/calendar/).

## 10. Cache and versioning

- A 200 response is cacheable for 24 hours.
- `version`, `updated` and `validThrough` let you detect a ruleset change.
- Path version: `/api/v1/…`. Within version 1 we only add fields.

## 11. Contact

Questions, bug reports and outages: [api@moeit.eu](mailto:api@moeit.eu).
