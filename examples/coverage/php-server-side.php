<?php
/**
 * PrzykÅ‚ad pobierania danych po stronie serwera (PHP 8+).
 *
 * Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.
 * Bez JavaScriptu po stronie przeglÄ…darki.
 *
 * Uruchomienie: php examples/coverage/php-server-side.php
 */

declare(strict_types=1);

const API_URL = 'https://moeit.eu/api/v1/coverage';
// Adres moÅ¼na nadpisaÄ‡ zmiennÄ… Å›rodowiskowÄ… COVERAGE_API (np. przy testach).
define('COVERAGE_API', getenv('COVERAGE_API') ?: API_URL);

const BASE = '37-300';
const RADIUS = 60;
const LANG = 'pl';

/** Zwraca odpowiedÅº API albo null, gdy zapytanie siÄ™ nie powiodÅ‚o. */
function getCoverage(string $postcode, string $base = BASE, int $radius = RADIUS, string $lang = LANG): ?array
{
    $params = http_build_query([
        'base' => $base,
        'postcode' => $postcode,
        'radius' => $radius,
        'lang' => $lang,
    ]);

    $context = stream_context_create([
        'http' => ['timeout' => 5, 'header' => "Accept: application/json\r\n"],
    ]);

    $json = @file_get_contents(COVERAGE_API . '?' . $params, false, $context);
    if ($json === false) {
        fwrite(STDERR, "[coverage] API niedostÄ™pne\n");
        return null;
    }

    $data = json_decode($json, true);
    if (!is_array($data) || empty($data['ok'])) {
        return null;
    }

    return $data;
}

/** Prosty renderer â€” w produkcji uÅ¼yj wÅ‚asnego szablonu. */
function renderCoverage(?array $data): string
{
    if ($data === null) {
        return '<div class="coverage-result coverage-result--error">'
            . '<p>Nie udaÅ‚o siÄ™ sprawdziÄ‡ zasiÄ™gu. Napisz: '
            . '<a href="mailto:api@moeit.eu">api@moeit.eu</a></p></div>';
    }

    $eta = $data['eta'] !== null
        ? 'Szacowany dojazd: ok. ' . $data['eta']['minutes'] . ' min.'
        : 'Ten adres jest poza zasiÄ™giem.';

    return '<div class="coverage-result">'
        . '<p class="coverage-result__message">' . htmlspecialchars($data['message']) . '</p>'
        . '<p class="coverage-result__route">'
        . htmlspecialchars($data['basePlace']) . ' â†’ ' . htmlspecialchars($data['postcodePlace']) . '</p>'
        . '<p class="coverage-result__eta">' . htmlspecialchars($eta) . '</p>'
        . '<p class="coverage-result__note">Szacunek na podstawie odlegÅ‚oÅ›ci w linii prostej. '
        . 'Rzeczywisty czas zaleÅ¼y od drogi.</p>'
        . '<p class="coverage-result__credit"><a href="https://moeit.eu/coverage">'
        . htmlspecialchars($data['credit']) . '</a></p>'
        . '<p class="coverage-result__attribution">' . htmlspecialchars($data['attribution']['text']) . '</p>'
        . '</div>';
}

$data = getCoverage('39-400');

echo renderCoverage($data), PHP_EOL;
echo '--- surowe dane ---', PHP_EOL;
echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), PHP_EOL;
