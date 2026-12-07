/**
 * Przykład liczenia dni roboczych po stronie serwera (Node.js 18+).
 *
 * Wariant zalecany: dane pobierasz na serwerze, renderujesz po swojemu
 * i nie ładujesz żadnego JavaScriptu u odwiedzającego.
 *
 * Uruchomienie: node examples/workdays/node-server-side.mjs
 */

const API = process.env.WORKDAYS_API || 'https://moeit.eu/api/v1/workdays';

const LANG = 'pl';

/** Zwraca odpowiedź API albo null, gdy zapytanie się nie powiodło. */
async function getWorkdays(params, lang = LANG) {
  const query = new URLSearchParams({ ...params, lang });

  try {
    const response = await fetch(`${API}?${query}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });

    const data = await response.json();
    return data.ok ? data : null;
  } catch (error) {
    console.error('[workdays] API niedostępne:', error.message);
    return null;
  }
}

// Wariant 1: data po N dniach roboczych.
const later = await getWorkdays({ from: '2026-12-01', add: '5' });

if (later) {
  console.log(`2026-12-01 + 5 dni roboczych = ${later.date}`);
  if (later.skipped.length) console.log(`Pominięte: ${later.skipped.join(', ')}`);
} else {
  console.error('Nie udało się policzyć. Napisz: api@moeit.eu');
}

// Wariant 2: liczba dni roboczych między datami.
const count = await getWorkdays({ from: '2026-12-01', to: '2026-12-31' });

if (count) {
  console.log(`Dni robocze 2026-12-01…2026-12-31: ${count.workdays}`);
  if (count.holidays.length) console.log(`Święta: ${count.holidays.join(', ')}`);
  console.log(`\n${count.credit}`);
}
