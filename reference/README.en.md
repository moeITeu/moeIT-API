# Implementation excerpt

`coverage-core.js` is the calculation logic cut out of the public “Coverage &
Travel Time” API — no HTTP server, no postal code dataset, no I/O.
License: [CC BY 4.0](../LICENSE).

| Function | What it does |
|---|---|
| `normalizePostcode(value)` | `"37300"`, `"37-300"`, `"37 300"` → `"37-300"` (or `null`). |
| `parseRadius(value)` | Radius 1–200 km, 50 by default (or `null` when invalid). |
| `haversineKm(a, b)` | Straight-line distance in kilometres. |
| `tierFor(distanceKm, radiusKm)` | `local` / `standard` / `outside`. |
| `estimateMinutes(distanceKm)` | Travel time: × 1.3, 90 km/h, rounded to 5 minutes, minimum 5. |
| `districtFallback(points)` | Centre of the postal district and the error bound for a code outside the dataset. |
| `answer({ base, postcode, radiusKm, lang })` | An answer in the same shape the API returns. |

## Example: calculations on your own coordinates

```js
const coverage = require('./coverage-core');

const answer = coverage.answer({
  base: { lat: 50.24445, lon: 22.41016, place: 'Leżajsk', code: '37-300' },
  postcode: { lat: 50.56785, lon: 21.78652, place: 'Żupawa', code: '39-400' },
  radiusKm: 60,
  lang: 'en'
});

console.log(answer.message);          // "Within range — travel time approx. 50 min."
console.log(answer.eta.minutes);      // 50
console.log(answer.distanceKm);       // 57
```

## Example: a code outside the dataset

Street-level codes in the big cities (`00-001` Warsaw) and locker codes
(`00-950`) are not in GeoNames. Instead of an error, the API approximates the
position to the centre of the postal district and says how many kilometres the
result may differ.

```js
const districtPoints = [
  { code: '00-020', lat: 52.231, lon: 21.006, place: 'Warszawa' },
  { code: '00-028', lat: 52.229, lon: 21.012, place: 'Warszawa' }
];

const fallback = coverage.districtFallback(districtPoints);

const answer = coverage.answer({
  base: { lat: 50.24445, lon: 22.41016, place: 'Leżajsk', code: '37-300' },
  postcode: {
    lat: fallback.centre.lat,
    lon: fallback.centre.lon,
    code: '00-001',
    approximate: true,
    uncertaintyKm: fallback.uncertaintyKm,
    closestCode: fallback.closestCode
  },
  radiusKm: 60,
  lang: 'en'
});

console.log(answer.approximate);       // true
console.log(answer.uncertaintyKm);     // depends on the points in the district
console.log(answer.approximateFrom);   // "00-020"
```

## Calendar and business days

`calendar-core.js` is the rule logic from the “Calendar” and “Business Days”
APIs — no JSON files and no I/O. You pass the rules as an array.

| Function | What it does |
|---|---|
| `easterSunday(year)` | Easter date (Meeus/Jones/Butcher) for any year. |
| `adventStart(year)` | The first Sunday of Advent. |
| `nthWeekday(year, month, weekday, nth)` | The nth weekday of a month. |
| `ruleDate(rule, year)` | The date of one rule (`fixed`, `easter`, `nthWeekday`, `advent`). |
| `entriesForYear(rules, year)` | The year's entries with `since` / `until`, sorted. |
| `holidaySet(rules, year)` | A set of ISO holiday dates for the year. |
| `isWorkday(date, holidays)` | Mon–Fri that is not a holiday. |
| `addWorkdays(from, count, holidays)` | The date N business days later and the skipped days. |
| `countWorkdays(from, to, holidays)` | The number of business days and the holidays in the range. |
| `seasonFor(date)` | The liturgical season of a day. |

```js
const calendar = require('./calendar-core');

const rules = [
  { id: 'nowy-rok', type: 'fixed', month: 1, day: 1, kind: 'public', name: 'New Year' },
  { id: 'wielkanoc', type: 'easter', offsetDays: 0, kind: 'public', name: 'Easter' },
  { id: 'wigilia', type: 'fixed', month: 12, day: 24, since: 2025, kind: 'public', name: 'Christmas Eve' }
];

console.log(calendar.toISO(calendar.easterSunday(2027)));   // "2027-03-28"
console.log(calendar.entriesForYear(rules, 2024).length);   // 2 — no Christmas Eve
console.log(calendar.entriesForYear(rules, 2027).length);   // 3 — with Christmas Eve

const holidays = calendar.holidaySet(rules, 2026);
const result = calendar.addWorkdays(new Date(Date.UTC(2026, 11, 1)), 5, holidays);
console.log(calendar.toISO(result.date));                   // "2026-12-08"
```

The full public holiday ruleset lives in the API — this excerpt shows the
mechanics, it does not replace the data.

## Data

The coordinates in the examples come from the GeoNames dataset for Poland
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The public API
keeps that dataset up to date — the refresh date is in the `dataUpdated` field
of the response.

## Note

The public API is the authoritative version: current data, validation, limits
and error handling. The excerpt has the same maths, but no dataset and no HTTP
layer.
