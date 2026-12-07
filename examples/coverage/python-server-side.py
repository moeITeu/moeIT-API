"""PrzykÅ‚ad pobierania danych po stronie serwera (Python 3.9+).

Wariant zalecany: dane pobierasz na serwerze i renderujesz po swojemu.

Uruchomienie: python examples/coverage/python-server-side.py
"""

import json
import os
import sys

from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

# Polskie znaki w konsoli Windows (cp1250/cp1252) â€” ustaw UTF-8.
try:
    sys.stdout.reconfigure(encoding="utf-8")
except (AttributeError, OSError):
    pass

API_URL = os.environ.get("COVERAGE_API", "https://moeit.eu/api/v1/coverage")

BASE = "37-300"
RADIUS = 60
LANG = "pl"


def get_coverage(postcode: str, base: str = BASE, radius: int = RADIUS, lang: str = LANG):
    """Zwraca odpowiedÅº API albo None, gdy zapytanie siÄ™ nie powiodÅ‚o."""
    query = urlencode({"base": base, "postcode": postcode, "radius": radius, "lang": lang})
    request = Request(f"{API_URL}?{query}", headers={"Accept": "application/json"})

    try:
        with urlopen(request, timeout=5) as response:
            data = json.loads(response.read().decode("utf-8"))
    except (URLError, TimeoutError, json.JSONDecodeError) as error:
        print(f"[coverage] API niedostÄ™pne: {error}", flush=True)
        return None

    return data if data.get("ok") else None


def render_coverage(data) -> str:
    """Prosty renderer â€” w produkcji uÅ¼yj wÅ‚asnego szablonu."""
    if data is None:
        return (
            '<div class="coverage-result coverage-result--error">'
            '<p>Nie udaÅ‚o siÄ™ sprawdziÄ‡ zasiÄ™gu. Napisz: '
            '<a href="mailto:api@moeit.eu">api@moeit.eu</a></p></div>'
        )

    eta = (
        f"Szacowany dojazd: ok. {data['eta']['minutes']} min."
        if data.get("eta")
        else "Ten adres jest poza zasiÄ™giem."
    )

    return (
        '<div class="coverage-result">'
        f'<p class="coverage-result__message">{data["message"]}</p>'
        f'<p class="coverage-result__route">{data["basePlace"]} â†’ {data["postcodePlace"]}</p>'
        f'<p class="coverage-result__eta">{eta}</p>'
        '<p class="coverage-result__note">Szacunek na podstawie odlegÅ‚oÅ›ci w linii prostej. '
        "Rzeczywisty czas zaleÅ¼y od drogi.</p>"
        f'<p class="coverage-result__credit"><a href="https://moeit.eu/coverage">{data["credit"]}</a></p>'
        f'<p class="coverage-result__attribution">{data["attribution"]["text"]}</p>'
        "</div>"
    )


if __name__ == "__main__":
    coverage = get_coverage("39-400")
    print(render_coverage(coverage))
    print("\n--- surowe dane ---")
    print(json.dumps(coverage, ensure_ascii=False, indent=2))
