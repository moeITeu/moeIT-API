#!/usr/bin/env bash
# Przykładowe wywołania API „Kalendarz”.
# Uruchomienie: bash examples/calendar/curl.sh

set -euo pipefail

API="${CALENDAR_API:-https://moeit.eu/api/v1/calendar}"

echo "== Święta państwowe w 2027 =="
curl -sS "$API?year=2027&calendar=public&lang=pl"
echo

echo "== Kalendarz liturgiczny: Wielkanoc 2027 =="
curl -sS "$API?date=2027-03-28&calendar=catholic&lang=pl"
echo

echo "== Wersja angielska =="
curl -sS "$API?year=2027&calendar=public&lang=en"
echo

echo "== Błąd: nieznany kalendarz (HTTP 400) =="
curl -sS -o /dev/stdout -w "\nHTTP %{http_code}\n" "$API?year=2027&calendar=judaistyczny"
echo

echo "== Preflight CORS (HTTP 204) =="
curl -sS -i -X OPTIONS "$API" | head -n 12
