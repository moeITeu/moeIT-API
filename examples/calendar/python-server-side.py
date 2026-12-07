"""
Przykład pobierania kalendarza po stronie serwera (Python 3.9+).

Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.
Bez JavaScriptu po stronie przeglądarki.

Uruchomienie: python examples/calendar/python-server-side.py
"""

import os

import requests

API = os.environ.get("CALENDAR_API", "https://moeit.eu/api/v1/calendar")

YEAR = 2027
LANG = "pl"


def get_calendar(year: int, calendar: str = "public", lang: str = LANG) -> dict | None:
    """Zwraca odpowiedź API albo None, gdy zapytanie się nie powiodło."""
    params = {"year": year, "calendar": calendar, "lang": lang}

    try:
        response = requests.get(
            API,
            params=params,
            headers={"Accept": "application/json"},
            timeout=5,
        )
        response.raise_for_status()
    except requests.RequestException as error:
        print(f"[calendar] API niedostępne: {error}")
        return None

    data = response.json()
    return data if data.get("ok") else None


data = get_calendar(YEAR)

if data is None:
    raise SystemExit("Nie udało się pobrać kalendarza. Napisz: api@moeit.eu")

print(f"Święta państwowe {data['year']} ({len(data['days'])}):")
for day in data["days"]:
    print(f"  {day['date']}  {day['name']}")
print()
print(data["credit"])
