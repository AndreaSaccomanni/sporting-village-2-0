# Brief del sito
_Compilato dall'orchestratore dalle risposte dell'utente. Fonte unica di verità._

## Progetto
- Nome: ASD Sporting Village 2.0 — sito multi-pagina.
- Tipo e obiettivo: sito vetrina statico di palestra e centro corsi ad Alviano (TR). Obiettivo: immagine più moderna e più contatti via WhatsApp/telefono.
- Pagine: 15 route `.html` esistenti (home, corsi, servizi, palestra, orari, staff, contatti, 8 schede corso).
- Lingue: italiano.

## Modalità
- Nuovo / esistente: ESISTENTE.
- Livello (esistente): redesign — aspetto e disposizione; testi, descrizioni corsi, link, anchor e meta preservati.
- Route e contenuti da preservare: tutte le 15 route e gli anchor `#catalogo`, `#formule`, `#percorso`, `#servizi`, `#sala-pesi`, `#home-3d`, `#contatti`, `#top`, `#contenuto`; inventario completo in `design/content-inventory.md`.
- Audit (esistente): design/audit.md

## Modalità e peso
- Copertina/landing (modalità leggera): sì (sito statico senza backend).
- Solo costo del dominio (GitHub Pages + CNAME): sì.
- Autenticazione / area riservata / database / CMS: no.
- Budget prima vista (HTML+CSS+JS entry, gzip): ≤ 300 KB.
- Budget entry JS (gzip): ≤ 180 KB.
- Budget CSS (gzip): ≤ 40 KB.
- Font: 2 famiglie (Chakra Petch display, Space Grotesk testo), ≤ 150 KB woff2.
- Hero: ≤ 300 KB (poster statico del fallback).
- Tier 3D: ricco, richiesto esplicitamente dall'utente.
- Effetto: WebGL (three.js) con postprocessing; universo procedurale, nessun GLB per ora.
- Chunk 3D lazy: ≤ 1.5 MB (ricco); tre.js vendorizzato self-hosted, nessuna CDN.
- GLB: ≤ 6 MB se in futuro servirà un modello; per ora nessun GLB.
- LCP mobile: ≤ 2.5 s.
- Servizi esterni ammessi: nessuno a runtime (solo link uscenti a Instagram, WhatsApp, Maps).

## Direzione creativa
- Tre aggettivi: moderno, elegante, 3D/interattivo.
- Da evitare: effetto "sito generico"; niente colori accesi estranei al brand.
- Reference (file in design/references/ o URL): frame in `design/references/screen-recordings/` ricavati dalle 8 registrazioni schermo fornite dall'utente. Effetti osservati: campo di particelle scuro con nucleo luminoso e tipografia enorme ("Starting in the noise"); pannelli di vetro flottanti su scena 3D architettonica con accento rosso; oggetti 3D di prodotto sospesi; transizioni di camera fluide; testo che cambia con lo scroll. Solo ispirazione: nessun asset o layout copiato.
- Video del movimento: `C:\Users\andre\Videos\Registrazioni dello schermo\*.mp4` (8 file, 2026-12-03). Fotogrammi derivati in `design/references/screen-recordings/`.

## Reference e asset
- Reference (URL o file in design/references/): `design-references/energym.io.{md,json}` + frame delle registrazioni.
- Video del movimento: registrazioni schermo utente, 4–62 s.
- Asset 3D: nessuno fornito. Scena procedurale (geometrie + shader + particelle). Le foto arriveranno in futuro.
- Licenza degli asset: three.js MIT, Motion MIT, font SIL OFL; logo e ritratti staff dal profilo Instagram (consensi da verificare, non modificare ora).
- Skill esterne installate: GSAP non presente; stack attuale senza build.

## Design
- Palette: mantenere i colori della palestra — fondo quasi nero `#070a08`, superfici verdi scure, verde brand `#00d15a`/`#53f58d`, testo chiaro. Tonalità ricalibrate per più profondità e contrasto; nessun colore nuovo fuori scala.
- Font: invariati (Chakra Petch display, Space Grotesk testo). Eventuale riduzione dei pesi solo se serve al budget.
- Tema chiaro/scuro: scuro.
- Spaziature e componenti chiave: griglia fluida, sezioni traslucide leggibili sopra la scena 3D, card corso, pannelli vetro, CTA WhatsApp/telefono, header sticky, menu mobile.

## 3D
- Soggetto: "universo Sporting Village": nucleo luminoso + 8 pianeti-corso in orbita, campo di particelle e profondità; la home occupa l'intera scena, soprattutto alla prima vista.
- Modello fornito: no; procedurale.
- Interazioni (scroll, zoom, click, drag, hover): scroll guida la camera; hover/focus evidenzia il pianeta; click/tap apre la scheda corso; drag per ruotare; frecce/tastiera per navigare.
- Fallback statico: poster CSS/immagine ≤ 300 KB se WebGL2 assente, `saveData`, errore o timeout; elenco corsi HTML accessibile sempre presente.
- Peso modello: nessun GLB.
- Texture 1K-2K e tone mapping: tone mapping ACES Filmic attivo.
- Evoluzione futura (fuori scope ora): rappresentazione 3D della sala pesi con foto/video forniti dall'utente, camera al centro della stanza.

## Transizioni
- Tipo per coppia di pagine: ingresso "dentro la pagina" — la vista corrente si avvicina/ingrandisce, poi la nuova pagina si allontana fino a definirsi (zoom-in → zoom-out). Fallback senza View Transitions: animazione CSS/JS su click + reveal in ingresso. Reduced motion: cambio immediato.

## Contenuti
- Testi e immagini disponibili: tutti quelli in `design/content-inventory.md`; foto staff esistenti. Nuove foto arriveranno in futuro.

## Aggiornamento contenuti 2026-12-10
- Abbonamenti: aggiunti semestrale e ingresso giornaliero; restano mensile e annuale.
- Rimossi Premium Training Program e Centro Salute (non attivo); rimossa la sezione Promozioni.
- Percorso personalizzato disponibile in sala o online, con programmazione e verifiche a distanza.
- Calendario corsi ridotto ai soli giorni; Danza aerea martedì e sabato. Nessun orario pubblicato.
- I giorni sono mostrati dentro le schede della pagina Corsi, in un'unica vista corso + giorni; nessuna tabella separata.
- `orari.html` resta come redirect a `corsi.html#giorni`, ancora sulla sezione catalogo.
- Le formule abbonamento hanno tutte lo stesso trattamento cromatico: nessuna card in evidenza.
- Servizi: rimosso il footer delle card (listino/condizioni in segreteria e CTA "Chiedi la quota").
- Servizi: quattro card della stessa altezza, con tre voci per formula; aggiunte "Nessun vincolo annuale", "Validità per tutta la stagione" e "Validità di un giorno".
- Corsi: rimossa la nota finale "Non sai quale scegliere?" con la CTA "Parla con il team".
- Servizi: rimossa la riga numeri sotto la hero.
- Footer unico e compatto su tutte le pagine: brand, nav, copyright; nessun blocco contatti ripetuto.
- Home: rimosse la banda indirizzo "Dove", la nota quote con "Tutti i servizi" e la striscia "Non sai da dove iniziare?"; ridotto lo spazio vuoto tra la sezione corsi e la sezione sala pesi.
- Pagine corso: rimossi il blocco "Altri corsi" e le immagini accanto al titolo (hero a una colonna, spazio libero per le foto future). Rimosse le immagini hero anche da Corsi e Servizi.
- Tutti i corsi sono aperti a uomini e donne; livelli "Bambini e bambine" esplicitati.
- Home: rimossi giorni e social.

## Pubblicazione
- Repo GitHub: AndreaSaccomanni/sporting-village-2-0.
- Dominio: nessuno; GitHub Pages `https://andreasaccomanni.github.io/sporting-village-2-0/`.
- Visibilità repo: pubblica (invariata).

## Vincoli
- Mobile prioritario: sì.
- Reduced motion obbligatorio: sì.
- Nessun database, nessun backend.
- Un solo canvas WebGL per pagina, solo home; altre pagine senza canvas.
- Parità route e contenuti: parte dell'accettazione.
