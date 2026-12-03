# Sporting Village 2.0 — sito multi-pagina

Sito statico (HTML, CSS e JavaScript, senza build) per **ASD Sporting Village 2.0**, palestra e centro corsi ad Alviano (TR). La home ha una scena 3D a tutto schermo che accompagna lo scroll; ogni voce del menu ha una pagina dedicata, ogni corso ha la sua scheda con insegnante, orari e dettagli. Non ha database, autenticazione, form o cookie di profilazione.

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
| `static/index.html` | Home: hero e sezioni sopra un unico sfondo 3D fisso (corsi, palestra, servizi, orari, staff, contatti) |
| `static/corsi.html` | Catalogo degli otto corsi con filtro per categoria |
| `static/corso-*.html` | Una pagina per corso: programma, benefici, insegnante, orari, corsi correlati |
| `static/servizi.html` | Abbonamenti mensile e annuale, percorso personalizzato, servizi e promozioni |
| `static/palestra.html` | La palestra, i tre percorsi della sala pesi e il Centro Salute |
| `static/orari.html` | Calendario indicativo di corsi e sedi |
| `static/staff.html` | Team fisso e insegnanti dei corsi |
| `static/contatti.html` | Leonardo e Jacopo, telefono e WhatsApp, sede e social |
| `static/site.css` | Design system, layout, animazioni, responsive; trattamenti traslucidi delle sezioni sulla scena 3D |
| `static/js/site.js` | Menu mobile, reveal on scroll, barra di avanzamento, filtro corsi, coreografia Motion della home mobile |
| `static/js/home-3d.js` | Sfondo 3D a tutta pagina: bilanciere, dischi, manubrio, palla medica, camera a keyframe ancorati alle sezioni, scroll/pointer damped |
| `static/js/home-3d-loader.js` | Caricamento differito dopo il load; fallback per reduced motion, WebGL assente, `saveData` o errore |
| `static/js/three.module.min.js` + `three.core.min.js` | Three.js r180 self-hosted (MIT); nessuna CDN a runtime |
| `static/js/three.LICENSE.txt` | Licenza MIT di Three.js |
| `static/js/motion.js` | Motion 14.14.0 (UMD, locale, MIT): caricato solo nella home mobile; licenza in `motion.LICENSE.txt` |
| `static/fonts/` | Chakra Petch e Space Grotesk, self-hosted (licenza SIL OFL) |
| `static/images/` | Logo, favicon e immagine social |
| `static/images/art/` | 14 pannelli SVG originali per gli hero delle pagine (impianti, corsi, servizi, staff, contatti) |
| `static/images/home-3d-poster.jpg` | Frame statico usato come poster/fallback a tutto schermo |
| `static/images/staff/` | Ritratti dello staff ricavati dalle card Instagram |
| `scripts/build_pages.py` | Generatore delle pagine interne e dei corsi (strumento di sviluppo) |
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

- **Instagram** [@sportingvillage2.0](https://www.instagram.com/sportingvillage2.0/): corsi, insegnanti, orari pubblicati, indirizzo e contatti.
- **Corsi**: danza aerea, calisthenics, yoga, posturale, funzionale, pilates, boxe e Zumba. Ogni pagina indica l'insegnante ricavato dai post del profilo. Le descrizioni di danza aerea, calisthenics, yoga, funzionale e posturale sono quelle fornite dalla società (file di Leonardo).
- **Insegnanti**: Michela Dominici (danza aerea), Giacomo Spaccini (calisthenics), Cristina Filacchione e Paolo Pileri (yoga, Alviano e Guardea), Jacopo Schiaroli (posturale e funzionale), Giulia Sirocchi (pilates), Andrea Fioretti (boxe), Maria Cleri (Zumba).
- **Staff fisso**: Leonardo Bonaccorsi, Jacopo Schiaroli, Matteo Carboni e Rocco Guazzaroni. Le card di Mara Monetini, Michela Marcucci e Matteo Luzi sono state rimosse dalla pagina Staff e dalla home.
- **Sala pesi**: tre percorsi — pacchetto base con scheda personalizzata inclusa nell'abbonamento, programmazione a lungo termine per chi vuole allenarsi in maniera più specifica, personal trainer al fianco per tutto l'allenamento.
- **Servizi e abbonamenti**: mensile e annuale per la sala pesi; percorso personalizzato (anamnesi, scheda, supporto in sala, verifiche, risultati); personal training; Workout + Nutrition; Premium Training Program di 6 mesi; Off-Season di 5 settimane; Centro Salute.
- **Promozioni**: la pagina servizi cita le promo delle scorse stagioni (inizio stagione, Gift Card, Summer) senza spacciarle per attuali.
- **Orari**: giorni e orari sono indicativi e raccolti dagli ultimi post; il calendario ufficiale va confermato in segreteria.
- **Contatti**: solo Leonardo (`333 896 6872`) e Jacopo (`347 354 2153`), con telefono e WhatsApp per entrambi, senza canali preferenziali.
- **Google Maps**: Vocabolo Giardino, snc — 05020 Alviano (TR).
- La stagione indicata è **2026/2027**.

Da confermare con la società prima della pubblicazione:

- organico attuale, ruoli e insegnanti dei corsi;
- quote attuali di mensile e annuale: non pubblicare prezzi vecchi;
- orari completi di tutti i corsi e della sala;
- sede esatta delle lezioni di yoga a Guardea;
- eventuale email ufficiale;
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

- Tutte le 15 pagine HTML rispondono con HTTP 200 e non hanno riferimenti locali mancanti.
- Layout a 320×700, 360×800, 390×844, 768×800, 1024×800 e 1440×900: `scrollWidth === clientWidth`, nessuno scroll orizzontale di pagina.
- Menu mobile: apertura, chiusura con link, tasto Esc, blocco dello scroll e ripristino del focus.
- Filtro del catalogo corsi: “Tutti”, “Forza”, “Mobilità”, “Ritmo”, “Acrobatica” mostrano solo le card corrette.
- Ogni pagina corso mostra l'insegnante, gli orari e i corsi correlati; il vecchio blocco ripetuto “Da qui, dove vuoi andare?” è stato rimosso dalle pagine corso.
- Le pagine interne hanno un hero a tutta altezza su mobile: la prima schermata resta scura, senza sezioni chiare.
- Nella home mobile lo staff è nascosto e la riga statistiche passa sotto l’hero: la prima schermata è dedicata allo slogan, con il 2.0 affiancato al titolo.
- La home mobile carica Motion solo sotto 720px e con `prefers-reduced-motion` disattivato; titolo, 2.0, testi e glow hanno un ingresso coreografato.
- Ogni pagina interna sostituisce il grande numero con un pannello grafico SVG originale; la home ha una banda grafica “Otto discipline” tra corsi e palestra. I pannelli hanno un drift lento, disattivato con reduced motion.
- **Home 3D**: un solo canvas fisso dietro l’intera home, su desktop e mobile. La camera segue lo scroll con keyframe ancorati ai centri delle sezioni (`#home-3d`, `#corsi`, `#palestra`, `#servizi-preview`, `#staff`, `#contatti`), quindi resta in sincrono anche se cambia l’altezza della pagina. Il canvas è decorativo (`aria-hidden`, non focusabile), il copy resta HTML; le sezioni dark usano un velo `rgba(7, 10, 8, .8)`, le light `rgba(238, 242, 236, .93)`, l’hero un gradiente solo su mobile.
- **Budget 3D**: 24 draw call, 26k triangoli, 179 KB gzip per Three.js + 5,6 KB per la scena e 0,6 KB per il loader; DPR limitato a 1.75 desktop / 1.5 mobile; nessuna shadow map né post-processing. Scroll, pointer e camera passano da un solo valore damped, senza hijack; il loop si ferma a tab nascosto.
- **Fallback 3D**: poster sfocato a tutto schermo per `prefers-reduced-motion`, WebGL assente, `saveData`, errore di caricamento o JavaScript disattivato; `webglcontextlost` ferma la scena e mostra il poster.
- La home mobile chiude la prima schermata con un indicatore “Scorri”; il filtro del catalogo usa un fade-through breve e il conteggio visibile dei corsi. Il cursore luminoso delle card è aggiornato con `requestAnimationFrame`. Il pulse dei label usa transform/opacity, non box-shadow.
- I cross-link tra pagine usano una barra compatta “Continua” con pillole, non tre card ripetute.
- I link testuali non hanno sottolineatura; restano riconoscibili da colore, freccia e hover.
- Staff solo con Leonardo, Jacopo, Matteo Carboni e Rocco Guazzaroni; nessuna card di Mara, Michela o Matteo Luzi.
- Sala pesi con i tre percorsi richiesti, sia in home sia in `palestra.html`.
- Foto staff ricampionate con più spazio sopra la testa: i volti non sono tagliati.
- Nessun errore in console; font e immagini sono locali.
- `prefers-reduced-motion` rispettato.

## Nota

Il sito è in locale: non è stato pubblicato e non è stato creato alcun dominio. Logo, ritratti e foto di sala provengono dal profilo Instagram della società: per una stampa o un uso su larga scala conviene richiedere i file originali e verificare i consensi.
