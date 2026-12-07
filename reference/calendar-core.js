/**
 * Kalendarz — wycinek implementacji.
 *
 * Logika wycięta z publicznego API „Kalendarz” i „Dni robocze”: bez serwera
 * HTTP, bez plików JSON i bez I/O. Reguły przekazujesz jako tablicę.
 * Licencja: CC BY 4.0 (patrz ../LICENSE).
 *
 * Reguła to obiekt:
 *   { id, type: 'fixed'|'easter'|'nthWeekday'|'advent',
 *     month, day, offsetDays, weekday, nth, since, until, kind, name }
 *
 * `type: 'fixed'`       — stała data (month, day)
 * `type: 'easter'`      — Wielkanoc + offsetDays
 * `type: 'nthWeekday'`  — n-ty weekday miesiąca (month, weekday 0=nd, nth)
 * `type: 'advent'`      — pierwsza niedziela Adwentu
 */

'use strict';

const DAY_MS = 86400000;

function pad2(value) {
  return String(value).padStart(2, '0');
}

function toISO(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function addDays(date, days) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Wielkanoc (Meeus/Jones/Butcher) — poprawna dla każdego roku gregoriańskiego. */
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

/** Pierwsza niedziela Adwentu: czwarta niedziela przed 25 grudnia. */
function adventStart(year) {
  let date = addDays(new Date(Date.UTC(year, 11, 25)), -1);
  while (date.getUTCDay() !== 0) date = addDays(date, -1);
  return addDays(date, -21);
}

function nthWeekday(year, month, weekday, nth) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(year, month - 1, 1 + offset + (nth - 1) * 7));
}

function ruleDate(rule, year, easter = easterSunday(year)) {
  switch (rule.type) {
    case 'fixed':
      return new Date(Date.UTC(year, rule.month - 1, rule.day));
    case 'easter':
      return addDays(easter, rule.offsetDays || 0);
    case 'nthWeekday':
      return nthWeekday(year, rule.month, rule.weekday, rule.nth);
    case 'advent':
      return adventStart(year);
    default:
      return null;
  }
}

/** Reguły obowiązujące w danym roku (z uwzględnieniem since/until). */
function rulesForYear(rules, year) {
  return rules.filter((rule) => {
    if (rule.since && year < rule.since) return false;
    if (rule.until && year > rule.until) return false;
    return true;
  });
}

/** Wszystkie wpisy roku, posortowane po dacie. */
function entriesForYear(rules, year) {
  const easter = easterSunday(year);

  return rulesForYear(rules, year)
    .map((rule) => {
      const date = ruleDate(rule, year, easter);
      if (!date || date.getUTCFullYear() !== year) return null;
      return { date: toISO(date), id: rule.id, name: rule.name, kind: rule.kind };
    })
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function holidaySet(rules, year) {
  return new Set(entriesForYear(rules, year).map((entry) => entry.date));
}

/** Dzień roboczy: pon–pt, który nie jest świętem. */
function isWorkday(date, holidays) {
  const day = date.getUTCDay();
  if (day === 0 || day === 6) return false;
  return !holidays.has(toISO(date));
}

/**
 * Data po `count` dniach roboczych. `holidays` to zbiór dat ISO na dany rok —
 * przy przejściu przez sylwestra zbuduj zbiór dla obu lat.
 */
function addWorkdays(from, count, holidays) {
  const step = count >= 0 ? 1 : -1;
  let remaining = Math.abs(count);
  let date = new Date(from.getTime());
  const skipped = [];

  while (remaining > 0) {
    date = addDays(date, step);
    if (isWorkday(date, holidays)) remaining -= 1;
    else skipped.push(toISO(date));
  }

  return { date, skipped };
}

/** Liczba dni roboczych między datami (włącznie) i święta w zakresie. */
function countWorkdays(from, to, holidays) {
  let workdays = 0;
  const found = [];
  let date = new Date(from.getTime());

  while (date <= to) {
    if (isWorkday(date, holidays)) workdays += 1;
    else if (holidays.has(toISO(date))) found.push(toISO(date));
    date = addDays(date, 1);
  }

  return { workdays, holidays: found };
}

/** Chrzest Pański: niedziela po 6 stycznia (albo poniedziałek, gdy 6 I to niedziela). */
function baptismOfTheLord(year) {
  const epiphany = new Date(Date.UTC(year, 0, 6));
  if (epiphany.getUTCDay() === 0) return addDays(epiphany, 1);
  let sunday = addDays(epiphany, 1);
  while (sunday.getUTCDay() !== 0) sunday = addDays(sunday, 1);
  return sunday;
}

function seasonFor(date) {
  const year = date.getUTCFullYear();
  const easter = easterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const holyThursday = addDays(easter, -3);
  const pentecost = addDays(easter, 49);
  const advent = adventStart(year);
  const christmas = new Date(Date.UTC(year, 11, 25));
  const baptism = baptismOfTheLord(year);

  if (date >= christmas || date <= baptism) return 'christmas';
  if (date >= advent) return 'advent';
  if (date >= ashWednesday && date < holyThursday) return 'lent';
  if (date >= holyThursday && date < easter) return 'triduum';
  if (date >= easter && date <= pentecost) return 'easter';
  return 'ordinary';
}

module.exports = {
  DAY_MS,
  toISO,
  addDays,
  easterSunday,
  adventStart,
  baptismOfTheLord,
  nthWeekday,
  ruleDate,
  rulesForYear,
  entriesForYear,
  holidaySet,
  isWorkday,
  addWorkdays,
  countWorkdays,
  seasonFor
};
