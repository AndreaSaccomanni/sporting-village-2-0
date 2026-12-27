# Sporting Village 2.0 — sito multi-pagina

Sito statico (HTML, CSS e JavaScript, senza build) per **ASD Sporting Village 2.0**, palestra e centro corsi ad Alviano (TR). La home apre su un pannello a tutto schermo con la presentazione e le statistiche; scorrendo, l'universo 3D emerge con gli otto corsi come pianeti cliccabili. Sotto restano i corsi, la sala pesi, i servizi e i contatti; giorni e staff si raggiungono dal menu, senza appesantire la home. Ogni corso ha la sua scheda con insegnante, giorni e dettagli. Le pagine si aprono con una transizione zoom di 720 ms, disattivata per chi preferisce ridurre il movimento. Non ha database, autenticazione, form o cookie di profilazione: per il funzionamento e per il banner usa solo `sessionStorage`, con un'informativa privacy e cookie dedicata.

## Anteprima in locale

```bash
cd static
python -m http.server 8099
```

Apri <http://127.0.0.1:8099/>. Per provarlo dal telefono sulla stessa rete:

```bash
cd static
python -m http.server 8098 --bind 0.0.0.0
```

Poi apri `http://<IP-del-PC>:8098/` dal telefono (es. `http://192.168.178.57:8098/`). Il firewall di Windows deve consentire la porta.

## Pubblicazione su GitHub Pages

Il sito è pubblicato da GitHub Pages con il workflow `.github/workflows/pages.yml`, che carica la cartella `static/` a ogni push su `main`.

- Sito: <https://andreasaccomanni.github.io/sporting-village-2-0/>
- Repository: <https://github.com/AndreaSaccomanni/sporting-village-2-0>

Non serve un dominio: gli URL canonici e `og:url` sono già impostati su `https://andreasaccomanni.github.io/sporting-village-2-0/`. Le pagine usano percorsi relativi, quindi continuano a funzionare anche in locale.

## Struttura

| File | Contenuto |
|---|---|
| `static/index.html` | Home: pannello di presentazione a tutto schermo, universo 3D rivelato dallo scroll su desktop e tablet, corsi, sala pesi, servizi e contatti; il pianeta centrale apre il tour 360° della sala pesi. Su telefono l'universo WebGL non viene caricato |
| `static/corsi.html` | Catalogo degli otto corsi con filtro per categoria e giorni/sedi unificati (`#giorni`) |
| `static/corso-*.html` | Una pagina per corso: programma, benefici, insegnante, giorni, corsi correlati |
| `static/servizi.html` | Abbonamenti mensile, semestrale, annuale e giornaliero; programmazione a lungo termine da aggiungere all'abbonamento; personal; corsi |
| `static/palestra.html` | La palestra e i tre percorsi della sala pesi, con accesso al tour 360° |
| `static/orari.html` | Redirect permanente a `corsi.html#giorni` per mantenere il vecchio URL |
| `static/staff.html` | Team fisso e insegnanti dei corsi |
| `static/contatti.html` | Leonardo e Jacopo, telefono e WhatsApp, sede e social |
| `static/privacy.html` | Informativa privacy e cookie: titolare, dati e finalità, hosting GitHub Pages, conservazione, diritti, storage tecnico |
| `static/site.css` | Design system, layout, animazioni, responsive; trattamenti traslucidi delle sezioni sulla scena 3D |
| `static/sala-pesi.css` | Layout del tour 360°, HUD, controlli e adattamento mobile |
| `static/js/site.js` | Menu mobile, reveal on scroll, barra di avanzamento, filtro corsi, tilt 3D delle card, transizioni zoom tra pagine (300 ms in uscita, 420 ms in ingresso) |
| `static/js/consent.js` | Banner cookie con X, Solo necessari, Accetta tutti e riapertura da Preferenze cookie; scelta in `sessionStorage` (`sportingvillage2_cookie_consent`); gating per eventuali contenuti esterni |
| `static/js/home-3d.js` | Universo 3D: nucleo metallico, otto pianeti-corso, orbite, campo di particelle e nebulose; camera su scroll, drag e hover. I pianeti sono cliccabili solo nella prima schermata; l'etichetta compare solo sul pianeta attivo |
| `static/js/home-3d-loader.js` | Caricamento differito dopo il load; non parte sotto 721 px (telefono), così il 3D resta su desktop e tablet; fallback CSS per WebGL2 assente, `saveData` o errore; reduced motion renderizza un solo frame statico |
| `static/js/three.module.min.js` + `three.core.min.js` | Three.js r180 self-hosted (MIT); nessuna CDN a runtime |
| `static/js/three.LICENSE.txt` | Licenza MIT di Three.js |
| `static/fonts/` | Chakra Petch e Space Grotesk, self-hosted (licenza SIL OFL; testi in `OFL-ChakraPetch.txt` e `OFL-SpaceGrotesk.txt`) |
| `static/images/` | Logo, favicon, immagine social e poster statici dell'universo (`universe-390.webp`, `universe-1280.webp`) mostrati prima del WebGL e come fallback |
| `static/images/art/` | 14 pannelli SVG originali per gli hero delle pagine (impianti, corsi, servizi, staff, contatti) |
| `static/images/staff/` | Ritratti dello staff ricavati dalle card Instagram |
| `static/images/sala-pesi/` | Atlas desktop, mobile e a bassa risoluzione, poster e manifest del tour 360° |
| `scripts/build_pages.py` | Generatore delle pagine interne, dei corsi e di `privacy.html` (strumento di sviluppo) |
| `scripts/build_art.py` | Generatore dei pannelli SVG in `static/images/art/` (Pillow per il mosaico staff) |
| `.github/workflows/pages.yml` | Deploy automatico della cartella `static/` su GitHub Pages |
| `README.md` | Questo file |

Le pagine generate si possono rigenerare dopo aver modificato i dati in `scripts/build_pages.py`:

```bash
python scripts/build_pages.py
python scripts/build_art.py
```

Il sito pubblicato resta composto solo da file statici: lo script non serve in produzione.

## Contenuti e fonti

- **Instagram** [@sportingvillage2.0](https://www.instagram.com/sportingvillage2.0/): corsi, insegnanti, giorni pubblicati, indirizzo e contatti.
- **Corsi**: danza aerea, calisthenics, yoga, posturale, funzionale, pilates, boxe e Zumba. Ogni pagina indica l'insegnante ricavato dai post del profilo. Le descrizioni di danza aerea, calisthenics, yoga, funzionale e posturale sono quelle fornite dalla società (file di Leonardo).
- **Insegnanti**: Michela Dominici (danza aerea), Giacomo Spaccini (calisthenics), Cristina Filacchione e Paolo Pileri (yoga, Alviano e Guardea), Jacopo Schiaroli (posturale e funzionale), Matteo Luzi (posturale), Giulia Sirocchi (pilates), Andrea Fioretti (boxe), Maria Cleri (Zumba).
- **Staff fisso**: Leonardo Bonaccorsi, Jacopo Schiaroli, Matteo Carboni e Rocco Guazzaroni. Le card di Mara Monetini e Michela Marcucci sono state rimosse dalla pagina Staff e dalla home; Matteo Luzi resta fuori dallo staff fisso ed è indicato come istruttore del corso posturale.
- **Sala pesi**: tre percorsi — pacchetto base con scheda personalizzata inclusa nell'abbonamento, programmazione a lungo termine per chi vuole allenarsi in maniera più specifica, personal trainer al fianco per tutto l'allenamento.
- **Servizi e abbonamenti**: mensile, semestrale, annuale e giornaliero per la sala pesi; programmazione a lungo termine da aggiungere all'abbonamento (anamnesi, scheda, supporto, verifiche, risultati); personal; corsi.
- **Giorni dei corsi**: i giorni sono indicativi e raccolti dagli ultimi post; il programma ufficiale va confermato in segreteria.
- **Contatti**: solo Leonardo (`333 896 6872`) e Jacopo (`347 354 2153`), con telefono e WhatsApp per entrambi, senza canali preferenziali.
- **Google Maps**: Vocabolo Giardino, snc — 05020 Alviano (TR).
- La stagione indicata è **2026/2027**.

Da confermare con la società:

- organico attuale, ruoli e insegnanti dei corsi;
- quote attuali di mensile, semestrale, annuale e giornaliero: non pubblicare prezzi vecchi;
- giorni completi di tutti i corsi e della sala;
- sede esatta delle lezioni di yoga a Guardea;
- eventuale email ufficiale;
- P.IVA, email privacy e durate di conservazione di log e richieste (segnaposto `-----` in `privacy.html` e nel footer finché non vengono fornite);
- logo vettoriale (quello attuale è ricavato dal profilo Instagram);
- consenso all'uso delle foto dello staff e della sala pesi.

## Riferimento grafico

`design-references/energym.io.md` e `energym.io.json` raccolgono i token e le scelte grafiche di <https://energym.io/> usati come riferimento. Il sito non riprende testi, prodotti o contenuti: solo il linguaggio visivo — display corsivo, contrasto nero/bianco/verde, pillole bianche come azione secondaria, bordo verde superiore e scala tipografica.

## Pubblicazione futura

Il sito è pronto per essere caricato così com'è su GitHub Pages, Cloudflare Pages o qualsiasi hosting statico. Quando sarà disponibile il dominio:

1. pubblica la cartella `static/` come radice del sito;
2. aggiungi il dominio e il file `CNAME` (GitHub Pages) o il record DNS dell'hosting;
3. aggiorna i meta social con URL assoluti: `og:url`, `og:image` (`https://dominio.it/images/og-cover.jpg`) e aggiungi `<link rel="canonical">`;
4. verifica di nuovo il sito a 320 px, 390 px e desktop.

## Verifiche eseguite

- Tutte le 16 pagine HTML (15 pagine pubbliche più il redirect `orari.html`) rispondono con HTTP 200 e non hanno riferimenti locali mancanti.
- Layout a 320×700, 360×800, 390×844, 768×800, 1024×800 e 1440×900: `scrollWidth === clientWidth`, nessuno scroll orizzontale di pagina.
- Menu mobile: apertura, chiusura con link, tasto Esc, blocco dello scroll e ripristino del focus.
- Filtro del catalogo corsi: “Tutti”, “Forza”, “Mobilità”, “Ritmo”, “Acrobatica” mostrano solo le card corrette.
- Ogni pagina corso mostra l'insegnante, i giorni e i corsi correlati; il vecchio blocco ripetuto “Da qui, dove vuoi andare?” è stato rimosso dalle pagine corso.
- Le pagine interne hanno un hero a tutta altezza su mobile: la prima schermata resta scura, senza sezioni chiare.
- Nella home mobile lo staff è nascosto e la riga statistiche passa sotto l’hero: la prima schermata è dedicata allo slogan, con il 2.0 affiancato al titolo.
- La home mobile usa solo animazioni CSS (transform e opacity), disattivate con `prefers-reduced-motion`.
- Ogni pagina interna sostituisce il grande numero con un pannello grafico SVG originale; la home ha una banda grafica “Otto discipline” tra corsi e palestra. I pannelli hanno un drift lento, disattivato con reduced motion.
- **Universo Sporting Village**: la home è un sistema 3D. Il canvas fisso disegna un nucleo astratto con camera a quattro keyframe che segue lo scroll; il nucleo si può ruotare trascinando l’area dedicata nell’hero. Nessun hijack: lo scroll nativo resta nativo.
- **Orbit dei corsi**: nella sezione Corsi, un modulo foreground (DOM + CSS 3D) mette gli otto corsi in orbita. Si trascina per ruotare, hover/focus aggiornano il readout, le frecce cambiano corso; ogni pianeta è un link alla scheda. Su mobile si impila sotto il copy, resta trascinabile e non blocca lo scroll verticale.
- **Home scura**: sezioni dark `rgba(7, 10, 8, .62)`, ex-light `rgba(9, 14, 11, .72)`, contatti `.82`, footer `.88`; le card hanno tilt 3D al puntatore (solo pointer fine) e gli ingressi di sezione usano una leggera rotazione prospettica. L’hero mobile crea uno spazio dedicato al nucleo prima del testo.
- **Budget 3D**: 5 draw call WebGL, circa 15k triangoli, 179 KB gzip per Three.js + 4,8 KB per la scena, 0,6 KB per il loader e 2,5 KB per l’orbita; DPR limitato a 1.75 desktop / 1 low-tier mobile; nessuna shadow map né post-processing. L’orbita corsi è DOM, non un secondo contesto WebGL. Scroll, pointer e camera passano da un solo valore damped; il loop si ferma a tab nascosto.
- **Fallback 3D**: reduced motion → un frame statico senza loop, con i pianeti ancora cliccabili; WebGL2 assente, `saveData`, errore di caricamento o JavaScript disattivato → poster statico dell'universo (WebP, 15–27 KB); senza JS la scena resta nascosta e le card corsi restano disponibili. `webglcontextlost` ferma la scena e mostra il fallback.
- **Orbita hero**: gli anelli restano inclinati e statici; pianeti e puntini orbitano di continuo con `offset-path` e animazioni CSS autonome, non solo con il parallasse del mouse (che resta un extra su pointer fine). Con `prefers-reduced-motion: reduce` restano fermi.
- **Privacy e cookie**: banner con X, Solo necessari, Accetta tutti e riapertura da Preferenze cookie; scelta salvata per la scheda in `sessionStorage`, nessun cookie impostato e nessuna richiesta esterna prima del consenso. L'informativa è in `privacy.html`; P.IVA, email privacy e durate di conservazione sono segnaposto finché la società non li fornisce.
- Audit Network in contesto pulito sulle 15 pagine pubbliche a 1440 px e 390 px: solo richieste a `127.0.0.1`; nessun errore console o 404; nessun `<form>`; banner usabile da tastiera e touch (target almeno 44 px).
- **Mobile**: tier leggero con dpr 1,5 (canvas 585×1266 su 390×844), 30 fps, geometrie pianeti 24×18 e orbite a 64 segmenti, niente environment map né blur di sfondo; il poster resta visibile durante l'inizializzazione della scena.
- La home mobile chiude la prima schermata con un indicatore “Scorri”; il filtro del catalogo usa un fade-through breve e il conteggio visibile dei corsi. Il cursore luminoso delle card è aggiornato con `requestAnimationFrame`. Il pulse dei label usa transform/opacity, non box-shadow.
- I cross-link tra pagine usano una barra compatta “Continua” con pillole, non tre card ripetute.
- I link testuali non hanno sottolineatura; restano riconoscibili da colore, freccia e hover.
- Staff solo con Leonardo, Jacopo, Matteo Carboni e Rocco Guazzaroni; nessuna card di Mara, Michela o Matteo Luzi.
- Sala pesi con i tre percorsi richiesti, sia in home sia in `palestra.html`.
- Foto staff ricampionate con più spazio sopra la testa: i volti non sono tagliati.
- Nessun errore in console; font e immagini sono locali.
- `prefers-reduced-motion` rispettato.

## Nota

Il sito è pubblicato su GitHub Pages; non è stato creato un dominio personalizzato. Logo, ritratti e foto di sala provengono dal profilo Instagram della società: per una stampa o un uso su larga scala conviene richiedere i file originali e verificare i consensi.
