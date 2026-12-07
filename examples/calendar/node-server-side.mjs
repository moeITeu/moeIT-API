/**
 * Przykład pobierania kalendarza po stronie serwera (Node.js 18+).
 *
 * Wariant zalecany: dane pobierasz na serwerze, renderujesz po swojemu
 * i nie ładujesz żadnego JavaScriptu u odwiedzającego.
 *
 * Uruchomienie: node examples/calendar/node-server-side.mjs
 */

const API = process.env.CALENDAR_API || 'https://moeit.eu/api/v1/calendar';

const YEAR = 2027;
const LANG = 'pl';

/** Zwraca odpowiedź API albo null, gdy zapytanie się nie powiodło. */
async function getCalendar({ year, date, calendar = 'public', lang = LANG } = {}) {
  const params = new URLSearchParams({ calendar, lang });
  if (date) params.set('date', date);
  else params.set('year', String(year));

  try {
    const response = await fetch(`${API}?${params}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });

    const data = await response.json();
    return data.ok ? data : null;
  } catch (error) {
    console.error('[calendar] API niedostępne:', error.message);
    return null;
  }
}

const data = await getCalendar({ year: YEAR });

if (!data) {
  console.error('Nie udało się pobrać kalendarza. Napisz: api@moeit.eu');
  process.exit(1);
}

console.log(`Święta państwowe ${data.year} (${data.days.length}):`);
for (const day of data.days) {
  console.log(`  ${day.date}  ${day.name}`);
}
console.log(`\n${data.credit}`);
