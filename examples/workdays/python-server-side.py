"""
Przykład liczenia dni roboczych po stronie serwera (Python 3.9+).

Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.
Bez JavaScriptu po stronie przeglądarki.

Uruchomienie: python examples/workdays/python-server-side.py
"""

import os

import requests

API = os.environ.get("WORKDAYS_API", "https://moeit.eu/api/v1/workdays")

LANG = "pl"


def get_workdays(params: dict, lang: str = LANG) -> dict | None:
    """Zwraca odpowiedź API albo None, gdy zapytanie się nie powiodło."""
    query = {**params, "lang": lang}

    try:
        response = requests.get(
            API,
            params=query,
            headers={"Accept": "application/json"},
            timeout=5,
        )
        response.raise_for_status()
    except requests.RequestException as error:
        print(f"[workdays] API niedostępne: {error}")
        return None

    data = response.json()
    return data if data.get("ok") else None


# Wariant 1: data po N dniach roboczych.
later = get_workdays({"from": "2026-12-01", "add": 5})
if later is None:
    raise SystemExit("Nie udało się policzyć. Napisz: api@moeit.eu")

print(f"2026-12-01 + 5 dni roboczych = {later['date']}")

# Wariant 2: liczba dni roboczych między datami.
count = get_workdays({"from": "2026-12-01", "to": "2026-12-31"})
if count is not None:
    print(f"Dni robocze 2026-12-01…2026-12-31: {count['workdays']}")
    print()
    print(count["credit"])
