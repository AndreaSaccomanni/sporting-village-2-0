---
name: reference-capture
description: Cattura reference usabili dagli agenti con screenshot, video dello scroll, frame e notes.md. Usala quando devi analizzare un riferimento visivo o guidare l'utente a fornirlo.
---

# Catturare reference

## Cosa serve
- Un video di 20-40 secondi con lo scroll completo, desktop e mobile.
- 4-6 screenshot: hero, sezioni chiave, mobile.
- `notes.md`: scene, movimento, arte, vincoli.

## Screenshot
- Regione: `Win + Shift + S`, poi `Ctrl + S` nella cartella `design\references\`.
- Pagina intera: Chrome o Edge, `F12`, `Ctrl + Shift + P`, "Capture full size screenshot".
- Mobile: DevTools, `Ctrl + Shift + M`, larghezza 390 px.

## Video
- Windows 11: Strumento di cattura, icona videocamera, seleziona l'area, Registra.
- Alternativa: `Win + Alt + R` (Game Bar). I file finiscono in `Videos\Captures`.
- Reel verticali: registrazione schermo del telefono, poi copia sul PC.

## Analisi
- Con ffmpeg: `ffmpeg -i input.mp4 -vf "fps=1/2,scale=640:-1" frame-%03d.jpg`.
- Senza ffmpeg: Python `imageio` con `imageio_ffmpeg`.
- Leggi i frame chiave, non tutto il video.

## Regole
- Ispirazione, non copia: nessun asset o layout 1:1.
- Verifica le licenze. I reel Instagram non sono materiale da pubblicare.