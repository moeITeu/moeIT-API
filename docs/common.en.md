# Shared API rules

Applies to every endpoint: `/api/v1/coverage`, `/api/v1/calendar` and
`/api/v1/workdays`.

> **Data scope:** `coverage` covers Poland (postcodes and localities), `calendar`
> and `workdays` — Poland only (Polish holidays and Polish business days). In
> calendar and business-day responses `country` is `pl`.

## Address and method

```
https://moeit.eu/api/v1/<function>
```

Method `GET`. `OPTIONS` is handled for the CORS preflight. Every request is
self-contained — the API keeps no state between requests.

## Authentication

None. No key, token or authorization header.

## Response headers

| Header | Value |
|---|---|
| `Content-Type` | `application/json; charset=utf-8` |
| `Cache-Control` | `public, max-age=86400` on 200; `no-store` on errors |
| `X-Robots-Tag` | `noindex` |
| `Access-Control-Allow-Origin` | `*` |

`OPTIONS` returns `204` with:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Accept
Access-Control-Max-Age: 86400
```

A browser-side call therefore works without a proxy.

## Error format

Every error is JSON with `ok: false`:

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
| `invalid_postcode` | 400 | `base` / `postcode` | The code does not match `NN-NNN`. |
| `unknown_postcode` | 400 | `base` / `postcode` | The code's prefix is not in the dataset. |
| `invalid_radius` | 400 | `radius` | Not an integer in the 1–200 range. |
| `invalid_calendar` | 400 | `calendar` | A value other than `public` / `catholic`. |
| `invalid_year` | 400 | `year` / `date` / `from` / `to` | Year outside 1900–2100. |
| `invalid_date` | 400 | `date` / `from` / `to` | The date does not match `YYYY-MM-DD`. |
| `invalid_add` | 400 | `add` | Number of days outside −3650…3650. |
| `invalid_range` | 400 | `to` / `null` | Reversed or too long range, or both `add` and `to`. |
| `missing_parameter` | 400 | `null` | A required parameter is missing. |
| `unavailable` | 503 | `null` | The data is temporarily unavailable. |

On `unavailable`, show the user the `api@moeit.eu` contact — that is what the
coverage widget does.

## Privacy

- The API sets no cookies and uses no `localStorage`.
- The application keeps no request logs of its own and does not use them for
  profiling. The request still passes through the server, so the hosting provider
  may temporarily record the IP address and the full request URL in security
  logs — see the site's Privacy Policy for details.
- A request carries only the function's parameters: postal codes, a radius,
  dates, a year and a language.

If you fetch data from the visitor's browser, add a note to your privacy policy
saying that the request reaches `moeit.eu`.

## Credit and attribution

Every response contains a `credit` field. Show it in the interface that presents
the result:

| Function | `credit` (PL / EN) |
|---|---|
| `coverage` | `Dojazd: moeit.eu` / `Coverage: moeit.eu` |
| `calendar` | `Kalendarz: moeit.eu` / `Calendar: moeit.eu` |
| `calendar=catholic` | `Kalendarz liturgiczny: moeit.eu` / `Liturgical calendar: moeit.eu` |
| `workdays` | `Dni robocze: moeit.eu` / `Business days: moeit.eu` |

`coverage` also returns `attribution` with the GeoNames data (CC BY 4.0). The
`attribution.text` string must be visible next to the result — it is a licence
condition, not decoration. `calendar` and `workdays` return `attribution` with
the source of the rules (the Act on non-working days or the General Roman
Calendar); show it next to the result.

## Versioning

The path carries the version: `/api/v1/…`. Within version 1 we only add fields;
existing fields never change meaning or type. A breaking change goes to
`/api/v2/`.

The calendar functions also return `version`, `updated` and `validThrough` — the
ruleset version, the date it was reviewed and the year through which it is
confirmed. A client can use these to refresh its cache.

## Contact

Questions, bug reports and outages: [api@moeit.eu](mailto:api@moeit.eu).
