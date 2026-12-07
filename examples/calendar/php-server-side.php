<?php
/**
 * Przykład pobierania kalendarza po stronie serwera (PHP 8+).
 *
 * Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.
 * Bez JavaScriptu po stronie przeglądarki.
 *
 * Uruchomienie: php examples/calendar/php-server-side.php
 */

declare(strict_types=1);

const API_URL = 'https://moeit.eu/api/v1/calendar';
// Adres można nadpisać zmienną środowiskową CALENDAR_API (np. przy testach).
define('CALENDAR_API', getenv('CALENDAR_API') ?: API_URL);

const YEAR = 2027;
const LANG = 'pl';

/** Zwraca odpowiedź API albo null, gdy zapytanie się nie powiodło. */
function getCalendar(int $year, string $calendar = 'public', string $lang = LANG): ?array
{
    $params = http_build_query([
        'year' => $year,
        'calendar' => $calendar,
        'lang' => $lang,
    ]);

    $context = stream_context_create([
        'http' => ['timeout' => 5, 'header' => "Accept: application/json\r\n"],
    ]);

    $json = @file_get_contents(CALENDAR_API . '?' . $params, false, $context);
    if ($json === false) {
        fwrite(STDERR, "[calendar] API niedostępne\n");
        return null;
    }

    $data = json_decode($json, true);
    if (!is_array($data) || empty($data['ok'])) {
        return null;
    }

    return $data;
}

$data = getCalendar(YEAR);

if ($data === null) {
    fwrite(STDERR, "Nie udało się pobrać kalendarza. Napisz: api@moeit.eu\n");
    exit(1);
}

echo 'Święta państwowe ' . $data['year'] . ' (' . count($data['days']) . '):', PHP_EOL;
foreach ($data['days'] as $day) {
    echo '  ' . $day['date'] . '  ' . $day['name'] . PHP_EOL;
}
echo PHP_EOL, $data['credit'], PHP_EOL;
