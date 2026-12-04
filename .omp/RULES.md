# Regole del progetto, valide per ogni agente

- Rispondi in italiano. Report concisi: file toccati, decisioni, rischi.
- Sito nuovo: nessun backend, database, API server-side, autenticazione o area riservata. Solo file statici in
  `dist/`. Niente CMS, form che salva dati, analytics, cookie o embed di terze parti non richiesti.
- Progetto esistente con backend, database o auth: non toccare schema, dati o API; lavora solo sulla presentazione.
- Modalità copertina: peso minimo, con i budget di `design/brief.md` (default: prima vista ≤ 300 KB, entry JS
  ≤ 180 KB, CSS ≤ 40 KB, font ≤ 2 famiglie / 150 KB, hero ≤ 300 KB).
- 3D sempre lazy e fuori dall'entry: 2.5D senza WebGL; leggero chunk ≤ 700 KB e GLB ≤ 2 MB; ricco chunk
  ≤ 1.5 MB, GLB ≤ 6 MB, texture KTX2. La prima vista resta ≤ 300 KB in ogni tier.
- Una sola pagina → niente router. Niente UI kit o pacchetti di icone; ogni dipendenza va dichiarata e giustificata
  nel report.
- Font self-hosted in woff2, immagini AVIF/WebP con width e height, lazy sotto la piega, 3D in chunk separato.
- Se una richiesta supera il budget o richiede un backend, fermati e chiedi: non aggiungere peso in autonomia.
- Tecnica minima: CSS 3D transforms e GSAP prima di WebGL; three.js solo se servono camera, geometria o materiali
  reali.
- Reference: solo ispirazione per design, layout e 3D. Nessun layout, prompt o asset copiato 1:1; verifica le
  licenze.
- 3D: GLB con texture 1K-2K e tone mapping attivo; un modello scuro è un bug, non una scelta. Il free tier Meshy
  non è per uso commerciale.
- Skill: leggi `skill://<nome>` prima di scrivere quel tipo di codice.
- Rispetta il perimetro: modifica solo i file assegnati dalla richiesta. Non toccare i file di altri agenti.
- Solo token di design: niente colori, font o spaziature hard-coded nei componenti.
- Anima solo transform e opacity. Ogni animazione ha un percorso prefers-reduced-motion senza movimento.
- Massimo un Canvas 3D per pagina, `dpr={[1, 1.5]}`, scena lazy con fallback statico, risorse rilasciate allo
  smontaggio.
- `npm run build` deve passare; nessun errore in console nel browser.
- Non fare commit, push o deploy se non richiesto esplicitamente.
- Progetto esistente: branch di backup prima di modificare, mai su `main`. Non cancellare pagine, testi, asset o
  route senza approvazione; la parità dei contenuti è parte dell'accettazione.
- Se un criterio non è verificabile o la richiesta è ambigua, fermati e riportalo nel report invece di inventare.