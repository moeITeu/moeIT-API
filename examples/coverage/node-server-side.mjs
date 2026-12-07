/**
 * PrzykÅ‚ad pobierania danych po stronie serwera (Node.js 18+).
 *
 * Wariant zalecany: dane pobierasz na serwerze, renderujesz po swojemu
 * i nie Å‚adujesz Å¼adnego JavaScriptu u odwiedzajÄ…cego.
 *
 * Uruchomienie: node examples/coverage/node-server-side.mjs
 */

const API = process.env.COVERAGE_API || 'https://moeit.eu/api/v1/coverage';

const BASE = '37-300';
const RADIUS = '60';
const LANG = 'pl';

/** Zwraca odpowiedÅº API albo null, gdy zapytanie siÄ™ nie powiodÅ‚o. */
async function getCoverage(postcode, { base = BASE, radius = RADIUS, lang = LANG } = {}) {
  const params = new URLSearchParams({ base, postcode, radius, lang });

  try {
    const response = await fetch(`${API}?${params}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });

    const data = await response.json();
    return data.ok ? data : null;
  } catch (error) {
    console.error('[coverage] API niedostÄ™pne:', error.message);
    return null;
  }
}

/** Prosty renderer â€” w produkcji uÅ¼yj wÅ‚asnego szablonu. */
function renderCoverage(data) {
  if (!data) {
    return `
      <div class="coverage-result coverage-result--error">
        <p>Nie udaÅ‚o siÄ™ sprawdziÄ‡ zasiÄ™gu. Napisz: <a href="mailto:${'api@moeit.eu'}">api@moeit.eu</a></p>
      </div>`;
  }

  const eta = data.eta
    ? `Szacowany dojazd: ok. ${data.eta.minutes} min.`
    : 'Ten adres jest poza zasiÄ™giem.';

  return `
    <div class="coverage-result">
      <p class="coverage-result__message">${data.message}</p>
      <p class="coverage-result__route">${data.basePlace} â†’ ${data.postcodePlace}</p>
      <p class="coverage-result__eta">${eta}</p>
      <p class="coverage-result__note">Szacunek na podstawie odlegÅ‚oÅ›ci w linii prostej. Rzeczywisty czas zaleÅ¼y od drogi.</p>
      <p class="coverage-result__credit"><a href="https://moeit.eu/coverage">${data.credit}</a></p>
      <p class="coverage-result__attribution">${data.attribution.text}</p>
    </div>`;
}

const data = await getCoverage('39-400');

console.log(renderCoverage(data));
console.log('\n--- surowe dane ---');
console.log(JSON.stringify(data, null, 2));
