# Coverage & Travel Time widget

English version. [Wersja polska](widget.md).

The widget is two lines pasted into a client page. It fetches the public API on
its own, renders the answer, the attribution and the “Coverage: moeit.eu” credit.
No cookies, no localStorage, no analytics.

## 1. Embedding

```html
<div class="moeit-coverage"
     data-base="37-300"
     data-radius="60"
     data-phone=""
     data-lang="en"></div>
<script src="https://moeit.eu/coverage-widget.js?v=2" defer></script>
```

- `defer` — the script never blocks rendering.
- `?v=2` — version number; bump it when the widget changes on the server (browser
  cache).
- The widget must be loaded from `moeit.eu` — it derives the API origin from the
  script URL.

## 2. Parameters

| Attribute | Required | Default | Description |
|---|---|---|---|
| `data-base` | yes | — | Base postal code, e.g. `37-300`. |
| `data-radius` | no | `50` | Coverage radius in kilometres (1–200). |
| `data-phone` | no | — | Client phone number. Shown when the address is out of range. |
| `data-lang` | no | page language | `pl` or `en` — widget language. |

## 3. What the widget shows

1. **A form** — postal code field and a button (“Sprawdź dojazd” / “Check coverage”).
2. **The result** — the sentence prepared by the API, the base and checked place
   names, and a note saying the travel time is an estimate.
3. **The client phone** — only when the address is out of range and `data-phone`
   is set.
4. **On failure** — `api@moeit.eu` is shown (no phone number in the failure path).
5. **Credit and attribution** — always visible: “Coverage: moeit.eu” and
   “Data: GeoNames (CC BY 4.0)”, both linked.
6. **Approximation notice** — when the code is not in the GeoNames dataset, the
   widget adds a warning with the accuracy of the approximation (the
   `approximate` field of the API response).

## 4. Privacy

- The widget sets no cookies, stores nothing in localStorage or sessionStorage and
  sends nothing to analytics services.
- The request to `moeit.eu` carries: the code typed by the visitor, the base code,
  the radius and the language. No personal data.
- The API does not log queries and does not link them to an IP address.

**Add a note to your privacy policy** saying that a coverage check sends a request
to `moeit.eu`. The server-side variant does not need that note.

## 5. Content Security Policy

If your site uses a strict CSP, add:

```
script-src  'self' https://moeit.eu;
connect-src 'self' https://moeit.eu;
style-src   'self' 'unsafe-inline';
```

- `script-src` — the widget is loaded from `moeit.eu`.
- `connect-src` — the widget calls the API on `moeit.eu`.
- `style-src 'unsafe-inline'` — the widget injects its own styles into
  `document.head`.

If you use the server-side variant (you render the result yourself), you only need
what your site already allows — and the widget is not needed at all.

## 6. Appearance

The widget injects its own styles and uses CSS variables:

```css
:root {
  --accent-primary: #0056b3;
}
```

If your site defines that variable, the button and the accents pick up the brand
colour. Override the widget classes if you need to:

```css
.moeit-cov-button { /* ... */ }
.moeit-cov-credit { /* ... */ }
```

Class list: `.moeit-coverage`, `.moeit-cov-form`, `.moeit-cov-label`,
`.moeit-cov-row`, `.moeit-cov-input`, `.moeit-cov-button`, `.moeit-cov-result`,
`.moeit-cov-place`, `.moeit-cov-note`, `.moeit-cov-credit`.

## 7. Widget vs. server-side rendering

| | Widget | Server-side |
|---|---|---|
| Installation | two lines | fetch JSON + your own template |
| JavaScript in the browser | yes | no (or your own) |
| Personal data | none | none |
| Privacy policy note | yes (request to moeit.eu) | depends on your setup |
| GeoNames attribution | rendered by the widget | you have to render it |
| Best for | static sites | anything rendered on the server |

We recommend the server-side variant by default. The widget is a convenience for
sites without a backend layer.

## 8. Troubleshooting

| Symptom | Cause |
|---|---|
| Nothing appears | Missing `defer`, or CSP blocks `script-src`. |
| “Could not check the coverage” | The API did not answer, or CSP blocks `connect-src`. |
| Every address is “outside the range” | Wrong `data-base` or too small `data-radius`. |
| Place names lack Polish characters | The page is missing `<meta charset="utf-8">`. |

Questions and reports: [api@moeit.eu](mailto:api@moeit.eu).
