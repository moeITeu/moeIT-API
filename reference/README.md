# Wycinek implementacji

`coverage-core.js` to logika obliczeń wycięta z publicznego API „Zasięg i dojazd”
— bez serwera HTTP, bez bazy kodów i bez I/O. Licencja: [CC BY 4.0](../LICENSE).

| Funkcja | Do czego |
|---|---|
| `normalizePostcode(value)` | `"37300"`, `"37-300"`, `"37 300"` → `"37-300"` (albo `null`). |
| `parseRadius(value)` | Promień 1–200 km, domyślnie 50 (albo `null`, gdy błędny). |
| `haversineKm(a, b)` | Odległość w linii prostej w kilometrach. |
| `tierFor(distanceKm, radiusKm)` | `local` / `standard` / `outside`. |
| `estimateMinutes(distanceKm)` | Czas dojazdu: × 1,3, 90 km/h, zaokrąglenie do 5 minut, minimum 5. |
| `districtFallback(points)` | Środek okręgu pocztowego i granica błędu dla kodu spoza bazy. |
| `answer({ base, postcode, radiusKm, lang })` | Odpowiedź w tym samym kształcie, co zwraca API. |

## Przykład: obliczenia na własnych współrzędnych

```js
const coverage = require('./coverage-core');

const answer = coverage.answer({
  base: { lat: 50.24445, lon: 22.41016, place: 'Leżajsk', code: '37-300' },
  postcode: { lat: 50.56785, lon: 21.78652, place: 'Żupawa', code: '39-400' },
  radiusKm: 60,
  lang: 'pl'
});

console.log(answer.message);          // "Adres jest w zasięgu — dojazd w ok. 50 min."
console.log(answer.eta.minutes);      // 50
console.log(answer.distanceKm);       // 57
```

## Przykład: kod spoza bazy

Kodów ulicznych w dużych miastach (`00-001` Warszawa) i kodów skrytek (`00-950`)
nie ma w GeoNames. Zamiast błędu API przybliża położenie do środka okręgu
pocztowego i mówi wprost, o ile wynik może się różnić.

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
  lang: 'pl'
});

console.log(answer.approximate);       // true
console.log(answer.uncertaintyKm);     // zależy od punktów w okręgu
console.log(answer.approximateFrom);   // "00-020"
```

## Kalendarz i dni robocze

`calendar-core.js` to logika reguł z API „Kalendarz” i „Dni robocze” — bez
plików JSON i bez I/O. Reguły przekazujesz jako tablicę.

| Funkcja | Do czego |
|---|---|
| `easterSunday(year)` | Data Wielkanocy (Meeus/Jones/Butcher) dla dowolnego roku. |
| `adventStart(year)` | Pierwsza niedziela Adwentu. |
| `nthWeekday(year, month, weekday, nth)` | N-ty dzień tygodnia w miesiącu. |
| `ruleDate(rule, year)` | Data z jednej reguły (`fixed`, `easter`, `nthWeekday`, `advent`). |
| `entriesForYear(rules, year)` | Wpisy roku z `since` / `until`, posortowane. |
| `holidaySet(rules, year)` | Zbiór dat ISO świąt w roku. |
| `isWorkday(date, holidays)` | Pon–pt, który nie jest świętem. |
| `addWorkdays(from, count, holidays)` | Data po N dniach roboczych i pominięte dni. |
| `countWorkdays(from, to, holidays)` | Liczba dni roboczych i święta w zakresie. |
| `seasonFor(date)` | Okres liturgiczny danego dnia. |

```js
const calendar = require('./calendar-core');

const rules = [
  { id: 'nowy-rok', type: 'fixed', month: 1, day: 1, kind: 'public', name: 'Nowy Rok' },
  { id: 'wielkanoc', type: 'easter', offsetDays: 0, kind: 'public', name: 'Wielkanoc' },
  { id: 'wigilia', type: 'fixed', month: 12, day: 24, since: 2025, kind: 'public', name: 'Wigilia' }
];

console.log(calendar.toISO(calendar.easterSunday(2027)));   // "2027-03-28"
console.log(calendar.entriesForYear(rules, 2024).length);   // 2 — bez Wigilii
console.log(calendar.entriesForYear(rules, 2027).length);   // 3 — z Wigilią

const holidays = calendar.holidaySet(rules, 2026);
const result = calendar.addWorkdays(new Date(Date.UTC(2026, 11, 1)), 5, holidays);
console.log(calendar.toISO(result.date));                   // "2026-12-08"
```

Pełny zestaw reguł świąt państwowych jest w API — wycinek pokazuje mechanikę,
nie zastępuje danych.

## Dane

Współrzędne w przykładach pochodzą z bazy GeoNames dla Polski
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Publiczne API
utrzymuje tę bazę i aktualizuje ją regularnie — data aktualizacji jest w polu
`dataUpdated` odpowiedzi.

## Uwaga

Publiczne API jest wersją autorytatywną: ma aktualne dane, walidację, limity
i obsługę błędów. Wycinek ma tę samą matematykę, ale nie zawiera bazy kodów
ani warstwy HTTP.
