#!/usr/bin/env bash
# PrzykÅ‚adowe wywoÅ‚ania API â€žZasiÄ™g i dojazdâ€.
# Uruchomienie: bash examples/coverage/curl.sh

set -euo pipefail

API="${COVERAGE_API:-https://moeit.eu/api/v1/coverage}"

echo "== Adres w zasiÄ™gu =="
curl -sS "$API?base=37-300&postcode=39-400&radius=60&lang=pl"
echo

echo "== Adres poza zasiÄ™giem =="
curl -sS "$API?base=37-300&postcode=80-001&radius=60&lang=pl"
echo

echo "== Wersja angielska =="
curl -sS "$API?base=37-300&postcode=39-400&radius=60&lang=en"
echo

echo "== BÅ‚Ä…d: zÅ‚y format kodu (HTTP 400) =="
curl -sS -o /dev/stdout -w "\nHTTP %{http_code}\n" "$API?base=37-300&postcode=abc"
echo

echo "== BÅ‚Ä…d: niedozwolony promieÅ„ (HTTP 400) =="
curl -sS -o /dev/stdout -w "\nHTTP %{http_code}\n" "$API?base=37-300&postcode=39-400&radius=201"
echo

echo "== Preflight CORS (HTTP 204) =="
curl -sS -i -X OPTIONS "$API" | head -n 12
