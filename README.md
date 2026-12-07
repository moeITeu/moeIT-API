# moeIT API

Kilka małych narzędzi w jednym miejscu. Każde działa osobno, bez rejestracji,
bez cookies i bez profilowania. Publiczne, bezpłatne, po polsku i po
angielsku.

> **Zakres:** `coverage` obejmuje Polskę, a `calendar` i `workdays` — wyłącznie
> Polskę (polskie święta i polskie dni robocze). Inne kraje nie są obsługiwane.

| Endpoint | Co robi | Dokumentacja |
|---|---|---|
| `GET /api/v1/coverage` | czy adres mieści się w zasięgu i ile trwa dojazd | [docs/coverage.md](docs/coverage.md) |
| `GET /api/v1/calendar` | święta państwowe i kalendarz liturgiczny | [docs/calendar.md](docs/calendar.md) |
| `GET /api/v1/workdays` | dni robocze: data po N dniach i liczba dni między datami | [docs/workdays.md](docs/workdays.md) |

Opcjonalnie: widget zasięgu dla stron statycznych — [docs/widget.md](docs/widget.md).

## Szybki start

```bash
curl "https://moeit.eu/api/v1/coverage?base=37-300&postcode=39-400&radius=60"
curl "https://moeit.eu/api/v1/calendar?year=2027&calendar=public"
curl "https://moeit.eu/api/v1/workdays?from=2026-12-01&add=5"
```

Odpowiedź to zawsze JSON. Przy `ok: true` dostajesz dane, przy `ok: false` —
kod błędu, komunikat i kontakt `api@moeit.eu`.

## Wspólne zasady

Nagłówki, CORS, format błędów, prywatność, kredyt i wersjonowanie opisuje
[docs/common.md](docs/common.md). Nie powtarzamy ich w każdej dokumentacji.

## Dane i licencja

- Kody pocztowe: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Kalendarz: reguły oparte na ustawie o dniach wolnych od pracy; daty ruchome
  liczone algorytmem Wielkanocy. Szczegóły: [ATTRIBUTION.md](ATTRIBUTION.md).
- Dokumentacja, przykłady i wycinki implementacji: [CC BY 4.0](LICENSE).
- Kod API i widget są częścią usługi moeIT: [warunki korzystania](https://moeit.eu/terms).

## Kontakt

Pytania, zgłoszenia błędów i awarie: [api@moeit.eu](mailto:api@moeit.eu).
