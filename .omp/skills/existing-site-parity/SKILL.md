---
name: existing-site-parity
description: Redesign di un progetto esistente senza perdere contenuti con audit, inventario, branch e confronto di route e testi prima e dopo. Usala in modalità ESISTENTE.
---

# Parità dei contenuti

## Prima di toccare
```powershell
git status --porcelain
git switch -c redesign/AAAA-MM-GG
```
Se ci sono modifiche non committate, fermati e chiedi.

## Audit
- `project-auditor` compila `design/audit.md` e `design/content-inventory.md`.
- Elenca route, heading, testi, CTA, link, meta, alt e asset.
- Fai confermare cosa preservare e cosa può cambiare.

## Cattura il prima
Con Playwright, per ogni route salva `{ url, title, h1, text, links, images }` in `qa/before.json`.

## Confronto
- Dopo il redesign ripeti su `qa/after.json` e confronta:
  - route mancanti o nuove;
  - testi e heading cambiati;
  - link e alt persi;
  - meta e title.
- Ogni differenza va elencata e approvata, non nascosta.

## Regole
- Nessuna cancellazione di pagine o asset senza approvazione.
- La parità è parte dell'accettazione (`A-EXIST-1..4`).