---
name: factory-ops
description: Comandi pratici della site factory per creare un sito nuovo, adottare un progetto esistente e pubblicare su GitHub Pages. Usala quando devi generare o adottare un progetto.
---

# Site factory: comandi

Root: `C:\Users\andre\site-factory`.

## Due lanci separati
- Nuovo sito -> `New-Site.ps1` -> `omp` parte in modalità `NUOVO`.
- Progetto esistente -> `Adopt-Project.ps1` -> `omp` parte in modalità `ESISTENTE`.
- `-NoLaunch` crea o adotta i file senza aprire `omp`.

## Sito nuovo
```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\andre\site-factory\New-Site.ps1 -Name nome-sito
```
- Il nome deve corrispondere a `[a-z0-9][a-z0-9-]*`.
- Node minimo: 22.12, oppure 24 LTS. Con Node più vecchio lo script si ferma.
- Crea `sites\nome-sito`, installa dipendenze e Playwright Chromium, ed esegue la prima build.
- `-Publish` crea il repo GitHub e pusha. Usalo solo se richiesto.
- Senza `-NoLaunch` lo script avvia `omp` nella modalità `NUOVO`, con la prima richiesta già pronta.

## Progetto esistente
```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\andre\site-factory\Adopt-Project.ps1 `
  -Path C:\percorso\progetto `
  -Branch redesign/AAAA-MM-GG
```
- Copia `.omp` e i template `design/` mancanti. Non sovrascrive file esistenti senza `-Force`; con `-Force` crea
  un backup `.bak-<data>`.
- Se è un repo git crea il branch; se ci sono modifiche non committate avvisa.
- Senza `-NoLaunch` avvia `omp` in modalità `ESISTENTE`, con l'audit come primo passo.

## Reference
- Le registrazioni stanno in `C:\Users\andre\site-factory\references`.
- Copia solo i clip necessari in `design\references\` del sito.

## Pubblicazione (solo su richiesta)
1. Commit e push su `main`; il workflow `.github/workflows/pages.yml` pubblica.
2. GitHub -> Settings -> Pages -> Source: GitHub Actions.
3. Dominio: `public/CNAME`, DNS secondo la documentazione GitHub aggiornata, HTTPS in Pages.
4. Nessun segreto nel repository e nessun servizio a pagamento oltre al dominio.