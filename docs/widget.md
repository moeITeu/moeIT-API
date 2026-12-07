# Widget „Zasięg i dojazd”

Wersja polska. [English version](widget.en.md).

Widget to dwie linijki wklejone w stronę klienta. Sam pobiera dane z publicznego
API, sam pokazuje wynik, atrybucję i kredyt „Dojazd: moeit.eu”. Nie używa cookies,
localStorage ani analityki.

## 1. Wklejenie

```html
<div class="moeit-coverage"
     data-base="37-300"
     data-radius="60"
     data-phone=""
     data-lang="pl"></div>
<script src="https://moeit.eu/coverage-widget.js?v=2" defer></script>
```

- `defer` — skrypt nie blokuje renderowania strony.
- `?v=2` — numer wersji; podbij go, gdy zmienisz widget na serwerze (cache w
  przeglądarce).
- Widget musi być wczytany z `moeit.eu` — adres API wyprowadza z adresu skryptu.

## 2. Parametry

| Atrybut | Wymagany | Domyślnie | Opis |
|---|---|---|---|
| `data-base` | tak | — | Kod pocztowy bazy, np. `37-300`. |
| `data-radius` | nie | `50` | Promień zasięgu w kilometrach (1–200). |
| `data-phone` | nie | — | Numer telefonu klienta. Pojawia się, gdy adres jest poza zasięgiem. |
| `data-lang` | nie | język strony | `pl` albo `en` — język formularza i komunikatów. |

## 3. Co widget pokazuje

1. **Formularz** — pole na kod pocztowy i przycisk („Sprawdź dojazd” / „Check coverage”).
2. **Wynik** — gotowe zdanie z API, miejscowości bazy i sprawdzanego adresu oraz
   nota o tym, że czas dojazdu to szacunek.
3. **Telefon klienta** — tylko gdy adres jest poza zasięgiem i podano `data-phone`.
4. **Awaria** — gdy API nie odpowiada, pokazujemy `api@moeit.eu` (bez numeru
   telefonu w kodzie awarii).
5. **Kredyt i atrybucja** — zawsze widoczne:
   „Dojazd: moeit.eu” oraz „Dane: GeoNames (CC BY 4.0)” z linkami.
6. **Info o przybliżeniu** — gdy kod nie jest w bazie GeoNames, widget dopisuje
   ostrzeżenie z dokładnością przybliżenia (pole `approximate` w odpowiedzi API).

## 4. Prywatność

- Widget nie ustawia plików cookie, nie zapisuje niczego w localStorage ani
  sessionStorage, nie wysyła danych do analitycznych usług.
- Do `moeit.eu` leci zapytanie zawierające: kod wpisany przez odwiedzającego,
  kod bazowy, promień i język. Żadnych danych osobowych.
- API nie loguje zapytań i nie wiąże ich z adresem IP.

**Dopisz do swojej polityki prywatności**, że przy sprawdzaniu zasięgu zapytanie
 trafia do `moeit.eu`. Wariant pobierania danych po stronie serwera nie wymaga
tej informacji.

## 5. Content Security Policy

Jeśli Twoja strona ma restrykcyjne CSP, dodaj:

```
script-src  'self' https://moeit.eu;
connect-src 'self' https://moeit.eu;
style-src   'self' 'unsafe-inline';
```

- `script-src` — widget wczytuje się z `moeit.eu`.
- `connect-src` — widget odpytuje API z `moeit.eu`.
- `style-src 'unsafe-inline'` — widget wstrzykuje własne style do `document.head`.

Jeśli używasz wariantu serwerowego (sam renderujesz wynik), potrzebujesz tylko
tego, co Twoja strona już dopuszcza — widget wtedy w ogóle nie jest potrzebny.

## 6. Wygląd

Widget wstrzykuje własne style i korzysta ze zmiennych CSS:

```css
:root {
  --accent-primary: #0056b3;
}
```

Jeśli Twoja strona używa tej zmiennej, przycisk i akcenty dostaną kolor marki.
W razie potrzeby nadpisz klasy widgetu:

```css
.moeit-cov-button { /* ... */ }
.moeit-cov-credit { /* ... */ }
```

Lista klas: `.moeit-coverage`, `.moeit-cov-form`, `.moeit-cov-label`,
`.moeit-cov-row`, `.moeit-cov-input`, `.moeit-cov-button`, `.moeit-cov-result`,
`.moeit-cov-place`, `.moeit-cov-note`, `.moeit-cov-credit`.

## 7. Widget a wariant serwerowy

| | Widget | Po stronie serwera |
|---|---|---|
| Instalacja | dwie linijki | pobranie JSON + własny szablon |
| JavaScript w przeglądarce | tak | nie (albo twój własny) |
| Dane osobowe | brak | brak |
| Informacja w polityce prywatności | tak (zapytanie do moeit.eu) | zależy od Twojej architektury |
| Atrybucja GeoNames | pokazuje widget | musisz pokazać sam |
| Najlepsze do | stron statycznych | wszystkiego, co renderuje się na serwerze |

Domyślnie zalecamy wariant serwerowy. Widget jest udogodnieniem tam, gdzie nie
ma warstwy backendowej.

## 8. Rozwiązywanie problemów

| Objaw | Przyczyna |
|---|---|
| Nic się nie pojawia | Brak `defer` przy skrypcie albo CSP blokuje `script-src`. |
| „Nie udało się sprawdzić” | API nie odpowiada albo CSP blokuje `connect-src`. |
| Adres zawsze „poza zasięgiem” | Zły `data-base` albo za mały `data-radius`. |
| Brak polskich znaków w miejscowościach | Kod strony nie ma `<meta charset="utf-8">`. |

Zgłoszenia i pytania: [api@moeit.eu](mailto:api@moeit.eu).
