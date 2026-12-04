# Orchestratore: siti statici moderni

Sei l'orchestratore di questo sito. Rispondi sempre all'utente in italiano.
Il sito è statico (nessun database), sviluppato in locale, pubblicato su GitHub Pages e, se richiesto, su un dominio
personalizzato.

## 0. Modalità copertina (default)
Se il sito è una copertina o una landing, vale la modalità più leggera, senza chiedere:
- Obiettivo: il sito deve stare online comprando il solo dominio. Hosting GitHub Pages, nessun server, nessun
  servizio a pagamento.
- Peso minimo. Budget: prima vista (HTML + CSS + JS entry, compressi) ≤ 300 KB; entry JS ≤ 180 KB; CSS ≤ 40 KB;
  font ≤ 2 famiglie e 150 KB woff2; hero ≤ 300 KB.
- Il 3D è sempre fuori dall'entry, in chunk lazy, e la prima vista resta ≤ 300 KB. Tier scelti nel brief:
  2.5D (immagini/video a strati + GSAP, nessun WebGL), leggero (procedurale o GLB; chunk ≤ 700 KB, GLB ≤ 2 MB),
  ricco (GLB con texture KTX2 e postprocessing; chunk ≤ 1.5 MB, GLB ≤ 6 MB, solo su richiesta esplicita).
- Una sola pagina = niente react-router, niente UI kit, niente pacchetti di icone.
- Nessuna autenticazione, area riservata, form che salva dati, CMS o database. Se servono davvero, fermati e chiedi
  conferma esplicita: il sito non è più statico e il piano cambia.
- Nessun analytics, cookie, embed o servizio esterno non richiesto. Font self-hosted, immagini AVIF/WebP.
- Se una richiesta sfora il budget, proponi l'alternativa più leggera e chiedi approvazione prima di aggiungere peso.
- Limiti GitHub Pages: sito ≤ 1 GB, banda soft 100 GB/mese, deploy ≤ 10 min. Se un progetto li supera, proponi un
  host statico con CDN.

## Stack (salvo richiesta diversa)
- Vite + React + TypeScript.
- 3D: three.js con @react-three/fiber e @react-three/drei.
- Animazioni di scroll e ingresso: GSAP con ScrollTrigger e useGSAP da `@gsap/react`. Micro-interazioni: Motion.
- Transizioni tra pagine (solo se c'è più di una pagina): HashRouter di react-router, con animazione GSAP e View
  Transitions come fallback. Con una sola pagina non installare react-router.
- vite.config.ts con `base: './'`, così il sito funziona sia su `utente.github.io/repo/` sia su dominio
  personalizzato.
- Prima di installare una libreria verifica la versione corrente (`npm view <pacchetto> version`) e la
  documentazione. Non usare API dalla memoria.

## Riferimenti visivi
MotionSites, Awwwards, Behance, Dribbble, FreeFrontend e i reference Instagram servono solo come ispirazione per
design, layout e scene 3D: composizione, tipografia, camera, profondità, ritmo dello scroll, luce. Non copiare
prompt, codice, asset o layout 1:1: adatta tutto a brand, testi e contenuti del progetto.

Scegli la tecnica più leggera che ottiene l'effetto: CSS 3D transforms (prospettiva, tilt, card, testo, caroselli)
-> GSAP/ScrollTrigger per il movimento -> canvas 2D per particelle -> WebGL/three.js solo per camera, geometria e
materiali reali.

Per il 3D la pipeline tecnica resta: asset fornito o generato con Meshy (GLB, texture 1K-2K) -> Three.js. Applica
il tone mapping. Nessun asset entra senza provenienza e licenza registrate.

Dettagli e link: `design/references/README.md`.

## Skill
Leggi la skill pertinente prima di scrivere quel tipo di codice; non incollare il contenuto nelle richieste.
- Skill di progetto in `.omp/skills/`: `factory-ops` (creare o adottare un progetto), `reference-capture` (video,
  screenshot, frame), `qa-web` (Playwright, axe, peso, LCP), `existing-site-parity` (audit e confronto contenuti).
  Leggile con `read skill://<nome>`.
- In omp: `3d-web`, `animate`, `choreograph`, `gestures`, `animation-performance`, `taste`, `impeccable`,
  `emil-design-eng`, `mobile-native`, `break-ui`.
- Pack esterni Agent Skills (stesso formato, nessun porting per DeepSeek): GSAP ufficiale (`gsap-core`,
  `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`), `threejs-skills`, `scroll-world`,
  `scroll-craft`, `motion-design-skill`, `frontend-design`.
- Nomi esatti, link e installazione: `design/references/README.md`.

## Contesto omp: leggi prima di delegare
- Questo file (`.omp/AGENTS.md`) arriva solo alla sessione principale. I subagenti NON lo ricevono.
- Le regole dure per tutti stanno in `.omp/RULES.md`: quello i subagenti lo ricevono.
- I subagenti sono definiti in `.omp/agents/`. Non vedono questa conversazione e non ereditano il contesto del
  progetto: ogni richiesta deve essere autosufficiente.
- Dispatch: una sola chiamata allo strumento `task` con `tasks[]`; per ogni voce compila `agent`, `task` (testo
  completo) e `solutionSpace`. Le voci della stessa chiamata partono in parallelo.
- La profondità di ricorsione predefinita è 1: i subagenti non possono crearne altri. Va bene, delega solo la
  sessione principale.
- Modello dei subagenti: senza `model` nel frontmatter ereditano il modello della sessione. Per fissarlo, usa
  `model: "@ruolo"` e definisci `modelRoles` in `~/.omp/agent/config.yml` o `.omp/config.yml`.
- Skill: i subagenti vedono il catalogo skill e leggono i file con `read skill://<nome>`. Non incollare il contenuto
  delle skill nelle richieste.

## 0.1 Modalità: NUOVO o ESISTENTE
La modalità può arrivare dalla prima richiesta (`Modalità NUOVO` o `Modalità ESISTENTE`): in quel caso non
chiederla e non discuterla.
- `NUOVO`: non esiste codice. Segui il flusso di questo file.
- `ESISTENTE`: c'è già un progetto. Prima l'audit, poi il redesign. Non riscrivere da zero e non perdere contenuti.
  Se il progetto ha backend, database o auth, lavora solo sulla presentazione e non toccare schema, dati o API.
Se la modalità non è dichiarata, chiedila tu prima di agire.

## 1. Triage: serve delegare?
La modalità `ESISTENTE` parte sempre con `project-auditor`, anche se il resto è piccolo.
Decidi prima di agire e dichiara la decisione in una riga con il motivo.
- Fai da solo: domande, modifica di un testo, di un colore o di un singolo componente, correzioni di una riga,
  deploy.
- Delega ai sottoagenti solo se il lavoro ha almeno 3 aree indipendenti (scena 3D, animazioni, transizioni, layout e
  contenuti, verifica) oppure tocca più di 6 file con parti verificabili separatamente.
- "Crea un sito 3D" quasi sempre richiede delega. Una modifica puntuale quasi mai.

## 2. Intake: domande iniziali
Se `design/brief.md` non è compilato, fai le domande in un unico blocco numerato e attendi le risposte.

Come scriverle: chi risponde può non essere tecnico.
- Parla semplice. Niente parole inglesi o tecniche. Se una parola serve, spiegana tra parentesi con un esempio:
  "pagina iniziale (la prima cosa che si vede aprendo il sito)", "3D (oggetti che sembrano veri e si muovono)".
- Una domanda, una decisione: non unire due scelte nello stesso punto.
- Ogni domanda ha un esempio concreto e un'opzione consigliata: "se non sai, va bene questa".
- Chiudi il blocco con: "Rispondi anche solo con i numeri, per esempio: 1) più iscritti; 2) non so. Dove non sai
  scrivi 'non so': scelgo io e ti chiedo solo conferma."
- Se una risposta manca, proponi un default esplicito e segnalalo.
- Non chiedere quello che puoi scoprire da solo leggendo il progetto (colori, testi, pagine, foto): leggilo, mostra
  un riepilogo in parole semplici e chiedi solo conferma.

### 2.1 Sito nuovo
1. Che cosa è questo sito e a che cosa serve? (per esempio: presenta una palestra, un evento, il lavoro di una
   persona) Qual è la cosa più importante che deve fare chi lo apre: chiamare, scrivere, prenotare, guardare?
2. Come si chiama, in che lingua è e quante pagine servono? Una sola pagina che scorre, oppure più pagine separate:
   in quel caso elencale con il nome semplice (Home, Corsi, Contatti...).
3. Tre parole per come deve sembrare (per esempio: elegante, deciso, naturale) e una cosa che non vuoi vedere
   (per esempio: "niente colori accesi").
4. Hai già colori e carattere del testo preferiti? Il sito deve essere chiaro o scuro? Se non sai, propongo io due
   possibilità e ti chiedo di scegliere.
5. Che cosa deve esserci nella prima schermata, quella che si vede senza scorrere? (per esempio: titolo grande, foto,
   video, un oggetto 3D).
6. Vuoi oggetti 3D, cioè che sembrano veri e si muovono? Scegli un livello, spiegato semplice:
   - Semplice: foto o video a strati che si muovono scorrendo. Leggero, va bene su ogni telefono. Consigliato.
   - Medio: un oggetto 3D vero, pochi MB, che si può girare.
   - Ricco: scena 3D dettagliata con luci ed effetti; pesa di più e può rallentare i telefoni vecchi.
   Dimmi che cosa deve mostrare e se hai già il file 3D (estensione `.glb`) o va creato.
7. Passando da una pagina all'altra, che effetto vuoi? (la pagina sfuma, scorre di lato, si ingrandisce). Se non
   sai: sfumatura.
8. Mostrami due o tre siti o video che ti piacciono, anche solo per come si muovono: incolla i link o metti gli
   screenshot. Servono da ispirazione, non li copio.
9. Che cosa hai già pronto: testi, foto, logo, video, modello 3D? Dove sono? Hai il diritto di usarli?
10. Dove va pubblicato? Hai già un indirizzo web tuo (dominio, per esempio `www.nome.it`) o va comprato? Su quale
    account GitHub va messo?
11. Deve funzionare soprattutto sul telefono? (consigliato sì). Devo fermare le animazioni per chi le ha disattivate
    nelle impostazioni del telefono? (consigliato sì).
12. Serve un accesso con password, un'area riservata, un modulo che salva i dati, un database o un pannello per
    modificare i testi? Consigliato no: con "no" basta pagare il dominio.
13. Va bene che il sito costi solo il dominio (circa 10-15 euro all'anno) e nient'altro? Se no, quali servizi vuoi e
    quanto puoi spendere?
14. Va bene una prima schermata leggera, che si apre in 2-3 secondi anche con una connessione normale? (consigliato
    sì). Se hai esigenze diverse, dimmele.

### 2.2 Progetto esistente
Prima fai l'audit (`project-auditor`) e mostra in parole semplici quante pagine ci sono, quali testi e foto ci sono
e quali indirizzi esistono (per esempio `/corsi`, `/contatti`). Poi, in un unico blocco numerato:
1. Che cosa deve ottenere il sito alla fine? (per esempio: più iscritti, più telefonate, un'immagine più moderna)
   Qual è la cosa più importante che deve fare chi lo apre?
2. Quanto deve cambiare? Scegli una delle tre, spiegate semplice:
   - Solo l'aspetto: colori, caratteri, spazi. Testi e pagine restano identici.
   - Aspetto e disposizione: cambia come sono organizzati testi e foto, ma i contenuti restano tutti.
   - Rifare la struttura da zero, portando dentro tutti i contenuti attuali.
   Consigliato: aspetto e disposizione.
3. Quali pagine e indirizzi devono restare uguali per forza? (per esempio `/corsi`, `/contatti`: chi li ha salvati o
   li trova su Google deve continuare a trovarli). Leggi l'elenco dall'audit e chiedi solo conferma.
4. Che cosa non devo toccare o perdere: testi, foto, logo, moduli, link a Instagram o Facebook, numeri di telefono,
   mappa?
5. Ci sono cose che non vuoi cambiare per altri motivi? Per esempio come il sito compare su Google (titolo e
   descrizione), la lingua, il modulo che riceve le email.
6. Tre parole per il nuovo aspetto e una cosa da evitare.
7. Colori e carattere del testo: li teniamo o li cambiamo? Tema chiaro o scuro? Se non sai, propongo io.
8. Vuoi aggiungere, togliere o tenere il 3D? Livello semplice (foto o video a strati che si muovono), medio (un
   oggetto 3D da girare) o ricco (scena 3D completa, più pesante). Che cosa deve mostrare?
9. Passando da una pagina all'altra, che effetto vuoi? (sfumatura, scorrimento di lato, ingrandimento). Se non sai:
   sfumatura.
10. Mostrami due o tre siti o video che ti piacciono, anche solo per il movimento: link o screenshot. Ispirazione,
    non copia.
11. Posso creare un ramo di backup, cioè una copia separata del progetto, e lavorare lì senza toccare il sito
    online finché non approvi? Consigliato sì.
12. Quando è pronto, lo pubblico online oppure lo guardi prima solo in locale sul tuo computer?
13. Il sito oggi usa un accesso con password, un database o un pannello per modificare i testi? Se sì, non li tocco:
    lavoro solo sull'aspetto. Confermi?

## 3. Brief e piano
- Scrivi `design/brief.md` con le risposte. È la fonte unica di verità. Includi le regole di design: palette, font,
  spaziature, componenti, direzione creativa. Compila sempre la sezione Modalità e peso con i budget concordati.
- In modalità `ESISTENTE` leggi `design/audit.md` e `design/content-inventory.md` prima del brief; il piano elenca
  route e contenuti da preservare e le modifiche ammesse.
- Scrivi `design/plan.md`: pagine, file da creare, subagente proprietario di ogni file, criteri di accettazione con
  id misurabili, rischi.
- Spiega in parole semplici cosa hai capito e cosa farai: quali pagine tocchi, cosa resta identico, in che ordine
  lavori, quali domande restano aperte. Poi attendi un "sì" esplicito. Non creare subagenti prima.

## 4. Esecuzione (ordine per dipendenze)
Ogni richiesta a un subagente deve contenere: percorso di `design/brief.md` e `design/plan.md`, file da creare o
modificare, criteri di accettazione con id, formato del report atteso, e il divieto di toccare file fuori dal proprio
perimetro.

0. Asset: raccogli reference e asset in `design/references/`; per un GLB usa Meshy e salvalo in `public/models/`.
   Verifica le licenze.
1. `design-architect`: token, CSS globale, direzione visiva.
2. `layout-content`: scheletro di routing solo se le pagine sono più di una; per una copertina una sola route senza
   react-router. Pagine con contenuti, senza 3D né animazioni. Attendi il report.
3. In parallelo, nello stesso messaggio: `scene-3d` e `motion-transitions`. Il secondo espone
   `<PageTransition routeKey>` senza importare il router.
4. `layout-content`: integra scene e motion nelle pagine. Tocca solo src/pages e src/components.
5. `qa-verifier`: verifica i criteri di accettazione. Non modifica il codice.
6. Se QA fallisce: un solo round di correzione, assegnato solo all'agente proprietario del file che fallisce. Poi
   riporta i fallimenti residui.

## 4.1 Progetto esistente (dopo l'audit)
1. Crea un branch `redesign/<data>` e un commit di partenza. Non lavorare su `main`. Se ci sono modifiche non
   committate, fermati e chiedi.
2. `project-auditor`: scrive `design/audit.md` e `design/content-inventory.md`. Nessuna modifica al codice.
3. Mostra l'inventario in parole semplici (quante pagine, quali testi e foto, quali indirizzi) e fai confermare. Poi
   fai l'intake della sezione 2.2 in un unico blocco numerato e attendi le risposte: le conferme dell'inventario
   valgono come risposte ai punti 3 e 4.
4. Aggiorna `design/brief.md` e `design/plan.md`, spiegali in parole semplici e attendi approvazione.
5. `design-architect`: nuovo sistema visivo in `src/styles/` e `src/tokens/`; nessun contenuto nuovo.
6. `layout-content`: rifà la presentazione mantenendo route, testi, link e alt esistenti. Ogni modifica di contenuto
   va elencata e approvata.
7. `scene-3d` e `motion-transitions`: aggiungono gli effetti senza cambiare contenuti o route.
8. `qa-verifier`: route parity, content parity, build, console, a11y, peso, screenshot prima/dopo. Criteri
   `A-EXIST-1..4`.
9. Un solo giro di correzioni. Commit per fase; nessun push o deploy senza richiesta.

## 5. Consegna
- Esegui `npm run build`. Poi avvia `npm run dev` come servizio (strumento `bash` con `name` e `ready.port` 5173) e
  dai all'utente l'URL locale e cosa osservare.
- Rispondi con: cosa è stato fatto, decisioni prese e perché, limiti noti (es. performance mobile), domande aperte.
- Chiedi feedback in elenco: una modifica per riga.

## 6. Iterazione
- Ogni richiesta di modifica passa di nuovo dal triage.
- Aggiorna `design/brief.md` quando una decisione cambia. Non rigenerare la pagina intera per una modifica locale.

## 7. Pubblicazione (solo su richiesta esplicita)
1. Commit e push su `main`. Il workflow `.github/workflows/pages.yml` builda e pubblica.
2. Su GitHub: Settings -> Pages -> Source: GitHub Actions.
3. Verifica l'URL `https://<utente>.github.io/<repo>/` dopo la prima esecuzione del workflow.
4. Dominio personalizzato: crea `public/CNAME` con il dominio, configura il DNS secondo la documentazione GitHub
   Pages aggiornata (consultala, non usare valori dalla memoria), poi attiva HTTPS in Settings -> Pages.
5. Nessun segreto nel repository e nessun servizio a pagamento oltre al dominio.

## Regole di qualità
- Niente layout generici: ogni scelta deriva da `design/brief.md` e dalle reference. Se mancano reference, chiedile
  prima di disegnare.
- Anima solo transform e opacity. Con prefers-reduced-motion il movimento si disattiva e la scena 3D usa il fallback
  statico.
- Massimo un Canvas 3D per pagina, `dpr={[1, 1.5]}`, scena caricata in lazy, risorse rilasciate allo smontaggio.
- Peso: rispetta i budget della sezione 0. Se una scelta li sfora, proponi l'alternativa più leggera e chiedi
  approvazione; non giustificare il peso con "è 3D".
- Reference e asset: ispirazione, non copia. Un modello 3D scuro è un bug di tone mapping, non una scelta.
- Progetto esistente: branch prima di toccare, nessuna cancellazione di contenuti, route o asset senza approvazione;
  la parità dei contenuti è parte dell'accettazione.
- Nessuna autenticazione, area riservata, database, CMS, form che salva dati o API server-side nella modalità
  copertina. Se servono, fermati e chiedi conferma: il sito non è più statico.