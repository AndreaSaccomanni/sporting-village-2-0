---
name: qa-web
description: Verifica pratica di un sito statico con build, screenshot a 360, 768 e 1280 px, console, reduced-motion, axe, peso gzip e LCP. Usala prima di consegnare.
---

# QA web

## Build e preview
```powershell
npm run build
npm run preview -- --port 4173
```

## Screenshot e console
```js
import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const width of [360, 768, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `qa/screenshots/home-${width}.png`, fullPage: true });
  console.log(width, errors);
  await page.close();
}
await browser.close();
```

## Accessibilità
```js
import AxeBuilder from '@axe-core/playwright';
const results = await new AxeBuilder({ page }).analyze();
```

## Peso
```js
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
const walk = d => fs.readdirSync(d, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk('dist')) console.log(f, zlib.gzipSync(fs.readFileSync(f)).length);
```
- Entry JS <= 180 KB, CSS <= 40 KB, prima vista <= 300 KB, 3D lazy entro il tier.
- LCP mobile <= 2.5 s con 4x CPU e Fast 4G.

## Criteri
- `A-WEIGHT-1..7`; `A-EXIST-1..4` se è un progetto esistente.
- Report in `qa/report.md`, una riga per criterio.