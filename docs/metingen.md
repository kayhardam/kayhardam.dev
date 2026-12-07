# Metingen

Alle metingen per fase, met datum en commit. Zoals in Coachboard.

## Fase 1: basis (17 oktober 2026)

### Meetomgeving

- Node 22.22.2, npm 10.9.7, Astro 7.4, op een Mac.
- `npm run verify` groen: 2 testbestanden met 12 tests, 3 pagina's, 9 interne links.
- `npm run e2e` groen: 44 tests (22 per browser, Pixel 7 en iPhone 15).

### Groottes (`dist/`)

Gzip met Node `zlib` op standaardniveau, in KB (1000 bytes). Lettertypen raw (woff2 is al gecomprimeerd). Astro zet alle CSS inline in de HTML, dus de HTML telt de CSS mee.

| Pagina | HTML gzip | CSS-bestanden | JS |
|---|--:|--:|--:|
| `/` | 2,2 | 0 | 0 |
| `/en/` | 2,2 | 0 | 0 |
| `/404.html` | 1,8 | 0 | 0 |

| Lettertype | Raw |
|---|--:|
| Barlow Condensed 600, Latijn (woff2) | 22,3 |
| Barlow Condensed 700, Latijn (woff2, preload) | 22,4 |

### Budgetten (`scripts/check-budget.mjs`)

Gemeten plus ongeveer 15%: HTML 2,55 KB per pagina, CSS-bestanden 1,0 KB per pagina, een lettertype 25,8 KB. Geen enkel script.

### Lighthouse (18 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-1-basis-kayhardam-site.hardamkay.workers.dev/`, commit `479e57e`. Eén run per pagina en methode.

De 404-pagina is gemeten op `/404`: Lighthouse weigert een pagina met status 404 ("unable to reliably load the page"). `/404` geeft dezelfde HTML als een ontbrekende URL (vergeleken met `cmp`), maar met status 200.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 96 / 58 | 100 / 100 / 96 / 58 |
| `/en/` | 100 / 100 / 96 / 58 | 100 / 100 / 96 / 58 |
| 404 (`/404`) | 100 / 100 / 96 / 54 | 100 / 100 / 96 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 0,9 s / 1,2 s / 0 ms / 0,024 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 0,8 s |
| `/en/` | 0,9 s / 1,2 s / 0 ms / 0,018 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 0,8 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,9 s |

**SEO, verwacht lager op de preview.** Twee audits falen op alle drie de pagina's:

- `is-crawlable` ("Page is blocked from indexing"): de preview stuurt `X-Robots-Tag: noindex` (gecontroleerd met `curl -I` op `/`, `/en/` en een ontbrekende URL). Cloudflare zet die header op preview-URLs; hij staat niet in `public/_headers`. De 404-pagina heeft daarnaast zelf `<meta name="robots" content="noindex">`, en die hoort te blijven. Op het eigen domein (fase 6) valt de header weg voor `/` en `/en/`.
- `meta-description` ("Document does not have a meta description"): er is nog geen meta description. De teksten komen in fase 6.

De 404 scoort 54 in plaats van 58 omdat de `canonical`-audit daar niet meetelt (geen canonical, terecht), zodat de twee fouten zwaarder wegen.

**Best Practices 96:** `errors-in-console`, door een 404 op `/favicon.ico`. Er is nog geen favicon; het logo "KH" komt volgens de brief ook als favicon.

**404 met curl:** Cloudflare geeft de 404-pagina alleen bij een navigatie (`Sec-Fetch-Mode: navigate`, wat een browser stuurt). Zonder die header geeft een ontbrekende URL de tekst "Not found" (9 bytes), ook met status 404. `e2e/notfound.spec.ts` slaagt tegen de preview.

## Fase 2: de pagina (18 oktober 2026)

### Meetomgeving

- Node 22.22.2, npm 10.9.7, Astro 7.4, op een Mac.
- `npm run verify` groen: 4 testbestanden met 23 tests, 3 pagina's, 9 interne links.
- `npm run e2e` groen: 132 tests (66 per browser, Pixel 7 en iPhone 15).

### Groottes (`dist/`)

Gemeten zoals in fase 1. Alle CSS staat nu in de pagina (`build.inlineStylesheets: "always"`): zonder die instelling zet Astro hem boven 4 KB in een los bestand, met een extra request dat het renderen blokkeert.

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS |
|---|--:|--:|--:|--:|
| `/` | 13,5 | 4,1 | 0 | 0 |
| `/en/` | 13,6 | 4,1 | 0 | 0 |
| `/404.html` | 3,9 | 1,8 | 0 | 0 |

De lettertypen zijn ongewijzigd: 22,3 KB (600) en 22,4 KB (700, preload).

### Budgetten (`scripts/check-budget.mjs`)

HTML van 2,55 naar **4,8 KB** per pagina: 4,15 KB gemeten plus 15%. De reden: alle teksten van de pagina en de CSS van de vier secties en de kaart komen erbij. De andere budgetten blijven gelijk.

### Het eerste scherm

De onderkant van de hero-knop, gemeten in de e2e-browsers (NL en EN gelijk):

| Toestel | Venster | Kaart | Onderkant knop | Over |
|---|---|--:|--:|--:|
| iPhone 15 (WebKit) | 393×659 | 475,8 | 640,8 | 18 |
| Pixel 7 (Chromium) | 412×839 | 491,1 | 656,1 | 183 |

### Lighthouse (18 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-2-pagina-kayhardam-site.hardamkay.workers.dev/`, commit `3e3d849`. De HTML van `/` op de preview is gelijk aan die van de lokale build (gecontroleerd met `cmp`). Eén run per pagina en methode. De 404 is gemeten op `/404`, net als in fase 1.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 96 / 58 | 100 / 100 / 96 / 58 |
| `/en/` | 100 / 100 / 96 / 58 | 100 / 100 / 96 / 58 |
| 404 (`/404`) | 100 / 100 / 96 / 54 | 100 / 100 / 96 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,2 s / 1,3 s / 0 ms / 0,028 / 1,4 s | 0,8 s / 0,8 s / 0 ms / 0,028 / 0,8 s |
| `/en/` | 0,9 s / 1,2 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,021 / 0,8 s |
| 404 (`/404`) | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

**Dezelfde drie audits falen als in fase 1, met dezelfde oorzaak:** `is-crawlable` (de preview stuurt `X-Robots-Tag: noindex`), `meta-description` (fase 6) en `errors-in-console` (een 404 op `/favicon.ico`, fase 3).

**CLS:** de enige verschuiving is het statement onder het bord (`p.statement`, oorzaak "Web font loaded"). Als Barlow Condensed laadt, breekt het statement anders af. Het bord en de knop staan erboven en verschuiven niet (ook getest in `e2e/board-box.spec.ts`). Met 0,028 blijft dit ruim onder de grens van 0,1.

### Security tegen de preview

`E2E_BASE_URL=https://fase-2-pagina-kayhardam-site.hardamkay.workers.dev npx playwright test e2e/security.spec.ts`: 12 tests groen (Pixel 7 en iPhone 15). Geen CSP-fouten, niets van een ander domein, de security headers kloppen en de lettertypen komen van de site zelf.

## Fase 3: de beeldtaal (18 oktober 2026)

### Meetomgeving

- Node 22.22.2, npm 10.9.7, Astro 7.4, op een Mac.
- `npm run verify` groen: 5 testbestanden met 28 tests, 3 pagina's, 18 interne links (de drie iconen erbij, op elke pagina).
- `npm run e2e` groen: 258 tests, en 2 overgeslagen: de test op layout shifts draait alleen in Chromium (WebKit kent de Layout Instability API niet). `e2e/board-box.spec.ts` is ongewijzigd.

### Groottes (`dist/`)

Gemeten zoals in fase 1 en 2. De SVG's (logo, nummers, pass, veldlijnen, schot) en hun CSS staan in de pagina.

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS |
|---|--:|--:|--:|--:|
| `/` | 20,0 | 5,45 | 0 | 0 |
| `/en/` | 20,0 | 5,45 | 0 | 0 |
| `/404.html` | 4,1 | 1,9 | 0 | 0 |

| Icoon | Raw (bytes) |
|---|--:|
| `favicon.svg` | 388 |
| `favicon.ico` (16 en 32 px) | 1617 |
| `apple-touch-icon.png` (180 px) | 4866 |

De lettertypen zijn ongewijzigd: 22,3 KB (600) en 22,4 KB (700, preload).

### Budgetten (`scripts/check-budget.mjs`)

- HTML van 4,8 naar **6,3 KB** per pagina: 5,45 KB gzip gemeten, plus 15%. De reden: de SVG's van de beeldtaal en hun CSS staan in de pagina. Een externe sprite zou een extra request kosten.
- Nieuw: **Icon 5,6 KB** per bestand (raw), voor de drie iconen: 4,9 KB voor `apple-touch-icon.png`, de grootste, plus 15%.

### Lighthouse (18 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-3-beeldtaal-kayhardam-site.hardamkay.workers.dev/`, commit `29f3600`. De HTML van `/` op de preview is gelijk aan die van de lokale build (`cmp`). Eén run per pagina en methode. De 404 is gemeten op `/404`, net als in fase 1.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| `/en/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 0,9 s / 1,2 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 0,8 s |
| `/en/` | 1,2 s / 1,3 s / 0 ms / 0 / 1,3 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 0,8 s |
| 404 (`/404`) | 0,9 s / 1,2 s / 0 ms / 0 / 1,0 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

**Best Practices 100:** de favicon is er, dus de 404 op `/favicon.ico` en de consolefout zijn weg.

**SEO blijft 58 / 54**, met dezelfde twee audits als in fase 1 en 2: `is-crawlable` (de preview stuurt `X-Robots-Tag: noindex`) en `meta-description` (fase 6).

**CLS:** de enige verschuiving is nog steeds het statement (`p.statement`, "Web font loaded"), 0,024 en 0,018. De header, de kaart, de knop, de nummers en de pass verschuiven niet; `e2e/art.spec.ts` test dat met vertraagde lettertypen.

### Tegen de preview

`E2E_BASE_URL=https://fase-3-beeldtaal-kayhardam-site.hardamkay.workers.dev npx playwright test e2e/security.spec.ts e2e/icons.spec.ts`: 30 tests groen (Pixel 7 en iPhone 15). Geen CSP-fouten, niets van een ander domein, de security headers kloppen, de drie iconen geven 200 met het goede type (`favicon.ico` als `image/vnd.microsoft.icon`), en geen consolefouten of mislukte verzoeken.

## Fase 4: het speelbord zonder JavaScript (18 oktober 2026)

### Meetomgeving

- Node 22.22.2, npm 10.9.7, Astro 7.4, Svelte 5, op een Mac.
- `npm run verify` groen: `astro check` en `svelte-check` zonder fouten of waarschuwingen, 10 testbestanden met 80 tests, 3 pagina's, 18 interne links.
- `npm run e2e` groen: 314 tests, en 2 overgeslagen (de test op layout shifts, alleen Chromium). `e2e/board-box.spec.ts` is ongewijzigd.

### Groottes (`dist/`)

Gemeten zoals in de vorige fasen. De kaart is bij de build gerenderd: het veld als SVG (13 spelers, de lijnen, een pijl), de legenda, de knoppen en hun CSS staan in de pagina. Er komt geen JavaScript bij.

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS |
|---|--:|--:|--:|--:|
| `/` | 28,8 | 6,76 | 0 | 0 |
| `/en/` | 28,8 | 6,74 | 0 | 0 |
| `/404.html` | 4,2 | 2,0 | 0 | 0 |

De kaart kost dus 1,3 KB gzip (van 5,45 naar 6,76 KB). De lettertypen en de iconen zijn ongewijzigd.

### Budgetten (`scripts/check-budget.mjs`)

- HTML van 6,3 naar **7,8 KB** per pagina: 6,76 KB gzip gemeten, plus 15%. De reden: de kaart met het veld en de CSS ervan staan in de pagina.
- Scripts blijft **0**. Het JS-budget komt in fase 5, met het island.

### Lighthouse (18 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-4-speelbord-kayhardam-site.hardamkay.workers.dev/`, commit `001b5db`. De HTML van `/` en `/en/` op de preview is gelijk aan die van de lokale build (`cmp`). Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| `/en/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,2 s / 1,2 s / 0 ms / 0,024 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 0,9 s |
| `/en/` | 1,2 s / 1,2 s / 0 ms / 0,018 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 0,9 s |
| 404 (`/404`) | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,9 s |

**SEO blijft 58 / 54**, met dezelfde twee audits als in de vorige fasen: `is-crawlable` (de preview stuurt `X-Robots-Tag: noindex`) en `meta-description` (fase 6).

**CLS:** precies als in fase 3. De enige verschuiving is het statement (`p.statement`, "Web font loaded"): 0,024 en 0,018. De kaart, met zijn nieuwe inhoud, verschuift niet.

### Tegen de preview

`E2E_BASE_URL=https://fase-4-speelbord-kayhardam-site.hardamkay.workers.dev npx playwright test e2e/security.spec.ts e2e/board.spec.ts`: 68 tests groen (Pixel 7 en iPhone 15). Er zijn geen CSP-fouten en niets komt van een ander domein. De security headers kloppen. De kaart toont stap 1 van de link van de knop, ook zonder JavaScript, en de pagina laadt geen script.

CI (`verify` en `e2e`, op Linux) is groen op dezelfde commit. Daar is `system-ui` een ander lettertype, en ook dan passen alle acht zinnen op 320 px in twee regels.

## Fase 5: het speelbord speelt af (19 oktober 2026)

### Meetomgeving

- Node 22.22.2, Astro 7.4, Svelte 5.57, `@astrojs/svelte` 9.1, Vite 8.3 (Rolldown), op een Mac.
- `npm run verify` groen: `astro check` en `svelte-check` zonder fouten of waarschuwingen, 11 testbestanden met 95 tests, 3 pagina's.
- `npm run e2e` groen: 407 tests, en 3 overgeslagen (de tests op layout shifts, alleen Chromium). `e2e/board-box.spec.ts` is ongewijzigd en groen terwijl het bord speelt.

### Groottes (`dist/`)

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS (gzip) |
|---|--:|--:|--:|--:|
| `/` | 41,7 | 9,62 | 0 | 21,24 |
| `/en/` | 41,6 | 9,58 | 0 | 21,24 |
| `/404.html` | 4,2 | 2,0 | 0 | 0 |

De HTML van `.board` is byte voor byte die van fase 4. De HTML groeit met 2,86 KB gzip. Dat komt van:
- de twee inline scripts van Astro (2,1 KB);
- de props van het island: het bord, de legenda en de teksten, 0,57 KB;
- de `<astro-island>`-tag en de `<style>` met `display: contents`.

**De JS-bestanden** (alle drie uit `/_astro/`; er zijn geen andere):

| Bestand | Wat | Raw | Gzip |
|---|---|--:|--:|
| `BoardCard.Cp5cfyet.js` (`component-url`) | de kaart, met `Court.svelte`, `play.ts`, `moves.ts`, `geometry.ts`, `viewer.ts` en `viewerIcons.ts` | 15,80 KB | 6,34 KB |
| `client.Bx5JppYJ.js` (gedeeld) | de runtime van Svelte | 37,39 KB | 14,40 KB |
| `client.svelte.CiYiP-Fg.js` (`renderer-url`) | de Svelte-renderer van Astro | 0,89 KB | 0,50 KB |
| **Samen** | | 54,07 KB | **21,24 KB** |

Lazy JS: 0. De lettertypen en de iconen zijn ongewijzigd.

### Budgetten (`scripts/check-budget.mjs`)

- **JS per pagina: 24,4 KB** (21,24 KB plus 15%). Het budget telt de bestanden uit `component-url` en `renderer-url` plus alles wat die statisch importeren.
- **Lazy JS: 0.**
- **All JS** (elke `.js` in `/_astro/`): 24,4 KB.
- **HTML van 7,8 naar 11,1 KB** per pagina (9,62 KB plus 15%). De reden: de scripts van Astro en de props van het island.
- **Scripts: 0 fouten.** De regels:
  - hoogstens één island per pagina, en dat is `BoardCard` met `client="visible"`;
  - geen island op de 404-pagina;
  - een inline script alleen met het island, hoogstens twee;
  - geen `<script src>` en geen `modulepreload`.

### Lighthouse (19 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-5-afspelen-kayhardam-site.hardamkay.workers.dev/`, commit `a16abf9`. De HTML op de preview is gelijk aan die van de lokale build, op de `uid` van het island na: die maakt Astro bij elke build opnieuw. Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| `/en/` | 100 / 100 / 100 / 58 | 100 / 100 / 100 / 58 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 1,1 s / 1,1 s / 0 ms / 0,018 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO blijft 58 / 54**, met dezelfde twee audits als in fase 4: `is-crawlable` (de preview stuurt `X-Robots-Tag: noindex`) en `meta-description` (fase 6).
- **CLS:**
  - de enige verschuiving is, net als in fase 4, het statement (`p.statement`, "Web font loaded");
  - de kaart verschuift niet, ook niet terwijl hij speelt;
  - in de simulated run van `/` was het lettertype er op tijd: CLS 0.
- **Speed Index (devtools): van 0,9 naar 1,1 s.** Het bord blijft bewegen, dus het beeld is pas later "af". FCP en LCP blijven gelijk.
- **Main thread (devtools):**
  - van 0,2 naar 1,1 s. Dat is vooral het afspelen tijdens de meting;
  - één lange taak: 75 ms op 678 ms (`/`) en 66 ms op 704 ms (`/en/`);
  - TBT blijft 0 ms.

**De waterval** (devtools, `/`, ms na de start):

| Bestand | Begint | Klaar | Over de lijn |
|---|--:|--:|--:|
| `BoardCard.….js` | 794 | 1472 | 7,6 KB |
| `client.svelte.….js` (renderer) | 794 | 1386 | 1,2 KB |
| `client.….js` (runtime) | 1390 | 2037 | 15,9 KB |

- De kaart en de renderer beginnen tegelijk, na de eerste paint (0,8 s).
- De runtime begint pas als de renderer binnen is: twee lagen, zoals het plan voorspelde.
- Zonder `modulepreload` (hoofdstuk 8 van het plan). Tot de JS er is, staat stap 1 er al, compleet, met de knoppen uit.

### Tegen de preview

`E2E_BASE_URL=https://fase-5-afspelen-kayhardam-site.hardamkay.workers.dev npx playwright test e2e/security.spec.ts e2e/board.spec.ts e2e/play.spec.ts`: 161 tests groen en 1 overgeslagen (layout shifts, alleen Chromium), in Pixel 7 en iPhone 15. Wat dat bevestigt:
- geen CSP-fouten, ook niet met het island en zijn drie scripts, en niets komt van een ander domein;
- de pagina laadt alleen de scripts van het island;
- het bord speelt, stopt en pauzeert zoals lokaal;
- de volgorde van `aria-live` en de zin klopt.

CI (`verify` en `e2e`, op Linux) is groen op dezelfde commit.

## Fase 6: de livegang (21 oktober 2026)

### Meetomgeving

- Node 22.22.2, Astro 7.4, `@astrojs/sitemap` 3.7.4, sharp 0.35, Playwright (Chromium en WebKit), Wrangler 4.151.1, op een Mac.
- `npm run verify` groen bij elke commit: `astro check` en `svelte-check` zonder fouten of waarschuwingen, 12 testbestanden met 103 tests, 3 pagina's.
- `npm run e2e` groen: 419 tests, en 3 overgeslagen (de tests op layout shifts, alleen Chromium).
- `npx wrangler deploy --dry-run` slaagt met `routes` (`kayhardam.dev` als Custom Domain).

### Groottes (`dist/`)

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS (gzip) |
|---|--:|--:|--:|--:|
| `/` | 42,2 | 9,80 | 0 | 21,24 |
| `/en/` | 42,2 | 9,75 | 0 | 21,24 |
| `/404.html` | 4,2 | 2,0 | 0 | 0 |

- De HTML groeit met 0,18 KB gzip (`/`): de description en de Open Graph-tags. Het fotovak dat weg is, scheelt een paar regels CSS. Dat is wat het prototype mat.
- **De deelafbeeldingen** (raw, 1200 × 630, RGB zonder alfakanaal, geen palet): `og-nl.png` 48,75 KB, `og-en.png` 48,58 KB. Het logo en de kaart staan in het midden van de hoogte: 65 px boven (de eerste lichte pixel van het logo) en 65 px onder (de onderkant van de kaart, zonder de schaduw).
- `robots.txt` 73 B, `sitemap-index.xml` 184 B, `sitemap-0.xml` 723 B.
- JS, lettertypen en iconen zijn ongewijzigd.

### Budgetten (`scripts/check-budget.mjs`)

- **Nieuw: Share image, 56,1 KB** (48,75 KB plus 15%), raw, voor elke `og-*.png` in de root.
- **HTML blijft 11,1 KB.** De rest is ongewijzigd.

### Over mij zonder fotovak

De hoogte van de sectie (px, NL, met reduced motion), gelijk aan "Na2" in het plan:

| iPhone 15 | Pixel 7 | 360 | 768 | 1280 |
|--:|--:|--:|--:|--:|
| 615 (EN 614) | 584 | 615 | 459 | 694 |

Met het fotovak (fase 5) was dat 1080, 1049, 1065, 924 en 694.

### Lighthouse (21 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-6-livegang-kayhardam-site.hardamkay.workers.dev/`, commit `6a19ea5`. De HTML op de preview is gelijk aan die van de lokale build, op de `uid` van het island na. Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/en/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO van 58 naar 66** op `/` en `/en/`: `meta-description` slaagt nu. Alleen `is-crawlable` faalt nog, omdat de preview `X-Robots-Tag: noindex` stuurt. Het plan verwachtte hier 58; dat was te laag, want het rekende `meta-description` nog als fout. De echte meting (verwacht 100) is op productie.
- **De 404 blijft 54:** `noindex` en geen description, zo bedoeld (afwijking 3).
- Performance, Accessibility en Best Practices blijven 100; de metrics zijn die van fase 5.

### Tegen de preview

`E2E_BASE_URL=https://fase-6-livegang-kayhardam-site.hardamkay.workers.dev npx playwright test e2e/security.spec.ts e2e/seo.spec.ts e2e/board.spec.ts e2e/play.spec.ts`: 177 tests groen en 1 overgeslagen (layout shifts, alleen Chromium), in Pixel 7 en iPhone 15. Wat dat bevestigt:
- geen CSP-fouten, niets van een ander domein;
- de meta-tags per taal, `og:image` als PNG van 1200 × 630, de 404 zonder description en Open Graph;
- `robots.txt` en de sitemap.

Content-Type op de preview: `robots.txt` `text/plain` (zonder `charset`; `wrangler dev` stuurt `text/plain; charset=utf-8`, en de tekst is ASCII), de sitemaps `application/xml`, de PNG's `image/png`, alle met de security headers.

## Fase 6: na de livegang (21 oktober 2026)

Gemeten op `https://kayhardam.dev`, na de merge van PR #7 (commit `bac26e0` op `main`). `dist/` is `npm run build` op die commit. Node 22.22.2, Lighthouse 13.5.0, headless Chrome 154, op een Mac.

### Met `curl`

| Controle | Verwacht | Gemeten |
|---|---|---|
| `curl -sI https://kayhardam.dev/` en `/en/` | 200; HSTS en de zes andere headers; geen `x-robots-tag` | **Klopt.** 200, `strict-transport-security: max-age=31536000` en de zes andere headers uit `_headers`, geen `x-robots-tag` |
| `curl -sI http://kayhardam.dev/en/` | 301 → `https://kayhardam.dev/en/` | **Klopt, na een correctie (zie hieronder).** Eerst 200; nu 301 → `https://kayhardam.dev/en/` |
| `curl -sI 'https://www.kayhardam.dev/en/?x=1'` | 301 → `https://kayhardam.dev/en/?x=1` | **Klopt** |
| `curl -sI http://www.kayhardam.dev/en/` | 301 → `https://www.…`, dan 301 → het kale domein | **Wijkt af, maar goed:** één 301, meteen naar `https://kayhardam.dev/en/`, ook nu Always Use HTTPS aan staat. De Redirect Rule vangt HTTP zelf al |
| `curl -sI https://kayhardam.dev/en` | 307 → `/en/` | **Klopt** |
| De 404 met `Sec-Fetch-Mode: navigate` (`/bestaat-niet/`) | 404, met de 404-pagina | **Klopt.** 404, de HTML gelijk aan `dist/404.html` (`cmp`) |
| De 404 zonder die header | "Not found" (fase 1) | **Wijkt af, maar goed:** ook 404 mét de 404-pagina (4241 B, `<title>Pagina niet gevonden \| Kay Hardam</title>`, `noindex`) |
| `/robots.txt` | `Allow: /` en de Sitemap-regel | **Klopt.** 200, `text/plain`, 73 B, met de security headers |
| `/sitemap-index.xml` → `/sitemap-0.xml` | precies `/` en `/en/`, met hreflang | **Klopt.** Beide 200, `application/xml`; `/` en `/en/`, elk met hreflang `nl` en `en` |
| `og:image` van `/` en `/en/` | absoluut op `https://kayhardam.dev`; 200, `image/png` | **Klopt.** `https://kayhardam.dev/og-nl.png` (48.750 B) en `og-en.png` (48.578 B): 200, `image/png`, byte voor byte gelijk aan `dist/` |
| canonical en `og:url` | absoluut, met `/` aan het eind | **Klopt.** `https://kayhardam.dev/` en `https://kayhardam.dev/en/`; hreflang `nl`, `en` en `x-default` (→ `/en/`) ook |

- `/404` geeft 200 en dezelfde HTML als `dist/404.html` (`cmp`); daarop meet Lighthouse.
- Cloudflare stuurt op elke response ook `report-to` en `nel` (Network Error Logging, `success_fraction` 0). Dat zijn headers, niets in de HTML.

### Van HTTP naar HTTPS

Bij de eerste meting gaf HTTP op het kale domein 200, de pagina zelf: Always Use HTTPS werkte niet. Kay heeft hem in de zone `kayhardam.dev` opnieuw aangezet. Gemeten om 17:37, een minuut later:

| URL | Gemeten |
|---|---|
| `http://kayhardam.dev/` | 301 → `https://kayhardam.dev/` |
| `http://kayhardam.dev/en/` | 301 → `https://kayhardam.dev/en/` |
| `http://kayhardam.dev/en/?x=1` | 301 → `https://kayhardam.dev/en/?x=1` |
| `http://kayhardam.dev/robots.txt` | 301 → `https://kayhardam.dev/robots.txt` |
| `http://www.kayhardam.dev/en/` | 301 → `https://kayhardam.dev/en/`, dan 200 |

- **Het kale domein:** Always Use HTTPS stuurt elke HTTP-URL met 301 naar dezelfde URL op `https://`, met het pad en de query.
- **www:** de Redirect Rule stuurt in één stap naar `https://kayhardam.dev`, met het pad. Een tweede stap via `https://www.…` is er niet.
- Ter controle gaf `http://handballcoachboard.com/en/` op hetzelfde moment 301 → `https://handballcoachboard.com/en/`.

### De placeholder-Worker

Worker `kayhardam-dev` is weg: Kay heeft hem verwijderd na de controles op productie.

### De HTML op productie is gelijk aan `dist/`

Met het commando uit het plan (de `uid` van het island weggelaten): `/ gelijk`, `/en/ gelijk`. Geen `cdn-cgi`, geen beacon, geen `email-protection`; `mailto:hallo@kayhardam.dev` staat er onveranderd op beide pagina's.

### E2E tegen productie

`E2E_BASE_URL=https://kayhardam.dev npx playwright test e2e/security.spec.ts e2e/seo.spec.ts e2e/board.spec.ts e2e/play.spec.ts`: 177 tests groen en 1 overgeslagen (layout shifts, alleen Chromium), in Pixel 7 en iPhone 15. Gelijk aan de preview.

### Lighthouse (21 oktober 2026)

Mobiel (standaard), één run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 0,9 s / 0,9 s / 0 ms / 0,018 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 100 op `/` en `/en/`,** zoals verwacht: geen `X-Robots-Tag` meer, en een description.
- **De 404 blijft 54:** `is-crawlable` (`noindex`) en `meta-description` falen, zo bedoeld (afwijking 3).
- Simulated `/en/` heeft deze keer CLS 0,018 (op de preview 0), gelijk aan devtools. Eén run; ruim onder 0,1.

## Fase 6: details (21 oktober 2026)

Het schot op doel bij Contact (`src/components/art/Shot.astro`): de lijn vanaf het midden van de KH-speler, een eigen groene driehoek als punt en de bal in het doel (variant B).

### Lighthouse (21 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-6-details-kayhardam-site.hardamkay.workers.dev/`, commit `0711158`. Eén run per pagina en methode; de eerste simulated run van `/` gaf `NO_NAVSTART` (geen trace) en is overgedaan. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/en/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,2 s / 1,2 s / 0 ms / 0,024 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 0,9 s / 1,1 s / 0 ms / 0,018 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 66 op `/` en `/en/`:** alleen `is-crawlable` faalt, omdat de preview `X-Robots-Tag: noindex` stuurt (zoals op de preview van fase 6; productie gaf 100).
- **De 404 blijft 54:** `is-crawlable` en `meta-description` falen, zo bedoeld (afwijking 3).
- Performance, Accessibility en Best Practices blijven 100; de metrics zijn die van fase 6.

### De deelafbeelding (`public/og.png`)

Eén afbeelding voor `/` en `/en/` in plaats van `og-nl.png` en `og-en.png`: het KH-logo (210 px) en 34 px daaronder KAYHARDAM.DEV (64 px), gestapeld in het midden. 1200 × 630, RGB zonder alfakanaal en zonder palet. De pagina laadt hem niet (alleen `og:image` verandert), dus Lighthouse is niet opnieuw gedraaid.

| | |
|---|---|
| Grootte | 16 735 bytes (16,7 KB); was 48,75 KB (`og-nl.png`) en 48,58 KB (`og-en.png`) |
| Pixels die niet navy zijn | x 388–811, y 170–460 |
| Marges | links 388, rechts 388, boven 170, onder 169 px |
| Logo / tussenruimte / tekst | y 170–379 (210 px), 380–413 (34 px), 414–460 (47 px, de hoofdletters) |
| Budget (`scripts/check-budget.mjs`) | 19,3 KB: gemeten plus 15%, was 56,1 KB |

Alles valt binnen het vierkant x 285–915: links 103 px en rechts 104 px ruimte.

## Fase 6: teksten (21 oktober 2026)

Nieuwe teksten voor Coachboard (de tweede alinea) en Over mij, in `src/i18n/nl.ts` en `src/i18n/en.ts`. De veldlijnen in Over mij en de passes staan op dezelfde plek ten opzichte van hun sectie; alleen de hoogte van de secties verandert met de tekst.

### Lighthouse (21 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-6-teksten-kayhardam-site.hardamkay.workers.dev/`, commit `eefd2a2`. Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/en/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,2 s / 1,2 s / 0 ms / 0,024 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 0,9 s / 1,1 s / 0 ms / 0 / 1,3 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,9 s / 1,2 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 66 op `/` en `/en/`:** alleen `is-crawlable` faalt, omdat de preview `X-Robots-Tag: noindex` stuurt (zoals bij fase 6: details).
- **De 404 blijft 54:** `is-crawlable` en `meta-description` falen, zo bedoeld (afwijking 3).
- Performance, Accessibility en Best Practices blijven 100; de metrics zijn die van fase 6: details.

### Zonder schot, en `text-wrap: pretty` (22 oktober 2026)

Twee commits: het schot op doel bij Contact is weg (`src/components/art/Shot.astro`, Kay), en `p { text-wrap: pretty; }` in `src/styles/base.css`, zodat er geen los woord op de laatste regel van een alinea staat. Het aantal regels verandert nergens op 320, 393 en 1280 px (NL en EN, Chromium en WebKit); alleen het laatste woord krijgt een of meer woorden mee.

| Pagina | HTML raw | HTML gzip | CSS-bestanden | JS (gzip) |
|---|--:|--:|--:|--:|
| `/` | 40,75 | 9,63 | 0 | 21,24 |
| `/en/` | 40,73 | 9,57 | 0 | 21,24 |

- De HTML wordt 0,25 KB gzip kleiner (`/`: van 9,88 bij commit `1fef84c`): de SVG van het schot en zijn CSS. `text-wrap: pretty` voegt een paar bytes toe.
- De budgetten blijven: HTML 11,1 KB.

### Lighthouse, zonder schot (22 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-6-teksten-kayhardam-site.hardamkay.workers.dev/`, commit `9fd8115` (de site is die van `0ba2fc2`). Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/en/` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 66 op `/` en `/en/`:** alleen `is-crawlable` faalt (de preview stuurt `X-Robots-Tag: noindex`). **De 404 blijft 54:** `is-crawlable` en `meta-description`, zo bedoeld.
- Performance, Accessibility en Best Practices blijven 100. De CLS met devtools is dezelfde als bij `eefd2a2` (0,024 en 0,018).

## Fase 7: de foto (22 oktober 2026)

De foto in Over mij, rond met een witte rand van 5 px, via `<Picture>` uit `astro:assets`. Het grid en veldlijnen B zijn terug.

### Het origineel en de schone kopie

- **Het origineel** (`screenshots/foto/`, buiten git): 799 × 799, JPEG. EXIF (140 bytes) met de maat, `Orientation` 1, `DateTime` 2025:09:28 09:54:14 en `DateTimeOriginal` 2025:09:28 09:52:10; geen GPS, geen camera, geen software. Een ICC-profiel sRGB ("Google Inc. 2016", 472 bytes). Geen XMP, IPTC of commentaar.
- **De kopie** (`src/assets/kay-hardam.jpg`, van `scripts/clean-photo.mjs`): 799 × 799, 134 048 bytes, alleen JFIF en de beelddata. Geen EXIF, ICC, XMP, IPTC of commentaar. Niet opnieuw gecomprimeerd: de pixels zijn gelijk aan het origineel (maximaal verschil 0).

### De bestanden

Astro maakt 9 bestanden (900 wordt 799: niet groter dan het origineel), zonder EXIF of ICC (`e2e/photo.spec.ts`). Raw, in bytes:

| Breedte | AVIF (Mac) | AVIF (CI, Linux) | WebP | JPEG |
|--:|--:|--:|--:|--:|
| 300 | 6 496 | 6,3 KB | 10 454 | 15 209 |
| 600 | 17 499 | 17,3 KB | 31 342 | 47 099 |
| 799 | 29 608 | 29,1 KB | 59 092 | 92 690 |

- **De AVIF verschilt per platform:** de build in CI (`ubuntu-24.04`) maakt iets kleinere AVIF-bestanden, met dezelfde naam (de hash komt van de bron en de opties). WebP en JPEG zijn gelijk.
- **Budget "Photo"**, het grootste bestand plus 15%: AVIF 34,1 KB, WebP 68,0 KB, JPEG 106,6 KB.

### Wat een bezoeker laadt

Eén bestand, AVIF in Chromium en WebKit, met `sizes="min(300px, 70vw)"` (`e2e/photo.spec.ts`):

| Scherm | Foto (css px) | Bestand | Grootte |
|---|--:|---|--:|
| 1280 px, DPR 1 | 300 | 300w | 6,5 KB |
| 1280 px, DPR 2 | 300 | 600w | 17,5 KB |
| iPhone 15 (393 px, DPR 3) | 275 | 799w | 29,6 KB |
| Pixel 7 (412 px, DPR 2,625) | 288 | 799w | 29,6 KB |

`naturalWidth` is de breedte op het scherm (275, 288, 300): beide browsers rekenen `min()` in `sizes` echt uit.

### De HTML

| Pagina | HTML raw | HTML gzip | Was (fase 6) |
|---|--:|--:|--:|
| `/` | 41,91 | 9,93 | 9,62 |
| `/en/` | 41,89 | 9,88 | 9,56 |

+0,32 KB gzip: de `<picture>` met drie `srcset`s en de CSS van het grid en de foto. Het HTML-budget blijft 11,1 KB. Geen JavaScript erbij (Scripts 0, één island) en geen inline style.

### Layout shift

- **De foto komt laat** (vastgehouden tot na de meting, minstens 1,5 s; 1280 px): de maat van de foto (300 × 300) en de plek van nummer 2 zijn vóór en na het laden gelijk, in Chromium en WebKit. Chromium meldt geen verschuiving in `.about`.
- **De foto laadt niet** (`route.abort()`): het vak blijft 300 × 300. Zonder `aspect-ratio: 1` faalt die test in WebKit (nagegaan).

### Over mij per breedte

Gelijk aan het plan, op elke breedte en in beide talen (`screenshots/fase-7/metingen.json`, lokaal): de sectie is op 1280 px even hoog als op `main` (646 px NL, 676 px EN), de grote zinnen blijven vanaf 860 px op 2 + 2 regels, en het midden van de foto en van de tekst verschillen 0 px op 860, 1024 en 1280 px.

### Workers Builds en de preview

- **CI** (`npm ci && npm run verify` op `ubuntu-24.04`) bouwt de foto met sharp op Linux x64: "generating optimized images", 9 bestanden.
- **Workers Builds kwam pas laat:** na de eerste push (commit `d7b82fc`, 22 oktober, 16:44 UTC) kwam er ruim 30 minuten geen build, en de preview gaf 404 (`x-preview-user-error: true`). Oorzaak: een storing bij GitHub (Pull Requests en Actions verminderd, incident van 17:16 UTC). De webhooks kwamen niet aan; ook de PR zag de tweede push eerst niet. Daarna bouwde Workers Builds `67e9cb7`: check "Workers Builds: kayhardam-site" geslaagd. sharp werkt dus bij Workers Builds; er hoefde niets veranderd te worden.
- **Op de preview** (`https://fase-7-foto-kayhardam-site.hardamkay.workers.dev/`, commit `67e9cb7`):
  - de HTML van `/` en `/en/` is gelijk aan `dist/` (op de `uid` van het island na);
  - de 9 bestanden geven 200 met `image/avif`, `image/webp` of `image/jpeg`, en `Cache-Control: public, max-age=31536000, immutable`. De AVIF van 799 px is 29 145 bytes, die van 300 px 6 336: de grootte van de Linux-build, zoals in CI;
  - `E2E_BASE_URL=<preview> npx playwright test e2e/photo.spec.ts e2e/security.spec.ts`: 52 tests groen, in Pixel 7 en iPhone 15.

### Lighthouse (22 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome 154 op een Mac. Gemeten op de preview-URL `https://fase-7-foto-kayhardam-site.hardamkay.workers.dev/`, commit `67e9cb7`. Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |
| `/en/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,1 s / 1,1 s / 0 ms / 0,024 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 1,2 s / 1,2 s / 0 ms / 0,018 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 69 op `/` en `/en/`** (was 66): alleen `is-crawlable` faalt (de preview stuurt `X-Robots-Tag: noindex`). Met de foto telt `image-alt` mee, en die slaagt: (13,04 − 4,04) / 13,04 = 69%. **De 404 blijft 54:** daar is geen foto.
- **De CLS** is die van het lettertype in de hero (0,024 en 0,018, zoals bij `eefd2a2`), niet van de foto. Simulated gaf deze keer dezelfde waarden als devtools.
- **Lighthouse laadt de 600w AVIF** (18,0 KB over het netwerk): een telefoon van 412 px met DPR 1,75, dus een foto van 288 px en 504 px nodig. "Improve image delivery" is daarom 0,5 bij devtools (1 bij simulated), zonder invloed op de score. Geen tussenmaat van 450 px (K5).
- Na de merge volgt de meting op productie (SEO 100 verwacht), in een eigen kleine PR.

## Fase 7: op productie (22 oktober 2026)

Gemeten op `https://kayhardam.dev`, na de merge van PR #11 (commit `8a8000f` op `main`, 18:15 UTC). Workers Builds was om 18:27 UTC klaar; tot dan gaf productie nog de pagina zonder foto, en de bestanden 404. `dist/` is `npm run build` op `8a8000f`. Node 22.22.2, Lighthouse 13.5.0, headless Chrome 154, op een Mac.

### De bestanden met `curl`

Alle 9 bestanden geven 200 met het juiste Content-Type en `Cache-Control: public, max-age=31536000, immutable`. De drie van 799 px:

| Bestand | Content-Type | Bytes op productie | Bytes in `dist/` (Mac) |
|---|---|--:|--:|
| `kay-hardam.Wcf1GJew_Z2ozGy1.avif` | `image/avif` | 29 145 | 29 608 |
| `kay-hardam.Wcf1GJew_Z15bGW7.webp` | `image/webp` | 59 092 | 59 092 |
| `kay-hardam.Wcf1GJew_19YYq5.jpg` | `image/jpeg` | 92 690 | 92 690 |

- **De AVIF komt van de Linux-build,** zoals op de preview: 29 145 bytes (799 px), 17 280 (600) en 6 336 (300). WebP en JPEG zijn byte voor byte even groot als op de Mac.

### De HTML op productie is gelijk aan `dist/`

Met het commando van fase 6 (de `uid` van het island weggelaten): `/ gelijk`, `/en/ gelijk`. Geen `cdn-cgi`, geen beacon, geen `email-protection`; `mailto:hallo@kayhardam.dev` staat er onveranderd op beide pagina's. Geen `X-Robots-Tag`.

### E2E tegen productie

`E2E_BASE_URL=https://kayhardam.dev npx playwright test e2e/photo.spec.ts e2e/security.spec.ts`: 52 tests groen, in Pixel 7 en iPhone 15. Gelijk aan de preview.

### Lighthouse (22 oktober 2026)

Mobiel (standaard), één run per pagina en methode.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,2 s / 1,2 s / 0 ms / 0 / 1,2 s | 0,8 s / 0,8 s / 0 ms / 0,024 / 1,1 s |
| `/en/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0,018 / 1,1 s |

- **SEO 100 op `/` en `/en/`,** zoals verwacht: `is-crawlable` slaagt (geen `X-Robots-Tag`), en `image-alt` slaagt.
- **De CLS** bij devtools is die van het lettertype in de hero (0,024 en 0,018), gelijk aan de preview. Simulated gaf deze keer 0.
- **Lighthouse laadt de 600w AVIF** (17,9 KB over het netwerk), zoals op de preview. "Improve image delivery" is 0,5 bij devtools en 1 bij simulated, zonder invloed op de score.

## Fase 8: neutraal en persoonlijk (25 oktober 2026)

Kleur komt alleen van de foto en van de kaart van het bord; de rest is navy, wit en grijs. De favicon navy met een witte rand, de touch-icon en `og.png` met de witte speler uit de header. Kays foto ook in de hero, 64 px, vóór de naam. Over mij met de nieuwe teksten, en harde spaties in de club. Gemeten op de Mac met Node 22.22.2, Astro 7.4.0, Playwright 1.64 (Chromium en WebKit) en Lighthouse 13.5.0. De metingen per breedte, de pixels van de focusring en van de favicon komen uit het plan (`docs/plan-fase-8.md`, een prototype van dezelfde code); de rest is gemeten op de branch `fase-8-neutraal`.

### Contrast van de nieuwe kleurparen

Uitgerekend uit de hex-waarden (WCAG 2.x). Tekst moet 4,5:1 halen, vlakken, randen en de focusring 3:1.

| Paar | Contrast |
|---|--:|
| Header: de witte speler, het label KH en de actieve taal (navy op `#F8FAFC`) | 17,06 |
| Hero: de naam `#F8FAFC` op navy (was `#4ADE80`: 10,25) | 17,06 |
| Hero: de knop, navy op `#F8FAFC` (was wit op groen: 5,02) | 17,06 |
| Hero: de witte rand van de foto op navy | 17,85 |
| Nummer 1: wit cijfer op navy, de navy speler op wit | 17,85 |
| Nummer 2 en 3: navy cijfer op wit | 17,85 |
| Nummer 2: witte speler op `#1E293B` | 14,63 |
| "Naar Coachboard": navy op wit, en bij hover wit op navy | 17,85 |
| Over mij: tekst `#F8FAFC` op `#1E293B` (was wit op groen: 5,02) | 13,98 |
| Over mij: kop `#94A3B8` op `#1E293B`, de laagste van alle tekst | 5,71 |
| Contact: kop `#94A3B8` op navy | 6,96 |
| 404: link `#F8FAFC` op navy | 17,06 |
| Decoratief: de pass `#64748B` op navy en op wit; de streep onder het mailadres; de 9 m in de hero (`#94A3B8` op 30%) | 3,75 / 4,76; 3,75; 1,74 |

axe (`e2e/a11y.spec.ts`, WCAG 2.1 A en AA) is groen op `/`, `/en/` en de 404, in Chromium en WebKit.

### De focusring

`#64748B` (`--color-text-small`), 3 px, offset 2 px. Op de pixels (Chromium, DPR 2, Tab door de pagina op 1280 en 393 px en op de 404):

| Achtergrond | Waar | Contrast |
|---|---|--:|
| Navy `#0F172A` | header, Contact, 404 | 3,75 |
| Navy onder de schaduw van de kaart (`#0B1224`) | naast de hero-knop | 3,92 |
| Wit | de kaart, "Naar Coachboard" | 4,76 |
| `#1E293B` | Over mij (daar is geen link) | 3,07 |
| Vorige op stap 1 (`aria-disabled`, 40% dekking; met groen was het 1,59) | de kaart | 1,70 |

`e2e/a11y.spec.ts` tabt door `/`, `/en/` en de 404 (WebKit met Alt+Tab) en vindt op elke link en knop `3px solid rgb(100, 116, 139)`, offset 2px.

### De favicon op licht en donker

Het contrast van de rand met het tabblad, op de pixel met het meeste contrast in de buitenste 15%:

| | Wit | `#DFE1E5` | `#1F1F1F` | `#3C3C3C` |
|---|--:|--:|--:|--:|
| Nieuw, 16 px (ico / svg) | 17,85 / 17,85 (navy) | 13,64 / 13,64 (navy) | 11,89 / 11,69 (wit) | 8,13 / 7,98 (wit) |
| Nieuw, 32 px | 17,85 | 13,64 | 15,52 | 10,48 |
| Was (groen), 16 px | 5,02 | 3,83 | 12,69 | 8,65 |

Op donker is de navy cirkel zelf bijna gelijk aan het tabblad (1,08 tot 1,62); de witte rand maakt hem zichtbaar. `scripts/favicons.test.mjs` kijkt in beide PNG's van `favicon.ico`: licht in het midden van de bovenrand, navy een kwart lager.

### De iconen en `og.png`

| Bestand | Was | Nu |
|---|--:|--:|
| `apple-touch-icon.png` (180 × 180, RGB, `#F8FAFC` op (90, 45)) | 4 866 B | 4 066 B |
| `favicon.ico` (16 en 32 px) | | 1 615 B |
| `favicon.svg` | | 468 B |
| `og.png` (1200 × 630, RGB, `#F8FAFC` op (600, 190); inkt x 388–811, y 170–460) | 16 735 B | 15 031 B |

Na de merge: het WhatsApp-voorbeeld met `https://kayhardam.dev/?wa=2` (Kay).

### Het eerste scherm

In px vanaf de bovenkant van het venster, NL en EN gelijk:

| Venster | Onderkant knop | Foto | Naam | Statement | Foto en naam erin? |
|---|--:|---|---|---|---|
| Pixel 7, Chromium, 412×839 (project `android`) | 656,1 | 688,1–752,1 | 708,1–732,1 | 768,1–853,6 (EN 882,1) | ja: de foto eindigt 86,9 px boven de rand |
| iPhone 15, WebKit, 393×659 (project `iphone`) | 640,8 | 672,8–736,8 | 692,8–716,8 | 752,8–866,8 | nee, akkoord (Kay): de foto begint 13,8 px onder de rand |
| 1280×800, Chromium en WebKit | 772,3 | 288,8–352,8 | 308,8–332,8 | 368,8–592,5 | ja, ook het bord en de knop (27,7 px over) |

Op schermmaten (uit het plan, informatie, geen test): op 360×780, 393×852, 412×915 en 430×932 staan de foto en de naam erin, met 70 tot 165 px over. `e2e/board-box.spec.ts` toetst in het venster van de Pixel 7, en slaat zich in `iphone` over.

### De foto in de hero

AVIF, WebP en JPEG op 64, 128 en 192 px, `sizes="64px"`, `loading="eager"`. De bestanden op de preview: 200, het juiste Content-Type en `public, max-age=31536000, immutable`.

| Breedte | AVIF | WebP | JPEG |
|--:|--:|--:|--:|
| 64 | 874 B | 1 276 B | 1 548 B |
| 128 | 1 964 B | 3 086 B | 4 090 B |
| 192 | 3 499 B (Linux-build: 3 401) | 5 406 B | 7 544 B |

- **Welk bestand:** Chromium en WebKit kiezen hetzelfde, altijd AVIF: 64w bij DPR 1, 128w bij 1,75 en 2, 192w bij 2,625 en 3. `naturalWidth` overal 64. `e2e/photo.spec.ts` toetst de projecten (192w) en 1280 px bij DPR 1 en 2 (64w en 128w).
- **Wat een bezoeker erbij laadt:** 0,9 KB (DPR 1), 2,0 KB (2x) of 3,5 KB (3x), direct bij het laden.
- **Geen layout shift:** de foto, de naam en het statement blijven staan als de foto 1,5 s te laat komt of niet laadt, op 393 en 1280 px, in Chromium en WebKit; het vak blijft 64 × 64.
- **Gemeten:** 64 × 64, rand 3 px wit, 16 px tot de naam, de middens gelijk.

### Over mij: de harde spaties

Op elke breedte van 320 tot 1440 px (1 121 breedtes), NL en EN, Chromium en WebKit: evenveel regels en dezelfde hoogte als zonder harde spaties, en de club breekt nergens meer af (zonder: op 324 tot 558 van de 1 121 breedtes). Niets steekt uit. `src/i18n/texts.test.ts` en `e2e/page.spec.ts` falen als ze weg zijn.

### De HTML

| Pagina (gzip) | `main` | Fase 8 |
|---|--:|--:|
| `/` | 9 940 B | 10 075 B |
| `/en/` | 9 886 B | 10 018 B |
| `/404.html` | 2 013 B | 1 980 B |

De tweede `<picture>` en de harde spaties maken de pagina's ruim 0,13 KB groter. Het budget blijft 11,1 KB. `check-budget.mjs`: 36 controles groen, waarvan 18 rijen "Photo"; JS 21,2 KB, ongewijzigd.

### Tests

- `npm run verify` groen bij elke commit.
- `npm run e2e`: 485 groen, 5 overgeslagen (de 3 van fase 7: geen Layout Instability API in WebKit, en het eerste scherm op `/` en `/en/` in `iphone`).
- In CI was eerst één test rood: de rand van 3 px van de foto in de hero is in WebKit op Linux in het midden `246, 246, 247`, net buiten de marge van 8. De test eist nu minstens 240 per kanaal (commit `5357ee0`); daarna CI groen.

### De preview

`https://fase-8-neutraal-kayhardam-site.hardamkay.workers.dev/`, commit `5357ee0`:
- de HTML van `/` en `/en/` is gelijk aan `dist/`, op de `uid` van het island na; `/404` is gelijk aan `dist/404.html` (`cmp`). De preview stuurt `X-Robots-Tag: noindex`;
- `E2E_BASE_URL=<preview> npx playwright test e2e/photo.spec.ts e2e/security.spec.ts`: 70 tests groen, in Pixel 7 en iPhone 15.

### Lighthouse (25 oktober 2026)

Lighthouse 13.5.0, mobiel (standaard), headless Chrome op een Mac. Gemeten op de preview, commit `5357ee0`. Eén run per pagina en methode. De 404 is gemeten op `/404`.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |
| `/en/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |
| 404 (`/404`) | 100 / 100 / 100 / 54 | 100 / 100 / 100 / 54 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,0 s / 1,2 s / 0 ms / 0 / 1,0 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |
| `/en/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |
| 404 (`/404`) | 0,8 s / 1,1 s / 0 ms / 0 / 0,8 s | 0,8 s / 0,8 s / 0 ms / 0 / 0,8 s |

- **SEO 69 en 54,** zoals in fase 7: alleen `is-crawlable` faalt (de `noindex` van de preview), op de 404 ook `meta-description` (bewust: de 404 heeft geen description). `image-alt` slaagt, ook met de lege alt van de foto in de hero.
- **De LCP blijft het statement** (`.statement > span.lead`), niet de foto.
- **De foto in de hero** laadt als 128w AVIF (Lighthouse is DPR 1,75), 2,3 KB over het netwerk, prioriteit High. De foto in Over mij als 600w AVIF (18,0 KB), prioriteit Low.
- **CLS 0** op beide pagina's en methoden (in fase 7 bij devtools 0,024 en 0,018, van het lettertype). "Improve image delivery" is deze keer 1 bij beide methoden.
- Na de merge volgt de meting op productie (SEO 100 verwacht): Lighthouse twee keer op `/` en `/en/`, `curl -sI` op de kleine AVIF, en het WhatsApp-voorbeeld (`?wa=2`).

## Fase 8: op productie (25 oktober 2026)

Gemeten op `https://kayhardam.dev`, na de merge van PR #14 (commit `5d596f2` op `main`, 08:23 UTC), om 15:21 UTC. `dist/` is `npm run build` op `5d596f2`. Node 22.22.2, Lighthouse 13.5.0, headless Chrome 154, op een Mac.

### De HTML op productie is gelijk aan `dist/`

Met het commando van fase 6 (de `uid` van het island weggelaten): `/ gelijk`, `/en/ gelijk`. Geen `cdn-cgi`, geen beacon, geen `email-protection`; `mailto:hallo@kayhardam.dev` staat er onveranderd op beide pagina's. Geen `X-Robots-Tag`.

### De bestanden met `curl`

Alle 200, met het juiste Content-Type en `X-Content-Type-Options: nosniff`:

| Bestand | Content-Type | Cache-Control | Bytes op productie | Bytes in `dist/` (Mac) |
|---|---|---|--:|--:|
| Hero, AVIF 64w (`kay-hardam.Wcf1GJew_13nNzr.avif`) | `image/avif` | `public, max-age=31536000, immutable` | 874 | 874 |
| Hero, AVIF 128w (`kay-hardam.Wcf1GJew_ZGIYqy.avif`) | `image/avif` | `public, max-age=31536000, immutable` | 1 964 | 1 964 |
| Hero, AVIF 192w (`kay-hardam.Wcf1GJew_Z1dWFSl.avif`) | `image/avif` | `public, max-age=31536000, immutable` | 3 401 | 3 499 |
| `og.png` | `image/png` | `public, max-age=0, must-revalidate` | 15 031 | 15 031 |
| `favicon.svg` | `image/svg+xml` | `public, max-age=0, must-revalidate` | 468 | 468 |
| `favicon.ico` | `image/vnd.microsoft.icon` | `public, max-age=0, must-revalidate` | 1 615 | 1 615 |
| `apple-touch-icon.png` | `image/png` | `public, max-age=0, must-revalidate` | 4 066 | 4 066 |

- **De 64w AVIF is byte voor byte gelijk aan `dist/`.** De 128w is even groot maar niet byte-gelijk, de 192w is de grootte van de Linux-build (3 401), zoals op de preview.
- **`og.png` en de favicons zijn byte voor byte gelijk aan `dist/`:** de bestanden uit `public/`, zonder `immutable` (hun naam heeft geen hash).

### E2E tegen productie

`E2E_BASE_URL=https://kayhardam.dev npx playwright test e2e/photo.spec.ts e2e/security.spec.ts`: 70 tests groen, in Pixel 7 en iPhone 15. Gelijk aan de preview.

### Lighthouse (25 oktober 2026)

Mobiel (standaard), één run per pagina en methode.

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 0,9 s / 1,1 s / 0 ms / 0 / 0,9 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |
| `/en/` | 1,1 s / 1,1 s / 0 ms / 0 / 1,1 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |

- **SEO 100 op `/` en `/en/`,** zoals verwacht: `is-crawlable` slaagt (geen `X-Robots-Tag`), en `image-alt` slaagt, ook met de lege alt van de foto in de hero.
- **De LCP blijft het statement** (`.statement > span.lead`), niet de foto.
- **De foto in de hero** laadt als 128w AVIF (Lighthouse is DPR 1,75), 2,3 KB over het netwerk, prioriteit High. De foto in Over mij als 600w AVIF (17,9 KB), prioriteit Low. Gelijk aan de preview.
- **CLS 0** op beide pagina's en methoden, zoals op de preview. "Improve image delivery" is 0,5 bij devtools en 1 bij simulated, zonder invloed op de score (zoals in fase 7 op productie).
- Nog open: het WhatsApp-voorbeeld met `https://kayhardam.dev/?wa=2` (Kay).

## De keten: vindbaarheid (27 oktober 2026)

Branch `keten-vindbaarheid`, Kays besluit na drie onafhankelijke reviews: de titel in de deellinks, `og.png` met de foto en `og:image:alt`, de links naar de tactieken en oefeningen van Coachboard, een JSON-LD Person en `rel="me"`, het statement en de description zonder "onderwijs", en de naam en de eerste regel van het statement in het eerste scherm op 390 × 844. Gemeten op de Mac met Node 22.22.2, Astro 7.4.0, Playwright 1.64.1 (Chromium en WebKit) en Lighthouse 13.5.0.

### De deellinks met titel

Gemaakt met `encode()` uit de kopie van `format.ts`. Die is gelijk aan Coachboard `main` (`591601f`): `git diff 4ceafd4 origin/main` op de gekopieerde bestanden is leeg.

| Link | Hash (tekens) | Titel | Verder |
|---|--:|---|---|
| NL | 342 | Kruising MO–LO | hetzelfde bord (`sameBoard()`) |
| EN | 338 | Crossing CB–LB | hetzelfde bord (`sameBoard()`) |

Op `handballcoachboard.com` (headless Chromium, 393 px) opent de editor beide links met de titel in de titelknop, zonder fouten op de pagina. Het label boven het veld is nu `board.title`; `src/data/boards.test.ts` toetst de woorden uit de brief.

### `og.png`

| | Was | Nu |
|---|--:|--:|
| Bytes | 15 031 | 142 446 |
| Inkt x | 388–811 | 341–858 |
| Inkt y | 170–460 | 145–485 |
| Marges (links, rechts, boven, onder) | 388, 388, 170, 169 | 341, 341, 145, 144 |

- **Wat erop staat:** de foto (260 px, witte rand van 8 px, `#FFFFFF` op (345, 275)) en het logo (210 px, `#F8FAFC` op (754, 190)), met 48 px ertussen, en `KAYHARDAM.DEV` 34 px eronder. Alles binnen x 285–915. Geen EXIF, ICC, XMP of IPTC.
- **Op 72 px** (het middenvierkant, zoals WhatsApp het compact toont) herken je het gezicht en KH nog; `KAYHARDAM.DEV` is daar niet te lezen, op 300 px breed wel.
- **Het budget** gaat van 19,3 naar 163,8 KB (gemeten plus 15%). Als JPEG zou hij 24,5 KB (kwaliteit 80) of 33,9 KB (90) zijn, maar dan wordt het `og.jpg`; niet gekozen. WhatsApp neemt tot ongeveer 300 KB.

### Het eerste scherm op 390 × 844

In px vanaf de bovenkant van het venster, NL en EN gelijk:

| Venster | Onderkant knop | Naam | Eerste regel statement | Erin? |
|---|--:|---|--:|---|
| 390×844, Chromium | 638,4 | 690,4–714,4 | 782 | ja, 62 px over |
| 390×844, WebKit | 638,4 | 690,4–714,4 | 783 | ja, 61 px over |
| 390×664 (Safari op zo'n iPhone) | 638,4 | 690,4–714,4 | 782 | nee, zoals in fase 8 |

Het stond er al vóór deze branch; `e2e/board-box.spec.ts` toetst het nu, in beide projecten.

### De links in de Coachboard-sectie

`inline-block`, 9 px padding en −9 px marge: elke link 45,2 px hoog, op 393 en 1280 px. De regels van de alinea blijven 27,2 px uit elkaar (op 393 px: 1285, 1312, 1339 en 1366). axe en de focusring (`e2e/a11y.spec.ts`) groen.

### De layout shift als Barlow laat komt

Het statement heeft in het reservelettertype vaak een regel meer dan in Barlow, ook op `main`. Of de hoogte verandert (Chromium, 900 px hoog):

| Breedte | `main` NL | `main` EN | Nu NL | Nu EN |
|--:|---|---|---|---|
| 320 | 142,5 → 114 | 142,5 → 114 | gelijk | gelijk |
| 360 | 142,5 → 114 | 142,5 → 114 | 114 → 85,5 | 114 → 85,5 |
| 393 | gelijk | 142,5 → 114 | 114 → 85,5 | 114 → 85,5 |
| 412 | 114 → 85,5 | gelijk | 114 → 57 | 114 → 85,5 |
| 1280 | 279,6 → 223,7 | 335,5 → 223,7 | gelijk | 279,6 → 223,7 |

De test in `e2e/art.spec.ts` keek alleen naar `/` op 393 px, waar op `main` toevallig niets veranderde. Nu schuift daar de Coachboard-sectie 28,5 px omhoog, met de pass (die in de hero steekt): score 0,0000. De test vergelijkt nu elke verschuiving met die van het statement. De pass en de nummers mogen precies zo ver mee, recht omhoog of omlaag; de header, de kaart en de knop helemaal niet. Hij draait op `/` en `/en/`. Lighthouse: CLS 0.

### De HTML

| Pagina (gzip) | `main` | Nu |
|---|--:|--:|
| `/` | 10 075 B | 10 319 B |
| `/en/` | 10 018 B | 10 243 B |
| `/404.html` | 1 980 B | 1 978 B |

De JSON-LD, `og:image:alt`, de twee links en de langere deellinks maken de pagina's 0,23 KB groter. Gemeten na de description met "Handball Coachboard" (28 oktober); de preview en Lighthouse hieronder zijn van `1da67a7`, met de description daarvoor. Het budget blijft 11,1 KB. JS 21,2 KB, ongewijzigd; het island krijgt alleen de titel erbij.

### Tests

- `npm run verify` groen bij elke commit.
- `npm run e2e`: 495 groen, 7 overgeslagen (de 5 van fase 8, en de layout shift op `/en/` in WebKit, op 393 en 1280 px).

### De preview

`https://keten-vindbaarheid-kayhardam-site.hardamkay.workers.dev/`, commit `1da67a7`:
- de HTML van `/` en `/en/` is gelijk aan `dist/`, op de `uid` van het island na; `/404` is gelijk aan `dist/404.html` (`cmp`). Geen `cdn-cgi` of `email-protection`. De preview stuurt `X-Robots-Tag: noindex`;
- `og.png`: 200, `image/png`, byte voor byte gelijk aan `public/og.png`;
- `E2E_BASE_URL=<preview> npx playwright test e2e/seo.spec.ts e2e/security.spec.ts e2e/page.spec.ts e2e/board.spec.ts e2e/photo.spec.ts`: 166 tests groen, in Pixel 7 en iPhone 15.

### Lighthouse (27 oktober 2026)

Mobiel (standaard), headless Chrome op een Mac, op de preview. Eén run per pagina en methode; `/` simulated twee keer (de eerste had een Speed Index van 1,6 s).

Scores (Performance / Accessibility / Best Practices / SEO):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |
| `/en/` | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |

Metrics (FCP / LCP / TBT / CLS / Speed Index):

| Pagina | Simulated | Devtools |
|---|---|---|
| `/` | 1,0 s / 1,1 s / 0 ms / 0 / 1,0 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |
| `/en/` | 1,0 s / 1,2 s / 0 ms / 0 / 1,0 s | 0,8 s / 0,8 s / 0 ms / 0 / 1,1 s |

- **SEO 69,** zoals op elke preview: alleen `is-crawlable` faalt (de `noindex` van de preview). Op productie 100 verwacht.
- **De LCP blijft het statement** (`.statement > span.lead`).
- **CLS 0** op beide pagina's en methoden.
- Na de merge: de meting op productie, het WhatsApp-voorbeeld met `https://kayhardam.dev/?wa=3`, en eventueel de Rich Results Test van Google voor de JSON-LD (Kay).

## Fase 9: de knop en het verhaal (31 oktober 2026)

Branch `fase-9-knop-en-verhaal`, na een onafhankelijke review van de live site (31 oktober). Twee wijzigingen: de heroknop staat vanaf 860 px onder het statement in plaats van onder de kaart (Kays keuze B), en Over mij heeft nieuwe teksten, met een link naar Coachboard (Kay, 31 oktober). De regel boven de kaart op de telefoon is niet gedaan (Kays keuze A): hij past niet in het venster van Safari op een iPhone 15 (393 × 659) naast het bord en de knop. Gemeten in Chromium 153 (Playwright 1.64.1) in een Linux-container, op de build van de branch; WebKit en Lighthouse niet (Kay, op de preview).

### Waarom de knop verhuist

Op `main` eindigt de knop op 1280 × 800 op 772 px, net erin. Een laptop van 1366 × 768 houdt na de browserbalk en de taakbalk zo'n 640 tot 690 px over: daar stonden de knop en de voet van de kaart buiten beeld.

### De knop per venster

In px vanaf de bovenkant van het venster, NL en EN gelijk (de knop is in EN smaller: 309,6 in plaats van 364,1 px):

| Venster | Onderkant knop | Onderkant kaart | Knop erin? |
|---|--:|--:|---|
| 1366 × 640 (laptop, krap venster) | 608 | 700,3 | ja; de voet van de kaart valt eronder |
| 1366 × 660 | 608 | 700,3 | ja |
| 1280 × 800 | 600,5 (was 772) | 700,3 | ja |
| 1024 × 700 | 542,7 | 629,4 | ja |
| 860 × 700 | 511,3 | 595,3 | ja |

Vanaf 860 px staat de knop 32 px onder het statement, links uitgelijnd met de tekst, smaller dan de kaart (`e2e/board-box.spec.ts`). Als het statement in Barlow een regel korter wordt dan in het reservelettertype, schuift de knop mee omhoog (`e2e/art.spec.ts` staat dat toe vanaf 860 px, zoals bij de pass en de nummers); de kaart niet.

### De telefoon: ongewijzigd

| Venster | Onderkant knop | Naam | Eerste regel statement |
|---|--:|--:|--:|
| 412 × 839 (Pixel 7) | 656,1 | 732,1 | 796,6 |
| 393 × 659 (iPhone 15, Safari) | 640,8 | 716,8 | 784,8 |
| 390 × 844 | 638,4 | 714,4 | 782,4 |

Gelijk aan de keten (27 oktober): op de telefoon blijft de knop 16 px onder de kaart, even breed. In de HTML staat de knop nu na het statement; `.hero-text` is op de telefoon `display: contents`, en `order` zet de kaart en de knop voorop.

### Over mij

De twee grote zinnen, dan de alinea met de link naar Coachboard (`about.product`, 19 px, de link `inline-block` met 9 px padding: 48,4 px hoog) en het voorbeeld. De club staat nu in de tweede zin, met de harde spaties van fase 8 (Kay, 31 oktober: eerst weggelaten, daarna terug); `texts.test.ts` toetst ze daar.

### De HTML

`/` en `/en/` allebei 10,4 KB (gzip), was 10,3 en 10,2 KB: de alinea met de link en de CSS van de knop. Het budget blijft 11,1 KB. JS ongewijzigd.

### Tests

- `npm run verify` groen.
- e2e in de container, alleen project `android` (geen WebKit): `a11y`, `art`, `board-box`, `board`, `i18n`, `icons`, `narrow`, `notfound`, `page`, `photo`, `play`, `security`, `seo`: groen, op vier na: de layoutshift-tests in `art.spec.ts` falen in de container ook op `main` (de taallinks schuiven 1 px met het reservelettertype Inter, zoals de slotreview van 22 oktober al zag); op een Mac en in CI niet.
- De volledige e2e in beide projecten: CI op de pull request.

## Fase 10: de stijl van de mockup voor werkgevers (3 november 2026)

Branch `fase-10-stijl`. De site krijgt de stijl van Kays mockup voor werkgevers (het Design-canvas "Portfolio kayhardam.dev — mockup", accent "inkt"); de teksten blijven zoals ze zijn. Een warme pagina (`#FDFBF8`) zonder banden, Coachboard, Over mij en Contact elk een kaart (`#F5F1EB`), Plus Jakarta Sans in plaats van Barlow Condensed en `system-ui`, en inktblauw (`#1E40AF`) als enige accent. Het logo is de KH-speler met de bal, de nummers 1–3 blijven spelers, in inktblauw; de veldlijnen en de pass zijn weg (Kay, 3 november: de spelers houden, de rest niet). De kaart van het bord houdt Coachboards eigen look: wit en leisteen, groen, het systeemlettertype. Gemeten in Chromium 153 (Playwright 1.64.1) in een Linux-container, op de build van de branch; WebKit en Lighthouse niet (Kay, op de preview).

### Bestanden

| | Fase 9 | Fase 10 |
|---|--:|--:|
| HTML `/` (gzip) | 10,4 KB | 10,13 KB |
| HTML `/en/` (gzip) | 10,4 KB | 10,08 KB |
| Lettertypen | Barlow Condensed 600 en 700 (22,4 KB de grootste) | Plus Jakarta Sans 500, 700, 800: 12,3, 12,2 en 11,9 KB |
| `og.png` | 142,45 KB | 146,3 KB |
| `apple-touch-icon.png` | 4,1 KB | 4,7 KB |
| `favicon.ico` / `favicon.svg` | 1,6 / 0,5 KB | 1,5 / 0,8 KB |

De HTML is kleiner: de veldlijnen en de pass zijn weg. Het budget voor een lettertype gaat omlaag van 25,8 naar 14,2 KB (gemeten plus ongeveer 15%); de andere budgetten blijven. JS ongewijzigd: 21,3 KB.

### De heroknop per venster

Het statement is hoogstens 56 px, vier regels vanaf 860 px, zodat de knop op een laptop in beeld blijft zoals in fase 9. In px vanaf de bovenkant van het venster; de header is 76 px (was 77: geen rand meer).

| Venster | Onderkant knop | Onderkant kaart |
|---|--:|--:|
| 1366 × 640 | 607,2 (was 608) | 699,3 |
| 1280 × 800 | 607,2 (was 600,5) | 699,3 |
| 1024 × 700 | 548,8 (was 542,7) | 628,4 |
| 860 × 700 | 516,6 (was 511,3) | 594,3 |

### De telefoon

| Venster | Onderkant knop | Naam | Eerste regel statement |
|---|--:|--:|--:|
| 412 × 839 (Pixel 7) | 655,1 (was 656,1) | 732,3 | 807,1 (was 796,6) |
| 393 × 659 (iPhone 15, Safari) | 639,8 | 717 | 791,8 |
| 390 × 844 | 637,4 | 714,6 | 789,4 (was 782,4) |

De eerste regel van het statement staat iets lager: 20 px tussen naam en statement (was 16) en een regel van 33,6 px (32 px, 1,05).

### Het e-mailadres en de header op 320 px

- `hallo@kayhardam.dev` in Plus Jakarta Sans 800 is breder dan in Barlow Condensed: op de telefoon 22 px (239 px breed; de kaart heeft er 246 met 20 px binnenruimte), oplopend tot 44 px. 10 px padding houdt de link 44 px hoog.
- Het logo is 37 × 34 px; de tekst `kayhardam.dev` 16 px op 320 px (124,6 px), 20 px vanaf 400 px.

### Afbeeldingen

`og.png`, `favicon.ico` en `apple-touch-icon.png` opnieuw gemaakt, in de container (`og-image.mjs` met de Chromium van de container). Het label KH is in `favicon.svg` een pad, dus de favicons en `og.png` hangen niet meer af van de lettertypen van de machine.

### Tests

- `npm run verify` groen.
- e2e in de container, alleen project `android` (geen WebKit): alle 234 groen, ook de vier layoutshift-tests in `art.spec.ts` die in fase 9 in de container faalden: de taallinks zijn nu `display: flex`, zonder regel om op te schuiven.
- De tests van de veldlijnen en de pass zijn weg (`art.spec.ts`, `narrow.spec.ts`). Aangepast op de nieuwe look: het logo (37 × 34 px, met de bal), de kleur van de nummers, de randen van de foto's, de taallinks, de focusring (inktblauw), de links op de 404, de header (76 px) en de geladen lettertypen.
- De volledige e2e in beide projecten: CI op de pull request.

## Fase 11: korter (5 november 2026)

Branch `fase-11-korter`. De teksten tijdelijk ingekort, tot de teksten voor werkgevers er zijn (Kay, 5 november). Het statement is "Ik coach. Ik code." / "I coach. I code." (Kays keuze A uit vier opties). Uit Over mij zijn de tweede zin (met de club) en het voorbeeld na Coachboard weg. "Mijn code staat op GitHub" is uit Contact naar een nieuwe footer verhuisd: één kleine grijze regel, "Gebouwd als de zaal dicht is." links en "Code op GitHub." rechts; LinkedIn volgt als Kay het adres geeft. De titel, de beschrijving en de JSON-LD houden "Gymleraar en handbaltrainer". Gemeten in Chromium 153 (Playwright 1.64.1) in een Linux-container, op de build van de branch; WebKit en Lighthouse niet (Kay, op de preview).

### De heroknop per venster

Het statement is nu twee korte regels, ook vanaf 860 px. In px vanaf de bovenkant van het venster, NL en EN gelijk.

| Venster | Onderkant knop | Onderkant kaart |
|---|--:|--:|
| 1366 × 640 | 548,4 (was 607,2) | 699,3 |
| 1280 × 800 | 548,4 (was 607,2) | 699,3 |
| 1024 × 700 | 501,5 (was 548,8) | 628,4 |
| 860 × 700 | 476,9 (was 516,6) | 594,3 |

### De telefoon

| Venster | Onderkant knop | Naam | Eerste regel statement |
|---|--:|--:|--:|
| 412 × 839 (Pixel 7) | 655,1 | 732,3 | 804,7 (was 807,1) |
| 393 × 659 (iPhone 15, Safari) | 639,8 | 717 | 789,4 |
| 390 × 844 | 637,4 | 714,6 | 787 (was 789,4) |

### De HTML

`/` 10,10 KB en `/en/` 10,04 KB (gzip), was 10,13 en 10,08 KB: twee zinnen minder, de footer met zijn CSS erbij. Het budget blijft 11,1 KB. JS ongewijzigd.

### Tests

- `npm run verify` groen.
- `texts.test.ts`: de harde spaties van de club zijn weg met de zin; in plaats daarvan faalt de test op een functietitel in het statement of in Over mij.
- `e2e/page.spec.ts`: de teksten, de footerregel, de GitHub-link met `rel="me"` in de footer; `e2e/art.spec.ts`: Contact is een sectie.

## Hars: de homepage als portfolio (15 november 2026)

Branch `ccr-564779e8-91b6g5`. De homepage opnieuw opgebouwd in het palet "Hars" (Kay, 15 november 2026): een portfolio voor front-end vacatures bij bureaus, met één doel, een gesprek. Kopbalk, hero met het bord, drie cijfers, de lens, Werk en het slotvlak. Gemeten in Chromium 153 (Playwright 1.64.1) in een Linux-container, tegen `wrangler dev` op de build van commit `566ec0d`. Niet gemeten: WebKit (de container kan het niet downloaden: de downloadhosts van Playwright zijn niet toegestaan) en de preview-URL van Cloudflare.

### Geen overloop, tikvlakken, axe

Per breedte, NL en EN, met reduced motion (in rust) en zonder (tijdens het afspelen, halverwege een stap). Eerst de hele pagina doorgescrold, zodat de drie eilanden gehydrateerd zijn. axe met de tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` en `wcag22aa`.

| Breedte | Horizontaal scrollen | Elementen buiten beeld | Tikvlakken onder 44 px | axe in rust | axe tijdens afspelen |
|--:|--:|--:|--:|--:|--:|
| 320 | 0 | 0 | 0 van 18 | 0 | 0 |
| 390 | 0 | 0 | 0 van 18 | 0 | 0 |
| 700 | 0 | 0 | 0 van 18 | 0 | 0 |
| 1024 | 0 | 0 | 0 van 18 | 0 | 0 |
| 1440 | 0 | 0 | 0 van 18 | 0 | 0 |

- **Tikvlakken:** elke zichtbare link, knop en elk element met `tabindex`. De taalkeuze telt één keer: in de kopbalk vanaf 560 px, onderaan het slotvlak daaronder.
- **Fijnmaziger:** van 320 tot 1440 px per 10 px (113 breedtes, beide talen): nergens horizontaal scrollen.

### Lighthouse mobiel

Lighthouse 12.8.2, het standaardprofiel mobiel, tegen `wrangler dev` (dus zonder het netwerk naar Cloudflare). Twee keer per methode.

| Pagina | Methode | Performance | Accessibility | LCP | CLS | TBT | FCP |
|---|---|--:|--:|--:|--:|--:|--:|
| `/` | gesimuleerd | 99, 99 | 100, 100 | 1,7 s | 0 | 0, 60 ms | 1,4 s |
| `/` | devtools | 100, 100 | 100, 100 | 0,9 s | 0 | 90, 10 ms | 0,9 s |
| `/en/` | gesimuleerd | 99, 99 | 100, 100 | 1,7 s | 0 | 0, 70 ms | 1,4 s |
| `/en/` | devtools | 100, 100 | 100, 100 | 0,9 s | 0 | 20, 70 ms | 0,9 s |

### Groottes

`npm run budget`:

| Meting | Vóór (fase 11) | Hars | Budget |
|---|--:|--:|--:|
| JS van de eilanden (gzip) | 21,2 KB (één eiland) | 24,7 KB (drie) | 28,4 KB |
| HTML `/` (gzip) | 10,1 KB | 13,2 KB | 15,2 KB |
| Grootste lettertype | 12,3 KB | 22,8 KB (Barlow 600) | 26,2 KB |
| Screenshot van de lens, AVIF 1× / 2× | — | 12,0 / 23,9 KB | 34,1 KB |
| Screenshot van de lens, WebP 1× / 2× | — | 18,5 / 40,0 KB | 68,0 KB |

### De tikvlakken van Coachboard

Gemeten met `scripts/measure-coachboard.mjs` op Coachboard @ `03be23b`, in de editor op 393 × 659, met de standaardopstelling: 32 tikvlakken per taal (`src/data/tap-targets.json`).

- **Knoppen en links:** minstens 44 px hoog (de soortbalk 48 px). De smalste is de stapknop "Stap 1": 40 × 44 px.
- **Stukken:** het vlak waarin een tik dat stuk raakt, volgens `hit.ts`: het dichtstbijzijnde stuk binnen 13 dm (22,7 px) wint: een vlak van 45,4 px breed.
  - Een los stuk: 45,4 px.
  - CL, tussen twee dekkers: 34,9 px.
  - MO en de bal, vlak naast elkaar: 22,4 px elk.

### Tests

- `npm run verify` groen: 167 unittests, links, budget.
- e2e in de container, alleen project `android` (geen WebKit): alle 224 groen. De volledige e2e in beide projecten: CI op de pull request.

### Na de meting: wat de CI en de controle vonden (17 en 18 november 2026)

De metingen hierboven zijn van commit `566ec0d`. Daarna veranderd, elk met een test:

| Commit | Wat | Gemeten |
|---|---|---|
| `b6a6086` | WebKit negeert een percentage in de `x` van een `<text>`: het ballabel stond aan de linkerrand. Nu op een geneste `<svg>`. De pijlen in de stapregels versprongen 6 px met een breder terugvallettertype (Chromium 156 in de CI): kolommen in em. | CI groen in Chromium 156 en WebKit 27.2 |
| `4ca8361` | De test van het ballabel mat in WebKit 28 px te laag: nu op de glyphs (`glyphBox()`). | idem |
| `c4173ee` | Focus onder de kopbalk (WCAG 2.4.11): met Shift+Tab stond stap 01 op y 0–48 onder de kopbalk van 65 px, 0 px zichtbaar (390 × 844). Nu `scroll-padding-top`. De lens stond aan de randen van de schermafbeelding +9, −11, +10 en −12 px naast de wijzer: nu gerekend over de afbeelding, minder dan 1 px. | Chromium 153, lokaal |
| `0364708` | De cijfers bleven op 0 in een venster lager dan ±198 px (gemeten bij 390 × 180 en 320 × 164): de telling start nu op het eerste cijfer. Met de tekstafstand van WCAG 1.4.12 liep de beginplek tot 18 px over de pijl en het doel tot 21 px in het soort: nu breekt een plek binnen zijn eigen kolom. Bij 320 px raakte het doel het soort (1,4 px): niet meer. | Chromium 153, lokaal, 320 tot 1440 px |
| daarna | Het ballabel staat in de rechterhelft van het veld links van de bal: het Engelse label liep bij stap 4 tot 320,5 px bij 320 px breed (er scrolde niets). Beeldbudget op de schermafbeelding van de lens: AVIF 23,9 KB (budget 27,5), WebP 40,0 KB (budget 46,0). | Chromium 153, lokaal |

## Tussenpagina (20 november 2026)

Branch `tussenpagina`. De site toont een tussenpagina in plaats van de homepage van Hars, terwijl Kay de site opnieuw opzet (Kay, 20 november 2026): de kopbalk zonder knop, Kays statement, zijn zin over Coachboard met de link, en het adres op inktblauw. In het palet Inkt, dat Kay koos uit drie voorstellen om van Hars af te zijn (20 november 2026). Geen eiland, geen script, geen afbeelding. De volledige pagina blijft in de repo en wordt niet gebouwd. Gemeten in Chromium 153 (Playwright 1.64.1) in een Linux-container, tegen `wrangler dev` op de build van deze branch. Niet gemeten: WebKit (de container kan het niet downloaden) en de preview-URL van Cloudflare.

### Het palet Inkt

Vijf kleuren in `src/styles/tokens.css`, naast de acht van Hars (die bij de volledige pagina horen). De pagina's die gebouwd worden, de tussenpagina en de 404-pagina, staan in Inkt. De pagina is eerst in Hars gebouwd en gemeten (walnoot-donker en amber), met dezelfde opbouw en dezelfde tests; alle cijfers hieronder zijn van Inkt.

| Voorgrond | Achtergrond | Waar | Contrast |
|---|---|---|--:|
| inkt `#1f1a17` | papier `#fdfbf8` | de kopbalk, de 404-pagina | 16,7:1 |
| inkt | linnen `#f5f1eb` | de eerste zin van het statement, de zin over Coachboard, de link | 15,3:1 |
| grafiet `#4a433d` | papier | de andere taal in de kopbalk, de zin op de 404-pagina | 9,4:1 |
| inktblauw `#1e40af` | linnen | de tweede zin van het statement, de lijn onder de link, de focusring | 7,8:1 |
| inktblauw | papier | de focusring in de kopbalk en op de 404-pagina, de lijn onder een link daar | 8,4:1 |
| papier | inktblauw | het adres op de voet, de rand van de focusring daar | 8,4:1 |

`src/styles/tokens.test.ts` rekent ze na (tekst minstens 4,5:1, lijnen minstens 3:1). `theme-color` is papier. Het inktblauw is dat van de favicons en van `og.png` (fase 10), die niet veranderd zijn.

### Geen overloop, tikvlakken, axe

- **Breedtes:** 320, 340, 360, 375, 390, 393, 412, 430, 480, 560, 700, 859, 860, 1024, 1280 en 1440 px, NL en EN: nergens horizontaal scrollen, geen element buiten beeld, het statement op vier regels zonder afgekapte regel, het adres op één regel, de kopbalk 65 px.
- **Tikvlakken:** 5 links (de naam, NL, EN, de link naar Coachboard, het adres), geen onder 44 px, op telefoonbreedte en op 1280 px.
- **axe** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`): 0 bevindingen, op telefoonbreedte en op 1280 px.
- **Tekstafstand (WCAG 1.4.12):** met regelhoogte 1,5, letters 0,12em en woorden 0,16em is geen regel van het statement afgekapt, op 320, 393, 560, 860, 1280 en 1440 px. De langste regel is dan 8,6em ("HANDBALL COACH."); het vak is 8,8em.
- **Zonder de lettertypen** (320, 375 en 1280 px): geen horizontaal scrollen; het statement blijft vier regels hoog, een te brede regel is afgekapt tot Barlow Condensed er is.

### Lighthouse mobiel

Lighthouse 12.8.2, het standaardprofiel mobiel (412 × 823), tegen `wrangler dev`. Twee keer per methode. Best Practices en SEO: 100 in elke run.

| Pagina | Methode | Performance | Accessibility | LCP | CLS | TBT | FCP |
|---|---|--:|--:|--:|--:|--:|--:|
| `/` | gesimuleerd | 100, 100 | 100, 100 | 1,4 s | 0 | 0 ms | 1,4 s |
| `/` | devtools | 100, 100 | 100, 100 | 0,8, 0,9 s | 0 | 0 ms | 0,8, 0,9 s |
| `/en/` | gesimuleerd | 100, 100 | 100, 100 | 1,4 s | 0,001 | 0 ms | 1,4 s |
| `/en/` | devtools | 100, 100 | 100, 100 | 0,9, 1,0 s | 0,001 | 0 ms | 0,9, 1,0 s |

- **CLS 0,001 op `/en/`:** de link naar Coachboard schuift één regel op. De zin erboven heeft op 412 px in het terugvallettertype drie regels en in Barlow twee.
- **Eerste meting (nog in Hars), vóór twee aanpassingen:** CLS 0,0015 (`/`) en 0,003 (`/en/`). Het adres had de `<wbr>` van de volledige pagina, en de link een pijl: wat op een regel na tekst komt, verspringt als het lettertype van die tekst binnenkomt. Het adres is nu één stuk en de link heeft geen pijl.
- **Verkeer:** 7 verzoeken, 119,6 KB: het document (4,3 KB), vijf lettertypen (114,2 KB) en `favicon.svg` (1,1 KB). JetBrains Mono 400 laadt niet: de pagina gebruikt het niet.

### Groottes

`npm run budget`:

| Meting | Vóór (Hars) | Tussenpagina | Budget |
|---|--:|--:|--:|
| JS op de pagina (gzip) | 24,8 KB (drie eilanden) | 0 KB | 28,4 KB |
| Alle JS in `_astro/` (gzip) | 24,8 KB | 9,8 KB (de renderer van Svelte, door geen pagina geladen) | 28,4 KB |
| HTML `/` (gzip) | 13,3 KB | 3,7 KB | 15,2 KB |

De budgetten zijn niet aangepast: ze horen bij de volledige pagina.

### Tests

- `npm run verify` groen: 183 unittests, links (22 interne links in 3 pagina's), budget (18 controles).
- e2e in de container, alleen project `android` (geen WebKit): alle 127 groen, waarvan 68 in `e2e/holding.spec.ts`. De specs van de volledige pagina draaien niet zolang de tussenpagina er staat (`playwright.config.ts`). De volledige e2e in beide projecten: CI op de pull request.
- De weg terug, twee stappen: `Home.astro` weer in de twee paginabestanden en `"hars"` in `src/data/palette.ts`. Dan is `npm run verify` groen (183 unittests, 24 interne links, 30 budgetcontroles) en draaien de 272 tests van de volledige pagina groen (project `android`), in Hars als voorheen; `e2e/holding.spec.ts` draait niet. Met één van de twee stappen faalt `src/data/palette.test.ts`.

## Landingspagina (25 november 2026)

De opening "van zaal naar bord" uit Kays mockup: zijn statement, "Kruising MO–LO" uit de bibliotheek van Coachboard als 3D-scène die met het scrollen meeloopt, en het bord van Coachboard aan het eind. Eigen regels voor deze pagina (Kay, 25 november 2026): een live 3D-scène met three.js, met een eigen JS-budget.

### Het palet Oranje

| Kleur op achtergrond | Wat | Contrast |
|---|---|--:|
| marine op krijt | tekst, de stappen | 17,1:1 |
| oranje-donker op krijt | de tweede zin van het statement, de tellers van de stappen | 4,9:1 |
| leisteen op krijt | de andere taal, de titel van de aanval | 7,2:1 |
| marine op oranje | de knop | 5,0:1 |
| krijt op marine | het adres | 17,1:1 |
| oranje op krijt | de focusring, de lijn onder links, een schijf van de aanval | 3,4:1 |
| oranje op marine | de focusring en de lijn onder het adres op de voet | 5,0:1 |

### Geen overloop, tikvlakken, axe

- **Breedtes:** 320, 360, 390, 430, 560, 859, 860, 1024, 1280 en 1440 px, NL en EN, met en zonder minder beweging, bij 0, 50 en 100% van de opening: nergens horizontaal scrollen; het statement op vier regels zonder afgekapte regel.
- **Tikvlakken:** 7 links in het Nederlands (de naam, NL, EN, de titel van de aanval, "Bewerk deze aanval in Coachboard", de knop, het adres), 6 in het Engels (de titel is daar tekst: de bibliotheek heeft geen Engelse pagina); geen onder 44 px, op telefoonbreedte en op 1280 px.
- **axe** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`): 0 bevindingen, op telefoonbreedte en op 1280 px. Tab bereikt elke link in volgorde, met de ring; de kopbalk bedekt nooit wat de focus heeft.
- **Langs het scrollen:** het statement bij 0%, stap 1 bij 20%, stap 2 bij 38%, stap 3 bij 49%, stap 4 bij 65%, het bord bij 100% (`e2e/landing.spec.ts`). De scène en het bord liggen aan het eind op elkaar: op 390 × 844 een overlay van de twee zonder verschuiving.
- **Minder beweging:** de gewone opening, zonder scène en zonder hoge sectie.

### Groottes

`npm run budget`:

| Meting | Tussenpagina | Landingspagina | Budget |
|---|--:|--:|--:|
| JS op de pagina (gzip) | 0 KB | 158,3 KB (de opening met three.js, de runtime van Svelte en de renderer van Astro) | 182,0 KB |
| Lazy JS (gzip) | 0 KB | 0 KB | 0 KB |
| Alle JS in `_astro/` (gzip) | 9,8 KB | 158,3 KB | 182,0 KB |
| HTML `/` (gzip) | 3,7 KB | 9,0 KB (de CSS en het bord als SVG erin) | 15,2 KB |

Het JS-budget is gemeten plus 15%. De volledige pagina had 28,4 KB: dat budget komt terug met die pagina.

### Lighthouse

Nog niet gemeten: in de container draait geen Lighthouse. Te meten op de preview-URL van de branch, twee keer per methode.

### Tests

- `npm run verify` groen: 214 unittests, links (22 interne links in 3 pagina's), budget (22 controles).
- e2e in de container, alleen project `android` (geen WebKit), met de Chrome van de container (WebGL via SwiftShader): alle 111 groen, waarvan 52 in `e2e/landing.spec.ts`. De volledige e2e in beide projecten: CI op de pull request.

## Werkbank (4 december 2026)

Branch `fase-13-werkbank`. De site toont de Werkbank: artboard "2 · Werkbank" van het ontwerp op het canvas "Homepage-hero kayhardam.dev", zoals het was (Kay, 4 december 2026: "Ik wil toch live met werkbank 2, originele versie"), zonder kaart 2 en zonder het spel bij hover van artboard 4. De kopbalk, "Werkplaats" met de rode stip en Kays statement, het werk met één kaart (Coachboard, met het veld van de eerste stap van "Kruising MO–LO"), en het adres op de donkere voet. Geen eiland, geen script, geen afbeelding: het veld is een SVG in de HTML. Gemeten in Chrome for Testing 158 (Playwright 1.64.1) in een Linux-container, tegen `wrangler dev` op de build van deze branch. Niet gemeten: WebKit (de container kan het niet downloaden) en de preview-URL van Cloudflare.

### Het palet Inkt, met rood

Inkt krijgt een achtste kleur, het rood van Coachboard (`--rood #c8102e`): de verdediging op het veld, de stip bij "Werkplaats", de laatste punt van het statement en de lijn onder het adres. De naam is een voorstel. Het veld heeft de kleuren van Coachboard van nu: `Court.svelte` is de kopie van 15 oktober, die alleen in zijn kleuren verschilt van Coachboards `Court.svelte` van nu; `src/components/board/court-inkt.css` geeft de kopie die kleuren, als tokens van Inkt.

| Voorgrond | Achtergrond | Waar | Contrast |
|---|---|---|--:|
| donker inktblauw | wit | het statement, de kopbalk | 15,7:1 |
| leisteengrijs | wit | "Werkplaats", de andere taal, de zin over Coachboard, het bijschrift | 6,2:1 |
| donkergrijs | wit | de techniek | 8,1:1 |
| wit | koningsblauw | de status "Live", een label op een aanvaller | 12,5:1 |
| rood | wit | de laatste punt van het statement | 5,9:1 |
| wit | rood | het label van de keeper | 5,9:1 |
| koningsblauw | lichtgrijs | een aanvaller op het veld | 11,4:1 |
| rood | lichtgrijs | een verdediger op het veld | 5,4:1 |
| rood | doelgebied `#e1e3e8` | een verdediger in het doelgebied | 4,6:1 |
| leisteengrijs | lichtgrijs | de lijnen van het veld | 5,6:1 |
| wit | donker inktblauw | het adres, de witte rand van de focusring op de voet | 15,7:1 |
| rood | donker inktblauw | de lijn onder het adres: versiering, het adres is de enige tekst op de voet | 2,7:1 |

`src/styles/tokens.test.ts` rekent ze na; `src/styles/colours.test.ts` houdt de kleuren van het veld vast.

### Geen overloop, tikvlakken, axe

- **Breedtes:** 320, 340, 360, 375, 390, 393, 412, 430, 480, 560, 700, 859, 860, 1024, 1280 en 1440 px, NL en EN: nergens horizontaal scrollen, geen element buiten beeld, het statement op vier regels onder 860 px en op twee vanaf 860 px, het adres op één regel, de naam en de taalwissel op één rij.
- **Tikvlakken:** 5 links (de naam, NL, EN, de link naar Coachboard, het adres), geen onder 44 px, op telefoonbreedte en op 1280 px.
- **axe** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`): 0 bevindingen, op telefoonbreedte en op 1280 px. Tab bereikt elke link in volgorde, met de ring.
- **Tekstafstand (WCAG 1.4.12):** met regelhoogte 1,5, letters 0,12em en woorden 0,16em lopen de regels van het statement door in plaats van afgekapt te worden, en zijn het statement, de naam van het project en de status heel, op 320, 393, 560, 860, 1280 en 1440 px. Op 320 px breekt "handbaltrainer." dan midden in het woord: het is breder dan de pagina.
- **Zonder de lettertypen** (320, 375 en 1280 px): geen horizontaal scrollen; het statement heeft evenveel regels als met Barlow. WebKit op Linux (de CI) vindt de vervanger niet bij naam en neemt zijn eigen vette letter: dan lopen de regels anders, en is "COACHBOARD" op 320 px breder dan de kaart (330 px in de eerste CI-run). De naam wordt nu afgekapt tot Barlow Condensed er is, zoals de naam in de kopbalk; de pagina scrolt nooit opzij.
- **Minder beweging:** de stip pulseert niet.

### Verschuiven bij het laden

Met de lettertypen 500 ms later, op 320, 393, 412, 859, 860, 1280 en 1440 px, NL en EN: CLS 0 op elke breedte. Drie dingen maken dat zo:

- **De regels van het statement liggen vast**: elke zin is één tekst, met een regeleinde tussen de helften dat onder 860 px de regel breekt en daarboven een spatie is. Zo staat er op geen regel iets na een tekst.
- **Een systeemletter staat in voor Barlow 800 en Barlow Condensed 800** tot die er zijn (Arial Bold, Helvetica Bold, Liberation Sans Bold, Arimo Bold of Roboto Bold, met `local()`): geschaald tot hij niet breder is (90% en 65%), met hun stijg- en daalhoogte. Zonder die vervanger zakte het statement 4 tot 8 px en sprong "Live" op 393 px van onder "COACHBOARD" ernaast, waardoor de kaart 37 px opschoof (CLS 0,020).
- **De rode punt is geschilderd**, een verloop op de tekst van de laatste zin, rood in de laatste 0,195em: een eigen element na de tekst schoof mee als Barlow binnenkwam (CLS 0,0003 tot 0,0019).

Wat nog kan schuiven, is wat onder Kays zin in de kaart staat, als die in het terugvallettertype anders afbreekt; dat is op een telefoon onder de vouw.

### Lighthouse mobiel

Lighthouse 12.8.2, het standaardprofiel mobiel (412 × 823), tegen `wrangler dev`. Twee keer per methode. Accessibility, Best Practices en SEO: 100 in elke run.

| Pagina | Methode | Performance | LCP | FCP | CLS | TBT |
|---|---|--:|--:|--:|--:|--:|
| `/` | gesimuleerd | 98, 98 | 2,1, 2,0 s | 1,7 s | 0 | 0 ms |
| `/` | devtools | 100, 100 | 0,9, 1,0 s | 0,9, 1,0 s | 0 | 0 ms |
| `/en/` | gesimuleerd | 99, 98 | 2,0 s | 1,7 s | 0 | 0 ms |
| `/en/` | devtools | 100, 100 | 0,9, 1,0 s | 0,9, 1,0 s | 0 | 0 ms |

- **Ter vergelijking, de tussenpagina in dezelfde container:** gesimuleerd 99, LCP 1,7 s, FCP 1,5 s. De Werkbank is in de simulatie 0,2 tot 0,3 s later: zeven lettertypen in plaats van vijf (Barlow 800 voor het statement, JetBrains Mono 400 voor de labels) en het veld in de HTML. Met echte vertraging (devtools) zijn beide onder de seconde, en is de LCP gelijk aan de FCP: het statement staat er meteen, in de vervanger of in Barlow.
- **Verkeer:** 9 verzoeken, 167,0 KB: het document (6,4 KB), zeven lettertypen (159,4 KB) en `favicon.svg` (1,1 KB).

### Groottes

`npm run budget`:

| Meting | Tussenpagina | Werkbank | Budget |
|---|--:|--:|--:|
| JS op de pagina (gzip) | 0 KB | 0 KB | 182,0 KB |
| Alle JS in `_astro/` (gzip) | 9,8 KB | 9,8 KB (de renderer van Svelte, door geen pagina geladen) | 182,0 KB |
| HTML `/` (gzip) | 3,7 KB | 5,7 KB (de CSS en het veld als SVG erin) | 15,2 KB |
| Grootste lettertype | 22,8 KB (Barlow 600) | 23,0 KB (Barlow 800) | 26,2 KB |

De budgetten zijn niet aangepast.

### Tests

- `npm run verify` groen: 225 unittests, links (22 interne links in 3 pagina's), budget (19 controles).
- e2e in de container, alleen project `android` (geen WebKit), met de Chrome van de container: alle 127 groen, waarvan 68 in `e2e/werkbank.spec.ts`. De volledige e2e in beide projecten: CI op de pull request.
- De weg terug naar de tussenpagina: `Holding.astro` weer in de twee paginabestanden; het palet blijft `"inkt"`.

## Opruimen (5 december 2026)

Branch `fase-14-opruimen`. Kay beslist over vier open punten (5 december 2026): `README.md` beschrijft de Werkbank, het rood houdt de naam `--rood`, en het Engels van de Werkbank ("Workshop", "Work", "Live" en "Step 1/4") is geen voorstel meer. Op de pagina verandert niets. Gemeten in Chrome for Testing 158 (Playwright 1.64.1) in een Linux-container.

### De build

`dist/` is byte voor byte die van `main` (`de2b305`, fase 13): op beide gebouwd, dezelfde 26 bestanden met dezelfde SHA-256. Wat verandert, is commentaar in `tokens.css` en `en.ts`, en tekst buiten de build (`README.md`, `AGENTS.md`). Lighthouse, verschuiven bij het laden en de breedtes zijn dus die van fase 13: niet opnieuw gemeten.

`npm run budget` geeft voor HTML `/` 5,9 KB gzip (budget 15,2 KB). De tabel van fase 13 noemt 5,7 KB: die meting was van vóór de laatste aanpassingen aan de CSS van de Werkbank (op `ddc4342` 5,8 KB, op `main` 5,9 KB).

### Het bijschrift onder het veld

Gemeten voor de keuze tussen "Step 1/4" en "Step 1 of 4": de breedte van het bijschrift (JetBrains Mono 400, 12 px, hoofdletters, letters 0,14em), met het lettertype geladen. In de kaart heeft het 234 px op 320 px, en 274 px op 360 px.

| Bijschrift | Breedte | 320 px | Vanaf 360 px |
|---|--:|---|---|
| Crossing CB–LB · Step 1/4 | 222 px | één regel | één regel |
| Crossing CB–LB · Step 1 of 4 | 249 px | twee regels | één regel |
| Crossing CB–LB · 1/4 | 178 px | één regel | één regel |
| Kruising MO–LO · Stap 1/4 | 222 px | één regel | één regel |
| Kruising MO–LO · Stap 1 van 4 | 258 px | twee regels | één regel |

Kay koos "Step 1/4": het spiegelt "Stap 1/4" en blijft op elke breedte één regel.

### Tests

- `npm run verify` groen: 225 unittests, links (22 interne links in 3 pagina's), budget (19 controles).
- e2e niet in de container gedraaid: de build en de specs zijn die van fase 13. De volledige e2e in beide projecten: CI op de pull request.
