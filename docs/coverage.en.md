# Coverage & Travel Time API — reference

English version. [Wersja polska](coverage.md).
Shared rules (headers, CORS, errors, privacy, credit): [common.en.md](common.en.md).

## 1. Endpoint

```
GET https://moeit.eu/api/v1/coverage
```

No key, no token, no authorization headers. One request, one JSON answer with the
distance.

## 2. Parameters

| Parameter | Required | Type | Default | Description |
|---|---|---|---|---|
| `base` | yes | string | — | Base postal code the distance is measured from. `NN-NNN` (`37300` works too). |
| `postcode` | yes | string | — | Postal code to check. `NN-NNN`. |
| `radius` | no | integer | `50` | Coverage radius in kilometres. Range 1–200. |
| `lang` | no | string | `pl` | Message language: `pl` or `en`. Unknown values fall back to `pl`. |

Example:

```
https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60&lang=en
```

### A note on `base` and `radius`

These are **your** parameters, not configuration on the moeIT side. The base code
and the radius travel in the query string, so a single public deployment serves
every base and every radius. If the base never changes, hard-code it in the link
or in a server-side request.

## 3. Response 200

```json
{
  "ok": true,
  "lang": "en",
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
  "message": "Within range — travel time approx. 50 min.",
  "approximate": false,
  "uncertaintyKm": 0,
  "approximateFrom": null,
  "credit": "Coverage: moeit.eu",
  "attribution": {
    "text": "Data: GeoNames (CC BY 4.0)",
    "name": "GeoNames",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "url": "https://www.geonames.org/"
  },
  "contact": "api@moeit.eu",
  "dataUpdated": "2026-12-04"
}
```

| Field | Type | Description |
|---|---|---|
| `ok` | boolean | `true` on a successful answer. |
| `lang` | string | Response language (`pl` / `en`). |
| `base` | string | Normalised base code, always with a dash (`37-300`). |
| `basePlace` | string | Place name from the dataset. |
| `postcode` | string | Normalised checked code. |
| `postcodePlace` | string | Place name from the dataset. |
| `radiusKm` | number | Radius used for this answer. |
| `distanceKm` | number | **Straight-line** distance in kilometres, rounded to 0.1. |
| `inRange` | boolean | `true` when the address is within the radius. |
| `tier` | string | `local`, `standard` or `outside`. |
| `eta` | object / `null` | Estimated travel time, or `null` when out of range. |
| `eta.minutes` | number | Travel time in minutes. |
| `eta.speedKmh` | number | Assumed speed (90). |
| `eta.roadFactor` | number | Road factor (1.3). |
| `eta.estimate` | boolean | Always `true` — an estimate, not a route. |
| `message` | string | Ready-to-use sentence in Polish or English. |
| `approximate` | boolean | `true` when the position of the code was approximated (see below). |
| `uncertaintyKm` | number | Upper bound of the approximation error. `0` for an exact code. |
| `approximateFrom` | string / `null` | The closest known code the approximation is based on. |
| `credit` | string | “Coverage: moeit.eu” / “Dojazd: moeit.eu”. |
| `attribution` | object | Data source attribution — see below. |
| `contact` | string | `api@moeit.eu` — reports and outages. |
| `dataUpdated` | string | Date of the last dataset refresh (`YYYY-MM-DD`). |

### Tiers

| `tier` | Condition | `inRange` | `eta` |
|---|---|---|---|
| `local` | distance ≤ half the radius | `true` | minutes |
| `standard` | distance ≤ the radius | `true` | minutes |
| `outside` | distance > the radius | `false` | `null` |

### Codes outside the dataset (approximation)

The dataset comes from GeoNames, and GeoNames does not contain **every** code
that actually works in Poland. Street-level codes in the big cities (`00-001`
Warsaw) and locker codes (`00-950`) are missing — around 3,200 of them in the
official PNA register.

For such a code the API **does not return an error**. It takes the centre of the
postal district (the first two digits of the code), marks the answer as
approximate and reports the error bound:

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

- `postcodePlace` is `null` because the code has no place name in the dataset.
- `uncertaintyKm` is the radius of the postal district — the upper bound of the
  possible error.
- `approximateFrom` is the closest known code the approximation is based on.

A code whose prefix (`XX`) is not in the dataset at all gets
`400 unknown_postcode`.

If your page has to show an exact result, check `approximate` and, when it is
`true`, add a note about the approximation next to the answer — that is what the
widget does.

### Attribution

```json
{
  "text": "Data: GeoNames (CC BY 4.0)",
  "name": "GeoNames",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "url": "https://www.geonames.org/"
}
```

`attribution.text` is the ready-made line to show the visitor. **Display it in the
interface** — GeoNames is CC BY 4.0, so the source has to be visible, not just
present in the JSON. Example:

```html
<p class="coverage-attribution">Data: GeoNames (CC BY 4.0)</p>
```

### Where the travel time comes from

```
road_km  = distanceKm × 1.3
minutes  = round_to_5( road_km ÷ 90 × 60 ), minimum 5
```

The straight-line distance uses the haversine formula on a 6371 km sphere. The
1.3 factor approximates the road, 90 km/h is the assumed speed. The result **is an
estimate** — real time depends on the route, the conditions and the time of day.

## 4. Errors

Errors are returned as JSON too, always with `ok: false`:

```json
{
  "ok": false,
  "error": "invalid_postcode",
  "field": "postcode",
  "message": "Postal code must look like 37-300.",
  "contact": "api@moeit.eu",
  "lang": "en"
}
```

| `error` | HTTP | `field` | When |
|---|---|---|---|
| `invalid_postcode` | 400 | `base` or `postcode` | The code does not match `NN-NNN`. |
| `unknown_postcode` | 400 | `base` or `postcode` | Valid format, but the code's prefix is not in the dataset. |
| `invalid_radius` | 400 | `radius` | Not an integer, or outside the 1–200 range. |
| `unavailable` | 503 | `null` | The data is temporarily unavailable (e.g. a dataset problem). |

Sample answers:

```
GET /api/v1/coverage?base=37-300&postcode=abc        → 400 invalid_postcode
GET /api/v1/coverage?base=37-300&postcode=39-400&radius=0   → 400 invalid_radius
GET /api/v1/coverage?base=37-300&postcode=39-400&radius=201 → 400 invalid_radius
GET /api/v1/coverage?base=99-999&postcode=39-400      → 400 unknown_postcode
```

On `unavailable` (503) show the visitor `api@moeit.eu` — that is exactly what the
widget does.

## 5. HTTP headers

Shared by every endpoint — described in [common.en.md](common.en.md).

## 6. Privacy and logs

Shared by every endpoint — described in [common.en.md](common.en.md).

## 7. Examples

### curl

```bash
curl "https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60&lang=en"
```

### Node.js (server-side)

```js
const params = new URLSearchParams({
  base: '37-300',
  postcode: '39-400',
  radius: '60',
  lang: 'en'
});

const response = await fetch(`https://moeit.eu/api/v1/coverage?${params}`);
const data = await response.json();

if (!data.ok) {
  console.error(data.error, data.contact);
  process.exit(1);
}

console.log(data.message);           // "Within range — travel time approx. 50 min."
console.log(data.attribution.text);   // "Data: GeoNames (CC BY 4.0)"
```

### PHP

```php
$params = http_build_query([
    'base' => '37-300',
    'postcode' => '39-400',
    'radius' => 60,
    'lang' => 'en',
]);

$json = file_get_contents("https://moeit.eu/api/v1/coverage?$params");
$data = json_decode($json, true);

if (empty($data['ok'])) {
    $error = $data['message'] ?? 'Unknown error';
    $contact = $data['contact'] ?? 'api@moeit.eu';
    // ... show the message and the contact
} else {
    echo $data['message'];
    echo $data['attribution']['text'];
}
```

### Python

```python
import requests

params = {"base": "37-300", "postcode": "39-400", "radius": 60, "lang": "en"}
data = requests.get("https://moeit.eu/api/v1/coverage", params=params, timeout=5).json()

if data.get("ok"):
    print(data["message"])
    print(data["attribution"]["text"])
else:
    print(data.get("message"), data.get("contact"))
```

Runnable versions: [../examples/coverage/](../examples/coverage/).

## 8. Best practices

1. **Fetch server-side.** Render the result yourself; keep the widget for static
   sites.
2. **Cache the answers.** A 200 response is cacheable for 24 hours — a postal code
   does not change every minute.
3. **Do not trust `message` without checking `ok`.** On errors `ok` is `false`.
4. **Do not treat `eta` as a hard value.** It is an estimate; the wording should
   say “approx.” / “estimated”.
5. **Show the attribution.** It is a licence requirement, not decoration.
6. **Do not send personal data.** A postal code is enough.

## 9. Limits and availability

- We do not publish a hard request limit. Normal website traffic should not hit
  it, and caching on your side keeps the number of calls minimal.
- In case of abuse, an outage or a data source change, access may be temporarily
  limited or the API may be switched off — this is covered by the
  [Terms of Service](https://moeit.eu/terms).
- The API is provided “as is”, as an informational aid.

## 10. Versioning

The path carries the version: `/api/v1/…`. Within version 1 we only add new
fields — existing fields do not change meaning or type. A breaking change goes to
`/api/v2/`.

## 11. Contact

Questions about the API, bug reports, outages:
[api@moeit.eu](mailto:api@moeit.eu)
