# moeIT API

A few small tools in one place. Each works on its own, with no sign-up, no
cookies and no profiling. Public, free, in Polish and English.

> **Scope:** `coverage` covers Poland, and `calendar` and `workdays` — Poland only
> (Polish holidays and Polish business days). Other countries are not supported.

| Endpoint | What it does | Documentation |
|---|---|---|
| `GET /api/v1/coverage` | whether an address is within range and how long the drive takes | [docs/coverage.en.md](docs/coverage.en.md) |
| `GET /api/v1/calendar` | public holidays and the liturgical calendar | [docs/calendar.en.md](docs/calendar.en.md) |
| `GET /api/v1/workdays` | business days: the date N days later and the count between two dates | [docs/workdays.en.md](docs/workdays.en.md) |

Optional: the coverage widget for static sites — [docs/widget.en.md](docs/widget.en.md).

## Quick start

```bash
curl "https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60"
curl "https://moeit.eu/api/v1/calendar?year=2027&calendar=public"
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&add=5"
```

The response is always JSON. With `ok: true` you get the data; with `ok: false`
you get an error code, a message and the `api@moeit.eu` contact.

## Shared rules

Headers, CORS, the error envelope, privacy, credit and versioning are described
in [docs/common.en.md](docs/common.en.md). They are not repeated in every
document.

## Data and licence

- Postal codes: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Calendar: rules based on the Polish Act on non-working days; movable dates are
  computed with the Easter algorithm. Details: [ATTRIBUTION.md](ATTRIBUTION.md).
- Documentation, examples and implementation excerpts: [CC BY 4.0](LICENSE).
- The API and widget code are part of the moeIT service: [terms of use](https://moeit.eu/terms).

## Contact

Questions, bug reports and outages: [api@moeit.eu](mailto:api@moeit.eu).
