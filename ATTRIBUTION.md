# Attrybucja i źródła danych

## Dane: GeoNames

Baza kodów pocztowych używana przez API pochodzi z projektu
[GeoNames](https://www.geonames.org/) — dane dla Polski (`PL.zip`).

- **Licencja:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
- **Autor danych:** GeoNames — The GeoNames database is licensed under CC BY 4.0.
- **Źródło:** <https://download.geonames.org/export/zip/PL.zip>

Wykazanie atrybucji jest **wymogiem licencji**. Każdy interfejs, który pokazuje
wynik z API, musi pokazywać:

```
Dane: GeoNames (CC BY 4.0)
```

albo po angielsku:

```
Data: GeoNames (CC BY 4.0)
```

W API atrybucja wraca w polu `attribution` (z tekstem gotowym do użycia,
nazwą źródła, licencją i adresami URL). Widget pokazuje ją sam — przy wariancie
serwerowym trzeba ją dodać do własnego szablonu.

Przykład znacznika:

```html
<p class="coverage-attribution">
  Dane: <a href="https://www.geonames.org/" rel="noopener noreferrer" target="_blank">GeoNames</a>
  (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a>)
</p>
```

## Dane: kalendarz

Kalendarz świąt państwowych nie jest kopią cudzej bazy. To zestaw **reguł**
opracowany na podstawie:

- **Ustawa z dnia 18 stycznia 1951 r. o dniach wolnych od pracy**
  (Dz.U. z 2020 r. poz. 1920, z późn. zm.) — tekst jednolity i nowelizacje.
- Daty ruchome (Wielkanoc, Zesłanie Ducha Świętego, Boże Ciało) liczone
  algorytmem Meeus/Jones/Butcher, a nie przepisywane z tabeli.

Każda odpowiedź zawiera `legalBasis`, `version`, `updated` i `validThrough`.
Zmiana prawa to zmiana jednej reguły i wersji — nie lista dat na kolejny rok.
Przykład: Wigilia stała się dniem wolnym od 1 lutego 2025 r. (ustawa z 6 grudnia
2024 r., Dz.U. 2024 poz. 1965). Źródło reguł wraca też w polu `attribution`
(`text`, `name`, `url`) — pokaż je przy wyniku.

Kalendarz liturgiczny (`calendar=catholic`) opiera się na *General Roman
Calendar*. Lokalne odpusty, wspomnienia patronów parafii i uroczystości
diecezjalne są danymi klienta — nie częścią API. Źródło reguł: Stolica
Apostolska / *Calendarium Romanum Generale*.

Dane kalendarza są faktami prawnymi i liturgicznymi; nie rościmy sobie prawa do
wyłączności na nie. Wersja reguł i data sprawdzenia są podane w odpowiedzi, żeby
klient wiedział, na czym pracuje.

## Kredyt technologiczny

Interfejs może (i powinien) pokazywać kredyt technologiczny:

```
Dojazd: moeit.eu
```

albo po angielsku:

```
Coverage: moeit.eu
```

Dla kalendarza i dni roboczych odpowiednio:

```
Kalendarz: moeit.eu          Calendar: moeit.eu
Kalendarz liturgiczny: moeit.eu   Liturgical calendar: moeit.eu
Dni robocze: moeit.eu        Business days: moeit.eu
```

To kredyt technologiczny za moduł, a nie nagroda, sponsoring ani informacja
o płatności. W API zwraca go pole `credit`.

## Znaki towarowe

Nazwa „moeIT” i logo moeIT pozostają własnością moeIT. Licencja CC BY 4.0
dotyczy dokumentacji i przykłady w tym repozytorium — nie obejmuje znaków
towarowych ani sposobu używania nazwy w komercyjnym produkcie klienta.
Kredyt „Dojazd: moeit.eu” jest dozwolonym użyciem technologicznym; nie
oznacza sponsoringu ani rekomendacji.

## Dane wygenerowane

Pozycje kodów pocztowych w zbiorze GeoNames bywają przypisane do miejscowości
albo do większych jednostek administracyjnych. MoeIT uśrednia współrzędne
w obrębie jednego kodu i odrzuca pozycje odstające, żeby jednemu kodowi
odpowiadała jedna sensowna miejscowość.

## Kody, których nie ma w GeoNames

GeoNames nie zawiera **każdego** kodu, który w Polsce naprawdę działa — brakuje
kodów ulicznych w dużych miastach (`00-001` Warszawa), kodów skrytek (`00-950`)
i części kodów, które w rejestrze PNA mają inny numer. W rejestrze opartym na
GUS TERYT i spisie PNA jest ich około 3,2 tys.

Dla takich kodów API **przybliża** położenie do środka okręgu pocztowego
(pierwsze dwie cyfry kodu) i mówi wprost, że wynik jest przybliżony: pola
`approximate`, `uncertaintyKm` i `approximateFrom` w odpowiedzi. Nie jest to
naruszenie licencji — nie dopisujemy danych GeoNames, tylko wskazujemy miejsce,
w którym GeoNames nic nie ma.

Oficjalny spis PNA jest produktem komercyjnym, którego nie wolno redystrybuować,
dlatego baza opiera się na otwartych danych GeoNames (CC BY 4.0).
