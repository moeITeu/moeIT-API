#!/usr/bin/env bash
# Przykładowe wywołania API „Dni robocze”.
# Uruchomienie: bash examples/workdays/curl.sh

set -euo pipefail

API="${WORKDAYS_API:-https://moeit.eu/api/v1/workdays}"

echo "== Data po 5 dniach roboczych =="
curl -sS "$API?from=2026-12-01&add=5&lang=pl"
echo

echo "== Liczba dni roboczych w grudniu 2026 =="
curl -sS "$API?from=2026-12-01&to=2026-12-31&lang=pl"
echo

echo "== Cofanie w czasie =="
curl -sS "$API?from=2026-12-01&add=-5&lang=pl"
echo

echo "== Błąd: brak add i to (HTTP 400) =="
curl -sS -o /dev/stdout -w "\nHTTP %{http_code}\n" "$API?from=2026-12-01"
echo

echo "== Preflight CORS (HTTP 204) =="
curl -sS -i -X OPTIONS "$API" | head -n 12
