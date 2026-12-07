# API „Zasięg i dojazd” — dokumentacja

Wersja polska. [English version](coverage.en.md).
Wspólne zasady (nagłówki, CORS, błędy, prywatność, kredyt): [common.md](common.md).

## 1. Adres

```
GET https://moeit.eu/api/v1/coverage
```

Bez klucza, bez tokena, bez nagłówków autoryzacyjnych. Jedno zapytanie = jedno
JSON-owe zapytanie o odległość.

## 2. Parametry

| Parametr | Wymagany | Typ | Domyślnie | Opis |
|---|---|---|---|---|
| `base` | tak | string | — | Kod pocztowy bazy, względem której liczymy odległość. Format `NN-NNN` (`37300` też zadziała). |
| `postcode` | tak | string | — | Kod pocztowy sprawdzanego adresu. Format `NN-NNN`. |
| `radius` | nie | liczba całkowita | `50` | Promień zasięgu w kilometrach. Zakres 1–200. |
| `lang` | nie | string | `pl` | Język komunikatu: `pl` albo `en`. Nieznana wartość → `pl`. |

Przykład:

```
https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60&lang=pl
```

### Uwaga o parametrach `base` i `radius`

To są **Twoje** parametry, nie konfiguracja po stronie moeIT. Kod bazowy i promień
podajesz w zapytaniu, więc jedna publiczna instalacja obsługuje każdą bazę i każdy
promień. Jeśli bazę ustawiasz raz na stałe, możesz ją wpisać w link albo w
zapytanie generowane po stronie serwera.

## 3. Odpowiedź 200

```json
{
  "ok": true,
  "lang": "pl",
  "base": "37-300",
  "basePlace": "Leżajsk",
  "postcode": "39-400",
  "postcodePlace": "Żupawa",
  "radiusKm": 60,
  "distanceKm": 57,
  "inRange": true,
  "tier": "standard",
  "eta": {
    "minutes": 50,
    "speedKmh": 90,
    "roadFactor": 1.3,
    "estimate": true
  },
  "message": "Adres jest w zasięgu — dojazd w ok. 50 min.",
  "approximate": false,
  "uncertaintyKm": 0,
  "approximateFrom": null,
  "credit": "Dojazd: moeit.eu",
  "attribution": {
    "text": "Dane: GeoNames (CC BY 4.0)",
    "name": "GeoNames",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "url": "https://www.geonames.org/"
  },
  "contact": "api@moeit.eu",
  "dataUpdated": "2026-12-04"
}
```

| Pole | Typ | Opis |
|---|---|---|
| `ok` | boolean | `true` przy poprawnej odpowiedzi. |
| `lang` | string | Język odpowiedzi (`pl` / `en`). |
| `base` | string | Znormalizowany kod bazowy, zawsze z myślnikiem (`37-300`). |
| `basePlace` | string | Miejscowość z bazy kodów. |
| `postcode` | string | Znormalizowany kod sprawdzanego adresu. |
| `postcodePlace` | string | Miejscowość z bazy kodów. |
| `radiusKm` | number | Promień użyty do odpowiedzi. |
| `distanceKm` | number | Odległość **w linii prostej**, w kilometrach, zaokrąglona do 0,1. |
| `inRange` | boolean | `true`, gdy adres mieści się w promieniu. |
| `tier` | string | `local`, `standard` albo `outside`. |
| `eta` | object / `null` | Szacowany czas dojazdu albo `null`, gdy adres jest poza zasięgiem. |
| `eta.minutes` | number | Czas dojazdu w minutach. |
| `eta.speedKmh` | number | Przyjęta prędkość (90). |
| `eta.roadFactor` | number | Współczynnik drogowy (1.3). |
| `eta.estimate` | boolean | Zawsze `true` — to szacunek, nie trasa. |
| `message` | string | Gotowe zdanie po polsku albo po angielsku. |
| `approximate` | boolean | `true`, gdy położenie kodu zostało przybliżone (patrz niżej). |
| `uncertaintyKm` | number | Górna granica błędu przybliżenia. `0`, gdy kod jest dokładny. |
| `approximateFrom` | string / `null` | Najbliższy znany kod, na którym oparto przybliżenie. |
| `credit` | string | „Dojazd: moeit.eu” / „Coverage: moeit.eu”. |
| `attribution` | object | Atrybucja źródła danych — patrz niżej. |
| `contact` | string | `api@moeit.eu` — zgłoszenia i awarie. |
| `dataUpdated` | string | Data ostatniej aktualizacji bazy kodów (`RRRR-MM-DD`). |

### Progi (`tier`)

| `tier` | Warunek | `inRange` | `eta` |
|---|---|---|---|
| `local` | odległość ≤ połowa promienia | `true` | liczba minut |
| `standard` | odległość ≤ promień | `true` | liczba minut |
| `outside` | odległość > promień | `false` | `null` |

### Kody spoza bazy (przybliżenie)

Baza kodów pochodzi z GeoNames, a ta nie zawiera **każdego** kodu, który w Polsce
naprawdę działa. Brakuje kodów ulicznych w dużych miastach (`00-001` Warszawa)
i kodów skrytek (`00-950`) — w rejestrze PNA jest ich około 3,2 tys.

Dla takiego kodu API **nie zwraca błędu**. Przyjmuje środek okręgu pocztowego
(pierwsze dwie cyfry kodu), oznacza odpowiedź jako przybliżoną i podaje granicę
błędu:

```json
{
  "ok": true,
  "postcode": "00-001",
  "postcodePlace": null,
  "approximate": true,
  "uncertaintyKm": 3.8,
  "approximateFrom": "00-020"
}
```

- `postcodePlace` to `null`, bo kod nie ma miejscowości w bazie.
- `uncertaintyKm` to promień okręgu pocztowego — górna granica możliwego błędu.
- `approximateFrom` to najbliższy znany kod, na którym oparto przybliżenie.

Kod, którego prefiksu (`XX`) nie ma w bazie w ogóle, dostaje błąd
`400 unknown_postcode`.

Jeśli Twoja strona ma pokazywać wynik dokładnie, sprawdź `approximate` i przy
wartości `true` dodaj przy wyniku informację o przybliżeniu — tak robi widget.

### Atrybucja

```json
{
  "text": "Dane: GeoNames (CC BY 4.0)",
  "name": "GeoNames",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "url": "https://www.geonames.org/"
}
```

Pole `attribution.text` to gotowy napis do pokazania użytkownikowi. **Pokaż go
w interfejsie** — GeoNames jest na licencji CC BY 4.0, więc informacja o źródle
danych musi być widoczna, a nie tylko zakodowana w JSON-ie. Przykład:

```html
<p class="coverage-attribution">Dane: GeoNames (CC BY 4.0)</p>
```

### Skąd bierze się czas dojazdu

```
droga   = distanceKm × 1.3
minuty  = okrąglone_do_5( droga ÷ 90 × 60 ), minimum 5
```

Odległość w linii prostej jest liczona metodą haversine dla kuli o promieniu
6371 km. Współczynnik 1.3 to przybliżenie drogi, 90 km/h to przyjęta prędkość.
Wynik **jest szacunkiem** — realny czas zależy od trasy, warunków i pory.

## 4. Błędy

Błędy też zwracamy jako JSON, zawsze z polem `ok: false`:

```json
{
  "ok": false,
  "error": "invalid_postcode",
  "field": "postcode",
  "message": "Kod pocztowy musi mieć format 37-300.",
  "contact": "api@moeit.eu",
  "lang": "pl"
}
```

| `error` | HTTP | `field` | Kiedy |
|---|---|---|---|
| `invalid_postcode` | 400 | `base` lub `postcode` | Kod nie ma formatu `NN-NNN`. |
| `unknown_postcode` | 400 | `base` lub `postcode` | Poprawny format, ale prefiks kodu nie występuje w bazie. |
| `invalid_radius` | 400 | `radius` | Promień nie jest liczbą całkowitą albo wychodzi poza zakres 1–200. |
| `unavailable` | 503 | `null` | Dane są chwilowo niedostępne (np. problem z plikiem bazy). |

Przykładowe odpowiedzi:

```
GET /api/v1/coverage?base=37-300&postcode=abc        → 400 invalid_postcode
GET /api/v1/coverage?base=37-300&postcode=39-400&radius=0   → 400 invalid_radius
GET /api/v1/coverage?base=37-300&postcode=39-400&radius=201 → 400 invalid_radius
GET /api/v1/coverage?base=99-999&postcode=39-400      → 400 unknown_postcode
```

Przy błędzie `unavailable` (503) warto pokazać użytkownikowi kontakt
`api@moeit.eu` — dokładnie tak robi widget.

## 5. Nagłówki HTTP

Wspólne dla wszystkich endpointów — opisane w [common.md](common.md).

## 6. Prywatność i logi

Wspólne dla wszystkich endpointów — opisane w [common.md](common.md).

## 7. Przykłady

### curl

```bash
curl "https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60&lang=pl"
```

### Node.js (po stronie serwera)

```js
const params = new URLSearchParams({
  base: '37-300',
  postcode: '39-400',
  radius: '60',
  lang: 'pl'
});

const response = await fetch(`https://moeit.eu/api/v1/coverage?${params}`);
const data = await response.json();

if (!data.ok) {
  console.error(data.error, data.contact);
  process.exit(1);
}

console.log(data.message);           // "Adres jest w zasięgu — dojazd w ok. 50 min."
console.log(data.attribution.text);   // "Dane: GeoNames (CC BY 4.0)"
```

### PHP

```php
$params = http_build_query([
    'base' => '37-300',
    'postcode' => '39-400',
    'radius' => 60,
    'lang' => 'pl',
]);

$json = file_get_contents("https://moeit.eu/api/v1/coverage?$params");
$data = json_decode($json, true);

if (empty($data['ok'])) {
    $error = $data['message'] ?? 'Nieznany błąd';
    $contact = $data['contact'] ?? 'api@moeit.eu';
    // ... pokaż komunikat i kontakt
} else {
    echo $data['message'];
    echo $data['attribution']['text'];
}
```

### Python

```python
import requests

params = {"base": "37-300", "postcode": "39-400", "radius": 60, "lang": "pl"}
data = requests.get("https://moeit.eu/api/v1/coverage", params=params, timeout=5).json()

if data.get("ok"):
    print(data["message"])
    print(data["attribution"]["text"])
else:
    print(data.get("message"), data.get("contact"))
```

Pełne, uruchamialne wersje: [../examples/coverage/](../examples/coverage/).

## 8. Dobre praktyki

1. **Pobieraj po stronie serwera.** Renderuj wynik sam, a widget zostaw jako
   wariant dla stron statycznych.
2. **Cache’uj odpowiedzi.** Odpowiedź 200 jest cache’owalna na 24 godziny — kod
   pocztowy nie zmienia się z minuty na minutę.
3. **Nie ufaj `message` bez sprawdzenia `ok`.** Przy błędzie `ok` wynosi `false`.
4. **Nie chróń `eta` jako twardej wartości.** To szacunek; komunikat powinien
   mówić „ok.”, „szacowany”, „około”.
5. **Pokaż atrybucję.** Wymóg licencji danych, nie ozdoba.
6. **Nie wysyłaj danych osobowych.** Kod pocztowy w zupełności wystarczy.

## 9. Limity i dostępność

- Nie publikujemy sztywnego limitu zapytań. Zwykły ruch stron nie powinien go
  dotknąć, a cache po Twojej stronie zmniejsza liczbę wywołań do minimum.
- W razie nadmiernego użycia, awarii lub zmiany źródła danych dostęp może
  zostać czasowo ograniczony lub API może zostać wyłączone — zapisano to w
  [Regulaminie Świadczenia Usług](https://moeit.eu/terms).
- API udostępniane jest „w stanie takim, jak jest”, jako pomoc informacyjna.

## 10. Wersjonowanie

Ścieżka zawiera wersję: `/api/v1/…`. W obrębie wersji 1 dodajemy pola tylko
dodatkowe — istniejące pola nie zmieniają znaczenia ani typu. Zmiana wymagająca
zmiany kontraktu trafi do `/api/v2/`.

## 11. Kontakt

Zapytania o API, zgłoszenia błędów, awarie:
[api@moeit.eu](mailto:api@moeit.eu)
