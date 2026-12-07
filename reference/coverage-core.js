/**
 * moeIT — API „Zasięg i dojazd”, wycinek implementacji.
 *
 * Ten plik to logika obliczeń wycięta z publicznego API, bez serwera HTTP,
 * bez bazy kodów i bez I/O. Możesz go użyć samodzielnie:
 *
 *   const coverage = require('./coverage-core');
 *
 *   const answer = coverage.answer({
 *     base: { lat: 50.24445, lon: 22.41016, place: 'Leżajsk' },
 *     postcode: { lat: 50.56785, lon: 21.78652, place: 'Żupawa' },
 *     radiusKm: 60,
 *     lang: 'pl'
 *   });
 *
 * Jeśli kodu nie ma w Twoim zbiorze współrzędnych, użyj `districtFallback()`
 * — zwraca środek okręgu pocztowego wraz z granicą błędu.
 *
 * Licencja: CC BY 4.0 (patrz ../LICENSE). Kod publicznego API jest częścią
 * usługi moeIT i działa na danych GeoNames (CC BY 4.0).
 */
'use strict';

const SPEED_KMH = 90;
const ROAD_FACTOR = 1.3;
const ROUNDING_MINUTES = 5;
const MIN_ETA_MINUTES = 5;
const DEFAULT_RADIUS_KM = 50;
const MAX_RADIUS_KM = 200;
const EARTH_RADIUS_KM = 6371;

const API_CONTACT = 'api@moeit.eu';
const CREDIT = { pl: 'Dojazd: moeit.eu', en: 'Coverage: moeit.eu' };

/** Przyjmuje "37300", "37-300", "37 300" i zwraca "37-300" (albo null). */
function normalizePostcode(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/\s+/g, '');
  const match = cleaned.match(/^(\d{2})-?(\d{3})$/);
  return match ? `${match[1]}-${match[2]}` : null;
}

/** Zwraca poprawny promień w km, wartość domyślną albo null. */
function parseRadius(value) {
  if (value === undefined || value === null || value === '') return DEFAULT_RADIUS_KM;
  const radius = Number(value);
  if (!Number.isFinite(radius) || !Number.isInteger(radius)) return null;
  if (radius < 1 || radius > MAX_RADIUS_KM) return null;
  return radius;
}

function toRad(value) {
  return (value * Math.PI) / 180;
}

/** Odległość w linii prostej (haversine) w kilometrach. */
function haversineKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Próg: local (do połowy promienia), standard (do promienia), outside. */
function tierFor(distanceKm, radiusKm) {
  if (distanceKm > radiusKm) return 'outside';
  if (distanceKm <= radiusKm / 2) return 'local';
  return 'standard';
}

/** Czas dojazdu: droga × 1,3, 90 km/h, zaokrąglenie do 5 minut, minimum 5. */
function estimateMinutes(distanceKm) {
  const roadKm = distanceKm * ROAD_FACTOR;
  const raw = (roadKm / SPEED_KMH) * 60;
  const rounded = Math.round(raw / ROUNDING_MINUTES) * ROUNDING_MINUTES;
  return Math.max(MIN_ETA_MINUTES, rounded);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function percentile(values, ratio) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * ratio))];
}

/**
 * Środek okręgu pocztowego (pierwsze dwie cyfry kodu) oraz granica błędu.
 *
 * GeoNames nie zawiera każdego kodu, który w Polsce naprawdę działa — brakuje
 * kodów ulicznych w dużych miastach i kodów skrytek. Zamiast zwracać błąd dla
 * takiego kodu, API przybliża jego położenie do środka okręgu i mówi wprost,
 * o ile wynik może się różnić.
 *
 * @param {{lat:number, lon:number, code?:string, place?:string}[]} points
 *        wszystkie znane punkty danego okręgu
 */
function districtFallback(points) {
  if (!points || !points.length) return null;

  const centre = {
    lat: median(points.map((p) => p.lat)),
    lon: median(points.map((p) => p.lon))
  };

  const distances = points.map((p) => haversineKm(centre, p));

  let closest = points[0];
  let closestKm = Infinity;
  points.forEach((point, index) => {
    if (distances[index] < closestKm) {
      closestKm = distances[index];
      closest = point;
    }
  });

  return {
    centre,
    uncertaintyKm: Number(percentile(distances, 0.95).toFixed(1)),
    closestCode: closest.code || null
  };
}

function formatDistance(distanceKm, lang) {
  const value = lang === 'en' ? String(distanceKm) : String(distanceKm).replace('.', ',');
  return `${value} km`;
}

function messageFor(lang, { tier, etaMinutes, distanceKm }) {
  if (lang === 'en') {
    if (tier === 'local') return `Nearby — travel time approx. ${etaMinutes} min.`;
    if (tier === 'standard') return `Within range — travel time approx. ${etaMinutes} min.`;
    return `This address is outside the coverage area (approx. ${formatDistance(distanceKm, lang)} from base).`;
  }
  if (tier === 'local') return `Jesteśmy blisko — dojazd w ok. ${etaMinutes} min.`;
  if (tier === 'standard') return `Adres jest w zasięgu — dojazd w ok. ${etaMinutes} min.`;
  return `Ten adres jest poza zasięgiem (ok. ${formatDistance(distanceKm, lang)} od bazy).`;
}

/**
 * Buduje odpowiedź w tym samym kształcie, co zwraca publiczne API.
 *
 * @param {{base:object, postcode:object, radiusKm?:number, lang?:string}} input
 *        base i postcode: { lat, lon, place?, code?, approximate?, uncertaintyKm? }
 */
function answer({ base, postcode, radiusKm, lang } = {}) {
  const language = lang === 'en' ? 'en' : 'pl';
  const radius = parseRadius(radiusKm);
  if (radius === null) throw new RangeError('Promień musi być liczbą całkowitą od 1 do 200 km.');
  if (!base || !postcode) throw new TypeError('Wymagane są punkty base i postcode.');

  const distanceKm = Number(haversineKm(base, postcode).toFixed(1));
  const tier = tierFor(distanceKm, radius);
  const inRange = tier !== 'outside';
  const etaMinutes = estimateMinutes(distanceKm);

  const approximate = Boolean(base.approximate || postcode.approximate);
  const uncertaintyKm = approximate
    ? Math.max(base.uncertaintyKm || 0, postcode.uncertaintyKm || 0)
    : 0;

  return {
    ok: true,
    lang: language,
    base: base.code || null,
    basePlace: base.place || null,
    postcode: postcode.code || null,
    postcodePlace: postcode.place || null,
    radiusKm: radius,
    distanceKm,
    inRange,
    tier,
    eta: inRange
      ? { minutes: etaMinutes, speedKmh: SPEED_KMH, roadFactor: ROAD_FACTOR, estimate: true }
      : null,
    message: messageFor(language, { tier, etaMinutes, distanceKm }),
    approximate,
    uncertaintyKm,
    approximateFrom: postcode.approximate
      ? (postcode.closestCode || null)
      : (base.approximate ? (base.closestCode || null) : null),
    credit: CREDIT[language],
    contact: API_CONTACT
  };
}

module.exports = {
  API_CONTACT,
  DEFAULT_RADIUS_KM,
  MAX_RADIUS_KM,
  SPEED_KMH,
  ROAD_FACTOR,
  normalizePostcode,
  parseRadius,
  haversineKm,
  tierFor,
  estimateMinutes,
  districtFallback,
  messageFor,
  answer
};
