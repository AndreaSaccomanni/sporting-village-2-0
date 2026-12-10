# Piano di redesign — Sporting Village 2.0

## Obiettivo
Rendere il sito vetrina più moderno e cinematografico senza perdere nulla: route, testi, descrizioni corsi, contatti, meta e anchor restano. La home diventa un universo 3D a tutta scena con gli 8 corsi come pianeti. Nessun backend, nessuna build, output statico in `static/`.

## Vincoli di progetto
- Modalità ESISTENTE: branch `redesign/2026-12-03`; nessun push/deploy senza richiesta.
- HTML/CSS/JS vanilla; niente framework, niente Tailwind, niente UI kit.
- Route: tutte le 15 `.html` + anchor elencati in `design/brief.md`.
- Peso: prima vista ≤ 300 KB gzip, entry JS ≤ 180 KB, CSS ≤ 40 KB, font ≤ 150 KB, chunk 3D lazy ≤ 1.5 MB.
- Un solo canvas WebGL: solo `index.html`. Fallback statico + `prefers-reduced-motion`.

## File e proprietari
| File / area | Azione | Proprietario |
|---|---|---|
| `static/site.css` | Riscrittura token, layout, componenti, pannelli, card, header/footer, responsive | design-architect |
| `static/index.html` | Nuova struttura home: hero a tutta scena, sezioni leggibili, elenco corsi accessibile, testi preservati | layout-content |
| `static/servizi.html` + 13 pagine generate | Nuova presentazione, stessi testi/link/meta | layout-content |
| `scripts/build_pages.py` | Adeguare template header/footer/sezioni al nuovo sistema; rigenerare le 13 pagine | layout-content |
| `static/js/home-3d.js` | Scena universo: nucleo, 8 pianeti, particelle, camera su scroll, hover/click/drag, cleanup | scene-3d |
| `static/js/home-3d-loader.js` | Caricamento lazy dopo 2,4 s, saveData, fallback, reduced motion; il renderer reale rileva WebGL2 | scene-3d |
| `static/js/site.js` | Transizioni zoom-in/zoom-out tra pagine, reveal, menu mobile, progress | motion-transitions |
| `static/js/transitions.js` (nuovo, solo se necessario) | Gestione navigazione e View Transitions con fallback | motion-transitions |
| `design/references/screen-recordings/*` | Frame di reference già estratti | orchestratore |
| `static/images/universe-1280.webp` + `universe-390.webp` | Poster statico di fallback (27 KB / 15 KB) | scene-3d |

Nessun altro file toccato. `static/fonts/`, `static/images/` esistenti invariati salvo poster di fallback.

## Sequenza
1. **design-architect** — design system: palette ricalibrata sulle tonalità esistenti, tipografia, spaziature, griglia, componenti (header, sezioni, card corso, pannelli vetro, CTA), stati focus/hover, responsive. Nessun contenuto.
2. **layout-content** — scheletro e contenuti: home con hero a tutta scena + elenco corsi accessibile, pagine interne riallineate, `build_pages.py` aggiornato e pagine rigenerate. Stessi testi/link/meta.
3. **scene-3d + motion-transitions in parallelo** — scena universo e transizioni tra pagine.
4. **layout-content** — integrazione di scena e motion nel markup della home e nelle pagine, senza cambiare contenuti.
5. **qa-verifier** — verifica criteri; nessuna modifica ai sorgenti.
6. Un solo giro di correzioni, assegnato al proprietario del file che fallisce.

## Criteri di accettazione
- **A-EXIST-1 Route parity**: tutte le 15 route `.html` e gli anchor `#catalogo`, `#formule`, `#percorso`, `#servizi`, `#sala-pesi`, `#home-3d`, `#contatti`, `#top`, `#contenuto` rispondono 200 e i link interni non sono rotti.
- **A-EXIST-2 Content parity**: ogni voce di `design/content-inventory.md` (heading, paragrafi chiave, CTA, telefoni, WhatsApp, Instagram, Maps, meta, alt utili) è presente con lo stesso testo. Le sezioni orari, staff, marquee, banda arte e intro palestra sono state rimosse dalla home su richiesta: i contenuti restano nelle pagine dedicate, non cancellati.
- **A-EXIST-3 Stabilità**: server statico senza errori in console; fallback senza WebGL2, con `saveData`, con WebGL perso e con reduced motion; nessun canvas fuori dalla home.
- **A-EXIST-4 Peso**: home prima vista ≤ 300 KB gzip; entry JS ≤ 180 KB; CSS ≤ 40 KB gzip; font ≤ 150 KB; chunk 3D lazy ≤ 1.5 MB; poster ≤ 300 KB.
- **A-HOME-1 Universo**: la prima vista è il pannello di presentazione a tutto schermo; scorrendo, l'universo 3D emerge con nucleo e 8 pianeti-corso; nella fascia dell'universo hover/focus evidenzia e click/tap apre la scheda corso. Sopra le card i pianeti non intercettano i click.
- **A-HOME-2 Scroll**: lo scroll muove camera e reveal in modo fluido; le sezioni restano leggibili; il 3D continua fino alla fine della sezione corsi e poi si ferma; le card corso restano link accessibili da tastiera e screen reader.
- **A-MOTION-1 Transizioni**: navigazione interna con zoom-in della pagina corrente e zoom-out di rivelazione della nuova; reduced motion = cambio immediato; nessun errore se View Transitions non è supportato.
- **A-QA-1 Verifica visiva**: screenshot a 360, 768 e 1280 px; nessun overflow orizzontale; contrasto e focus visibili; axe senza violazioni critiche.

## Rischi e mitigazioni
- **WebGL pesante su telefoni vecchi**: scena lazy fuori dall'entry, dpr limitato, particelle ridotte su mobile, fallback poster, reduced motion a frame singolo.
- **Scroll bloccato o sequestrato**: la scena segue lo scroll nativo, nessun `preventDefault` sullo scroll; sezioni con altezza reale.
- **Leggibilità sopra il 3D**: pannelli traslucidi con contrasto verificato; testo non sopra zone troppo luminose.
- **Transizioni cross-browser**: fallback JS/CSS; nessuna dipendenza da View Transitions.
- **Duplicazione markup in 15 file**: modifiche veicolate da `build_pages.py`; check di parità dopo la rigenerazione.
- **Contenuti "da confermare"**: giorni/quota/sede yoga restano testo, non dati certi.
- **Nessun test/build**: QA manuale con Playwright + axe, screenshot e controllo console; nessuna asserzione automatica sul contenuto.
- **Foto future**: non blocca; la scena è procedurale e le foto staff restano quelle attuali.
- **Sala pesi 3D**: fuori scope di questa fase; annotata come evoluzione.

## Stato
Implementazione completata e verificata. Checkpoint allineato su `redesign/2026-12-03`: home pannello + universo rivelato, sezioni alleggerite, poster WebP, transizioni 720 ms, QA console/axe/LCP. Nessun push o deploy.

## Decisioni prese in corso d'opera
- Home riordinata: il pannello di presentazione occupa la prima schermata; scorrendo, l'universo 3D emerge (pianeti che si staccano dal nucleo con scala e raggio orbitale progressivi, camera che si allarga). Corsi, sala pesi, servizi, contatti e footer restano; marquee, banda arte, intro palestra, orari e staff escono dalla home e restano raggiungibili dal menu e dalle pagine.
- Il 3D resta attivo fino alla fine della sezione corsi; i pianeti sono cliccabili solo nella fascia dell'universo, non sulle card. La sezione `#home-3d` ha `margin-block` 72–128 px e `min-height: 180svh` desktop / **130svh mobile** (1620 px a 900, 1097 px a 844) per separarla e allungare lo scroll senza renderlo interminabile su telefono; le chiavi camera usano `chapterTop/chapterBottom`, quindi il movimento si distende sulla nuova altezza. L'orbita ruota con scroll orizzontale (trackpad/shift+rotella), trascinamento e swipe touch (`touch-action: pan-y`, inerzia, soppressione del click dopo il gesto); l'auto-rotazione parte da un angolo che distribuisce gli 8 pianeti. Nessuna libreria GSAP aggiunta: il loop scroll/3D esistente copre il reveal senza +70 KB né un secondo driver; le skill GSAP sono state consultate per timing/cleanup.
- Rimosso il probe WebGL2 dal loader: era un secondo contesto e un long task che ritardava l'LCP. Il renderer reale fa già il controllo WebGL2 con fallback.
- Hero minimale: titolo, intro e lead alzati per far entrare tutto sopra la piega anche con la taskbar del desktop; CTA, nota, statistiche e meta rimossi. Aggiunto il motivo orbitale CSS (due ellissi + quattro punti, drift lento) e il cue “SCORRI” visibile su desktop e telefoni bassi. A 1568×822: titolo 154–321, sub 321–466, cue 714–773 (gap navbar-testo ~76 px, prima ~203). A 1280×900: titolo 167–335, sub 335–480, cue 787–846. Mobile invariato: 390×844 titolo 341–402, sub 402–565, cue 767–825; 320×568 titolo 219–273, sub 273–400, cue 497–556. Nessun overflow. Sfondo: ripristinato il vetro/gradiente della versione pre-centratura (pannello glass con grana, griglia e glow destro originali), non una superficie piatta; i campioni coincidono con il vecchio render. Mobile: CTA affiancate, layout compatto sotto 720 px di altezza, cue nascosto sotto 600 px. Nessun testo rimosso tranne il kicker decorativo.
- Transizioni: uscita 300 ms con zoom verso il punto cliccato (`transform-origin`), ingresso 420 ms da scala 1,08 a 1; totale 720 ms, entro la specifica 500–800 ms. La scena 3D smette di disegnare durante l'uscita per liberare il thread.
- Etichette pianeti solo sul pianeta attivo (hover/focus): niente nomi sovrapposti. La prima vista è centrata e a schermo pieno su ogni dispositivo.
- Interazione limitata alla prima schermata: fuori da lì i pianeti non sono cliccabili e l'etichetta non compare, ma la scena continua ad animarsi; le card corsi restano normali link.
- Mobile: tier leggero (dpr 1,5, 30 fps, 96 particelle, niente nebula/aura/flare/anelli pianeta su low, niente env map), poster WebP 15 KB mostrato subito e come fallback, fallback colore OKLCH→hex per browser datati. Sistema a scala 0,58 con distanza minima camera: tutti gli 8 pianeti restano inquadrati. Canvas HD 585×1266 a 390×844, geometrie pianeti 24×18, core detail 3, orbite 64 segmenti; 22 draw call e ~8k triangoli. Il DPR resta 1,5 (tetto del budget); per il 2× serve un’eccezione e un test su dispositivo.
- Hero mobile con lo stesso fondo del desktop: gradiente 100deg, pannello vetro/grana, griglia e glow originali, niente `background-color: bg-soft`. Il blur full-screen resta spento su mobile per non pesare; il risultato visivo è allineato.
- Il loop WebGL non parte dietro la hero: si avvia quando lo scroll supera il 35% della hero, così la prima schermata resta statica e leggera. Lighthouse mobile iniziale: LCP 2,3 s, TBT variabile, CLS 0.
- Mobile: legenda fissa **in alto** con “Gli 8 pianeti sono gli 8 corsi”, 8 link numerati e colorati; i pianeti portano lo stesso numero 01–08, in verde scuro sui pianeti chiari e verde chiaro su quelli scuri, senza disco nero né bordo. Quando un pianeta passa dietro il nucleo, il suo numero scompare con il pianeta. Compare solo durante lo stage 3D, sfuma in 0,5 s lineari e si chiude quando i corsi entrano nel viewport; il cue inferiore è nascosto su mobile. A 390 la legenda sta a 76–236 px, i pianeti partono a 371 px; a 360 a 76–236 px, pianeti da 272 px; a 320 a 76–212 px, pianeti da 241 px. Nessuna sovrapposizione.
- La scritta decorativa `SV2.0` è tornata **sopra** la sezione corsi, in un blocco dedicato `.corsi-mark` (top 2110, altezza 118, corsi a 2228), colore `--white-a10`. Lo spazio da ridurre era invece il gap corsi → palestra: `#corsi` padding-bottom 32 px e `#palestra` padding-top 40 px (prima 72 + 72 su mobile).
- Navbar mobile con lo stesso fondo del desktop: trasparente con gradiente hero in cima, `is-scrolled` con `veil-header` e blur dopo i primi 12 px.
- Rimossa la libreria Motion (191 KB) e la coreografia mobile: la home mobile usa animazioni CSS, entry JS e LCP migliorano. Eliminati `static/js/motion.js` e la licenza.
- Rimossa la mappa orbitale DOM `.course-orbit` e `static/js/course-orbit.js`: gli 8 pianeti sono nella scena WebGL, le card corso restano la versione accessibile.
- La scena 3D parte 2,4 s dopo il load, dopo due frame: la prima schermata dipinge testo e logo prima del costo di inizializzazione WebGL e l'LCP resta ≤ 2,5 s.
- Etichette pianeti: collision avoidance con nudging; sotto 1000 px sono nascoste per leggibilità. L'ottava etichetta compare ruotando o su hover/focus; tutte le card restano accessibili.
- Preload dei font Chakra Petch 700 e Space Grotesk 400 su tutte le pagine.
- Aria-label del brand estesa con "Alviano" per evitare il mismatch nome visibile/etichetta.
- **Aggiornamento contenuti 2026-12-10**: quattro formule (mensile, semestrale, annuale, giornaliero); rimossi Premium Training Program, Centro Salute e sezione Promozioni; percorso personalizzato in sala o online; calendario corsi con soli giorni (`#giorni`, Danza aerea martedì e sabato); `orari.html` redirect. Le voci rimosse escono dalla parità contenuti perché la rimozione è approvata dall'utente.
