<?php
/**
 * Przykład liczenia dni roboczych po stronie serwera (PHP 8+).
 *
 * Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.
 * Bez JavaScriptu po stronie przeglądarki.
 *
 * Uruchomienie: php examples/workdays/php-server-side.php
 */

declare(strict_types=1);

const API_URL = 'https://moeit.eu/api/v1/workdays';
// Adres można nadpisać zmienną środowiskową WORKDAYS_API (np. przy testach).
define('WORKDAYS_API', getenv('WORKDAYS_API') ?: API_URL);

const LANG = 'pl';

/** Zwraca odpowiedź API albo null, gdy zapytanie się nie powiodło. */
function getWorkdays(array $params, string $lang = LANG): ?array
{
    $query = http_build_query($params + ['lang' => $lang]);

    $context = stream_context_create([
        'http' => ['timeout' => 5, 'header' => "Accept: application/json\r\n"],
    ]);

    $json = @file_get_contents(WORKDAYS_API . '?' . $query, false, $context);
    if ($json === false) {
        fwrite(STDERR, "[workdays] API niedostępne\n");
        return null;
    }

    $data = json_decode($json, true);
    if (!is_array($data) || empty($data['ok'])) {
        return null;
    }

    return $data;
}

// Wariant 1: data po N dniach roboczych.
$later = getWorkdays(['from' => '2026-12-01', 'add' => 5]);
if ($later !== null) {
    echo '2026-12-01 + 5 dni roboczych = ' . $later['date'], PHP_EOL;
} else {
    fwrite(STDERR, "Nie udało się policzyć. Napisz: api@moeit.eu\n");
}

// Wariant 2: liczba dni roboczych między datami.
$count = getWorkdays(['from' => '2026-12-01', 'to' => '2026-12-31']);
if ($count !== null) {
    echo 'Dni robocze 2026-12-01…2026-12-31: ' . $count['workdays'], PHP_EOL;
    echo $count['credit'], PHP_EOL;
}
