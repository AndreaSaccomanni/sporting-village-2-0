#!/usr/bin/env python3
"""Generate the inner pages and course pages of the Sporting Village 2.0 site.

The site itself stays static: run this script after editing data/content, then
serve the `static/` folder. Home and servizi.html are maintained by hand.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "static"
SITE_URL = "https://andreasaccomanni.github.io/sporting-village-2-0"

NAV = [
    ("corsi", "corsi.html", "Corsi"),
    ("servizi", "servizi.html", "Servizi"),
    ("palestra", "palestra.html", "La palestra"),
    ("orari", "orari.html", "Orari"),
    ("staff", "staff.html", "Staff"),
    ("contatti", "contatti.html", "Contatti"),
]

WA_LEO = "https://wa.me/393338966872?text=Ciao%20Leonardo%21%20Vorrei%20informazioni%20sul%20Sporting%20Village%202.0."
WA_JAC = "https://wa.me/393473542153?text=Ciao%20Jacopo%21%20Vorrei%20informazioni%20sul%20Sporting%20Village%202.0."

SPRITE = """
<svg class="svg-sprite" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-whatsapp" viewBox="0 0 24 24">
    <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
    <path d="M9 8.3c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.9 1.3 1.7 2.2 2.2.3.1.4.1.6-.1l.6-.7c.2-.2.3-.2.5-.1l1.6.7c.3.2.4.3.4.5 0 .3-.1 1-.6 1.4-.5.5-1.2.7-2 .6-1.1-.2-2.7-1-4-2.3-1.3-1.3-2.1-2.9-2.3-4-.1-.8.1-1.5.6-2Z" fill="currentColor" />
  </symbol>
  <symbol id="i-chat" viewBox="0 0 24 24">
    <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 21 11.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
    <path d="M8 11h.01M12 11h.01M16 11h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
  </symbol>
  <symbol id="i-arrow-right" viewBox="0 0 24 24">
    <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
  </symbol>
  <symbol id="i-arrow-up-right" viewBox="0 0 24 24">
    <path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
  </symbol>
  <symbol id="i-arrow-down" viewBox="0 0 24 24">
    <path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
  </symbol>
  <symbol id="i-instagram" viewBox="0 0 24 24">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.6" />
    <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6" />
    <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
  </symbol>
</svg>
"""


def header(active):
    links = []
    for key, href, label in NAV:
        cls = ' class="is-active"' if key == active else ""
        cur = ' aria-current="page"' if key == active else ""
        links.append(f'<a href="{href}"{cls}{cur}>{label}</a>')
    return f"""
    <header class="site-header" id="site-header">
        <div class="header-inner">
            <a class="brand" href="index.html" aria-label="Sporting Village 2.0 Alviano — torna alla home">
                <img class="brand-mark" src="images/logo-mark.png" width="99" height="55" alt="" />
                <span class="brand-text">
                    <span class="brand-name">Sporting Village</span>
                    <span class="brand-edition">2.0 <i>Alviano</i></span>
                </span>
            </a>
            <nav class="desktop-nav" aria-label="Navigazione principale">
                {"".join(links)}
            </nav>
            <a class="button button-primary header-cta" href="contatti.html">
                Scrivici
                <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg>
            </a>
            <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Apri il menu">
                <span></span><span></span><span></span>
            </button>
        </div>
    </header>
"""


def mobile(active):
    links = []
    for _key, href, label in NAV:
        links.append(f'<a class="mobile-link" href="{href}">{label}</a>')
    return f"""
    <nav class="mobile-panel" id="mobile-nav" aria-label="Menu mobile" inert>
        <div class="mobile-panel-inner">
            {"".join(links)}
            <div class="mobile-panel-foot">
                <p>Alviano (TR) · Stagione 2026/2027</p>
                <div class="mobile-panel-actions">
                    <a class="button button-primary" href="contatti.html">Contatti</a>
                    <a class="button button-ghost" href="https://www.instagram.com/sportingvillage2.0/" target="_blank" rel="noopener noreferrer">Instagram</a>
                </div>
            </div>
        </div>
    </nav>
"""


def footer():
    links = "".join(f'<a href="{href}">{label}</a>' for _, href, label in NAV)
    return f"""
    <footer class="site-footer">
        <div class="footer-inner">
            <a class="brand brand--footer" href="index.html" aria-label="Sporting Village 2.0 Alviano — torna alla home">
                <img class="brand-mark" src="images/logo-mark.png" width="99" height="55" alt="" />
                <span class="brand-text">
                    <span class="brand-name">Sporting Village</span>
                    <span class="brand-edition">2.0 <i>Alviano</i></span>
                </span>
            </a>
            <nav class="footer-nav" aria-label="Navigazione footer">{links}</nav>
            <p class="footer-note">© <span id="year">2026</span> ASD Sporting Village 2.0 · Alviano (TR)<br />Stagione 2026/2027</p>
        </div>
    </footer>
"""


def breadcrumb(items):
    parts = []
    for i, (label, href) in enumerate(items):
        if href:
            parts.append(f'<a href="{href}">{label}</a>')
        else:
            parts.append(f'<span aria-current="page">{label}</span>')
        if i < len(items) - 1:
            parts.append('<span class="breadcrumb-sep" aria-hidden="true">/</span>')
    return f'<nav class="breadcrumb" aria-label="Percorso">{"".join(parts)}</nav>'


def page_hero(title, lead, eyebrow, art, actions="", crumb="", extra="", art_label=""):
    art_caption = f'<span class="page-hero-art-label">{art_label}</span>' if art_label else ""
    art_class = " page-hero-art--staff" if art == "staff" else ""
    return f"""
        <section class="page-hero">
            <div class="hero-grid" aria-hidden="true"></div>
            <div class="section-shell page-hero-inner">
                <div class="page-hero-copy" data-reveal>
                    {crumb}
                    <p class="eyebrow"><span class="pulse-dot"></span> {eyebrow}</p>
                    <h1 class="page-title">{title}</h1>
                    <p class="page-lead">{lead}</p>
                    {actions}
                    {extra}
                </div>
                <div class="page-hero-art{art_class}" data-reveal data-delay="1" aria-hidden="true">
                    <img src="images/art/{art}.svg" width="900" height="900" alt="" loading="eager" />
                    {art_caption}
                </div>
            </div>
        </section>
"""


def contact_cta():
    return f"""
        <section class="page-contact page-contact--compact">
            <div class="section-shell">
                <div class="page-contact-inner" data-reveal>
                    <p class="eyebrow eyebrow--dark"><span class="pulse-dot pulse-dot--dark"></span> Il primo passo</p>
                    <h2 class="contact-title">Parliamone.</h2>
                    <p>Due referenti, un unico team. Raccontaci cosa cerchi: ti aiutiamo a scegliere corso, percorso o abbonamento.</p>
                    <div class="button-row">
                        <a class="button button-dark button-lg" href="{WA_LEO}" target="_blank" rel="noopener noreferrer">WhatsApp Leonardo <svg class="icon" aria-hidden="true"><use href="#i-whatsapp" /></svg></a>
                        <a class="button button-dark button-lg" href="{WA_JAC}" target="_blank" rel="noopener noreferrer">WhatsApp Jacopo <svg class="icon" aria-hidden="true"><use href="#i-whatsapp" /></svg></a>
                    </div>
                    <p class="page-contact-link"><a class="text-link" href="contatti.html">Tutti i contatti <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a></p>
                </div>
            </div>
        </section>
"""


def next_links(cards):
    links = ""
    for label, title, _text, href in cards:
        links += f'<a class="next-link" href="{href}"><span class="next-link-label">{label}</span><strong>{title}</strong><svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg></a>'
    return f"""
        <section class="next-section">
            <div class="section-shell">
                <div class="next-bar">
                    <p class="next-heading">Continua</p>
                    <nav class="next-links" aria-label="Pagine correlate">{links}</nav>
                </div>
            </div>
        </section>
"""


def shell(active, title, description, body_class, content, og_title=None):
    og_title = og_title or title
    return f"""<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="utf-8" />
    <script>document.documentElement.classList.add("js");</script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
    <link rel="icon" type="image/png" href="images/favicon.png" sizes="any" />
    <link rel="apple-touch-icon" href="images/apple-touch-icon.png" />
    <link rel="preload" href="fonts/chakra-petch-700.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="fonts/space-grotesk-400.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="site.css?v=35" />
    <meta name="description" content="{description}" />
    <meta name="theme-color" content="#070a08" />
    <link rel="canonical" href="{SITE_URL}/__PAGE__" />
    <meta property="og:url" content="{SITE_URL}/__PAGE__" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="it_IT" />
    <meta property="og:site_name" content="Sporting Village 2.0" />
    <meta property="og:title" content="{og_title}" />
    <meta property="og:description" content="{description}" />
    <meta property="og:image" content="{SITE_URL}/images/og-cover.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
</head>
<body class="{body_class}">
    <a class="skip-link" href="#contenuto">Vai al contenuto</a>
    <div class="scroll-progress" aria-hidden="true"><span id="scroll-progress-bar"></span></div>
    {header(active)}
    {mobile(active)}
    <main id="contenuto" tabindex="-1">{content}</main>
    {footer()}
    {SPRITE}
    <script src="js/site.js?v=32"></script>
</body>
</html>
"""


COURSES = [
    {
        "slug": "danza-aerea", "num": "01", "name": "Danza aerea", "tag": "Acrobatica",
        "category": "acrobatica",
        "short": "Tessuti e cerchio, forza e controllo. Ogni figura è una piccola conquista, sospesa a mezz'aria.",
        "tagline": "Sospesa tra forza e leggerezza.",
        "lead": "Danza e acrobatica con tessuto e cerchio aereo: forza, flessibilità, equilibrio e coordinazione.",
        "paragraphs": [
            "La Danza Aerea è una disciplina che combina danza e acrobatica attraverso l'utilizzo di attrezzi sospesi, come il tessuto e il cerchio aereo.",
            "L'allenamento permette di sviluppare forza, flessibilità, equilibrio e coordinazione, migliorando la consapevolezza del proprio corpo. Una disciplina coinvolgente e spettacolare, adatta a diversi livelli di preparazione, che unisce movimento, eleganza e libertà di espressione.",
        ],
        "benefits": ["Forza", "Flessibilità", "Equilibrio e coordinazione", "Consapevolezza del corpo"],
        "for_who": "A chi cerca una disciplina spettacolare e coinvolgente, adatta a diversi livelli di preparazione.",
        "level": "Bambine 6–10 · Base · Intermedio",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Martedì e giovedì · orari per livello (confermare in segreteria)",
        "instructors": [{"name": "Michela Dominici", "role": "Insegnante di Danza Aerea", "initials": "MD", "photo": None}],
        "source": "Descrizione fornita dalla società; insegnante e orari dai post del profilo Instagram.",
        "related": ["yoga", "pilates", "posturale"],
    },
    {
        "slug": "calisthenics", "num": "02", "name": "Calisthenics", "tag": "Corpo libero",
        "category": "forza",
        "short": "Il tuo corpo è l'attrezzo. Trazioni, parallele e progressioni per costruire forza vera, un passo alla volta.",
        "tagline": "Il tuo corpo è l'attrezzo.",
        "lead": "Il corpo come sovraccarico, dal movimento semplice alle abilità: un percorso per tutti, con un insegnante dell'accademia di Jury Chechi.",
        "paragraphs": [
            "<strong>Cos'è il Calisthenics.</strong> Il Calisthenics è una disciplina che nasce dalla ginnastica artistica e si basa sull'utilizzo del proprio corpo come sovraccarico, senza l'uso di pesi esterni, soprattutto nelle fasi iniziali. È un percorso adatto a tutti: si parte da movimenti semplici e fondamentali e si progredisce, nel tempo, verso abilità sempre più complesse, rispettando il livello di ogni persona.",
            "<strong>Perché iniziare.</strong> Il Calisthenics non è solo allenamento, ma un percorso che ti insegna a conoscere e utilizzare meglio il tuo corpo. Sviluppi coordinazione, propriocezione e consapevolezza. I movimenti che impari diventano tuoi e il modo in cui ti muovi cambia, dentro e fuori dall'allenamento.",
            "<strong>Perché questo corso.</strong> Questo corso ti dà la possibilità di essere seguito da un insegnante dell'accademia di Jury Chechi, punto di riferimento in Italia per la preparazione nel Calisthenics. Non esistono allenamenti standard: ogni lezione è pensata per farti imparare qualcosa di nuovo sul tuo corpo e sul movimento. Ci si allena tutti insieme, ognuno al proprio livello, in un ambiente sano in cui si cresce, si condividono momenti e ci si diverte davvero.",
        ],
        "benefits": ["Coordinazione", "Propriocezione", "Consapevolezza del corpo", "Progressioni per livello"],
        "for_who": "A tutti: si parte da movimenti semplici e si progredisce verso abilità complesse, ognuno al proprio livello.",
        "level": "Principianti · Intermedio · Avanzato",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Lunedì e giovedì · 20:45–21:45",
        "instructors": [{"name": "Giacomo Spaccini", "role": "Istruttore di Calisthenics", "initials": "GS", "photo": None}],
        "source": "Descrizione fornita dalla società; istruttore e orari dai post del profilo Instagram.",
        "related": ["funzionale", "boxe", "posturale"],
    },
    {
        "slug": "yoga", "num": "03", "name": "Yoga", "tag": "Alviano + Guardea",
        "category": "mobilita",
        "short": "Respiro, mobilità ed equilibrio. Due sedi per scegliere la più comoda: Alviano e Guardea.",
        "tagline": "Equilibrio tra sole e luna.",
        "lead": "Hatha Yoga: asana, pranayama e meditazione per equilibrio fisico e mentale.",
        "paragraphs": [
            "L'Hatha Yoga rappresenta una delle pratiche più antiche e diffuse all'interno della tradizione yogica. Il termine deriva dal sanscrito e unisce le parole “Ha” (sole) e “Tha” (luna), simboleggiando l'equilibrio tra le energie opposte presenti nel corpo. Questa disciplina si concentra sulla combinazione di posture (asana), tecniche di respirazione (pranayama) e meditazione per promuovere benessere fisico e mentale.",
            "La pratica regolare dell'Hatha Yoga offre numerosi benefici, tra cui il miglioramento della flessibilità, il rafforzamento muscolare e la riduzione dello stress. Gli asana allungano i muscoli, migliorano la postura e favoriscono la mobilità articolare. Il controllo del respiro aiuta a calmare la mente, ridurre l'ansia e aumentare la concentrazione. Inoltre, praticare Hatha Yoga regolarmente contribuisce a migliorare la qualità del sonno e a ridurre i livelli di cortisolo, l'ormone dello stress.",
            "L'Hatha Yoga è adatto a persone di tutte le età e livelli di esperienza. Grazie alla sua natura dolce e progressiva, può essere praticato da chiunque desideri migliorare la propria salute fisica e mentale. Che si tratti di principianti o di praticanti avanzati, l'importante è ascoltare il proprio corpo e procedere con gradualità.",
        ],
        "benefits": ["Flessibilità", "Forza muscolare", "Postura e mobilità", "Meno stress e sonno migliore"],
        "for_who": "A persone di tutte le età e livelli di esperienza, principianti compresi: la pratica è dolce e progressiva.",
        "level": "Tutti i livelli",
        "where": "Alviano Scalo e Guardea",
        "when": "Alviano: lunedì e mercoledì · Guardea: lunedì e giovedì (orari da confermare)",
        "instructors": [
            {"name": "Cristina Filacchione", "role": "Insegnante di Yoga · Alviano", "initials": "CF", "photo": None},
            {"name": "Paolo Pileri", "role": "Insegnante di Yoga · Guardea", "initials": "PP", "photo": None},
        ],
        "source": "Descrizione fornita dalla società; insegnanti e orari dai post del profilo Instagram.",
        "related": ["pilates", "posturale", "danza-aerea"],
    },
    {
        "slug": "posturale", "num": "04", "name": "Posturale", "tag": "Benessere",
        "category": "mobilita",
        "short": "Un lavoro mirato su schiena, spalle e anche per ritrovare allineamento e libertà di movimento.",
        "tagline": "Ritrova il tuo allineamento.",
        "lead": "Movimenti lenti e controllati per riequilibrare il sistema muscolo-scheletrico e alleviare tensioni.",
        "paragraphs": [
            "La ginnastica posturale è un insieme di movimenti lenti e controllati mirati a riequilibrare il sistema muscolo-scheletrico, migliorare la postura e alleviare tensioni o dolori. Gli esercizi agiscono sui muscoli antigravitari, stabilizzatori e respiratori.",
            "Può avere finalità preventive o di supporto per ridurre rigidità e dolori comuni come mal di schiena e cervicalgia, migliorare la mobilità articolare e muscolare e correggere cattive posture mantenute a lungo.",
            "La rieducazione posturale accompagna percorsi di alterazioni posturali come scoliosi, cifosi o lordosi, migliorando la condizione della persona.",
        ],
        "benefits": ["Riduce rigidità e dolori", "Migliora la mobilità", "Corregge posture mantenute", "Supporto a scoliosi, cifosi, lordosi"],
        "for_who": "A chi ha tensioni o dolori comuni, mantiene a lungo posture scorrette o segue un percorso per alterazioni posturali.",
        "level": "Tutti i livelli",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Mattina e sera · più gruppi (calendario in segreteria)",
        "instructors": [{"name": "Jacopo Schiaroli", "role": "Chinesiologo e istruttore posturale", "initials": "JS", "photo": "images/staff/jacopo-schiaroli.jpg"}],
        "source": "Descrizione fornita dalla società; istruttore e orari dai post del profilo Instagram.",
        "related": ["yoga", "pilates", "funzionale"],
    },
    {
        "slug": "funzionale", "num": "05", "name": "Funzionale", "tag": "Total body",
        "category": "forza",
        "short": "Circuiti e movimenti globali per allenare tutto il corpo, migliorare il fiato e la coordinazione.",
        "tagline": "Tutto il corpo, in movimento.",
        "lead": "Esercizi multi-articolari, circuiti a tempo e piccoli attrezzi per forza, equilibrio e controllo.",
        "paragraphs": [
            "L'allenamento funzionale (functional training) rinforza i muscoli migliorando equilibrio, agilità e controllo del corpo. Utilizza esercizi multi-articolari che coinvolgono più catene muscolari contemporaneamente.",
            "L'allenamento si svolge spesso a corpo libero o con piccoli attrezzi come kettlebell, elastici, manubri e cinghie in sospensione (TRX) sotto forma di circuiti a tempo, alternando fasi di forza e fasi più dinamiche.",
        ],
        "benefits": ["Forza e coordinazione", "Stabilità del core", "Prevenzione infortuni", "Resistenza cardiovascolare", "Composizione corporea"],
        "for_who": "A chi vuole un lavoro completo con esercizi multi-articolari e circuiti, alternando forza e dinamica.",
        "level": "Tutti i livelli",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Lunedì e giovedì · 20:00–21:00 (da confermare)",
        "instructors": [{"name": "Jacopo Schiaroli", "role": "Chinesiologo e istruttore funzionale", "initials": "JS", "photo": "images/staff/jacopo-schiaroli.jpg"}],
        "source": "Descrizione fornita dalla società; istruttore e orari dai post del profilo Instagram.",
        "related": ["calisthenics", "boxe", "posturale"],
    },
    {
        "slug": "pilates", "num": "06", "name": "Pilates", "tag": "Controllo",
        "category": "mobilita",
        "short": "Core, precisione e respiro. Un metodo profondo e preciso per stare meglio ogni giorno.",
        "tagline": "Precisione, core, respiro.",
        "lead": "Un lavoro preciso sul centro del corpo: controllo, postura e respiro, senza fretta.",
        "paragraphs": [
            "Il Pilates lavora sul core, sulla postura e sul controllo del movimento. Le sequenze sono precise e progressive, con attenzione al respiro e alla qualità di ogni gesto.",
            "È un corso adatto a chi vuole rinforzare il centro del corpo, migliorare la postura e ritrovare una sensazione di allungamento e controllo. Il nuovo corso è partito nella stagione 2025/26.",
        ],
        "benefits": ["Core e stabilità", "Postura", "Controllo e respiro", "Forza profonda"],
        "for_who": "A chi cerca un lavoro preciso e controllato, anche lontano dai pesi e dai circuiti.",
        "level": "Tutti i livelli",
        "where": "Via degli Artigiani 7 · Alviano Scalo",
        "when": "Mercoledì e venerdì · 18:30–19:30",
        "instructors": [{"name": "Giulia Sirocchi", "role": "Insegnante di Pilates", "initials": "GS", "photo": None}],
        "source": "Insegnante e orari dal carosello Instagram 2025/26.",
        "related": ["yoga", "posturale", "funzionale"],
    },
    {
        "slug": "boxe", "num": "07", "name": "Boxe", "tag": "Potenza",
        "category": "forza",
        "short": "Tecnica, ritmo e potenza. Un allenamento completo che allena il fiato e la determinazione.",
        "tagline": "Tecnica, ritmo, potenza.",
        "lead": "Tecnica e condizionamento, per bambini e adulti. Il ring non serve per iniziare.",
        "paragraphs": [
            "La boxe è un allenamento completo: tecnica, movimento, fiato e forza. Si lavora su postura, guardia, spostamenti e combinazioni, con un condizionamento che cresce insieme alla tecnica.",
            "I corsi sono divisi per bambini e adulti, con gruppi dedicati. Non serve esperienza: si parte dalle basi e si costruisce sicurezza, ritmo e determinazione.",
        ],
        "benefits": ["Tecnica di base", "Fiato e resistenza", "Coordinazione", "Sicurezza e determinazione"],
        "for_who": "A chi vuole un allenamento intenso e tecnico, bambini compresi, in un ambiente guidato.",
        "level": "Bambini/e 6–12 · Adulti",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Lun/mer · 17:30–18:30 bambini · 18:30–20:30 adulti",
        "instructors": [{"name": "Andrea Fioretti", "role": "Istruttore di Boxe", "initials": "AF", "photo": None}],
        "source": "Insegnante e orari dal carosello Instagram 2025/26; confermare la stagione in corso.",
        "related": ["funzionale", "calisthenics", "zumba"],
    },
    {
        "slug": "zumba", "num": "08", "name": "Zumba", "tag": "Latino",
        "category": "ritmo",
        "short": "Musica latina, coreografie semplici e tanta energia. Con Maria Cleri, lunedì e giovedì.",
        "tagline": "Musica latina, energia condivisa.",
        "lead": "Coreografie semplici e ritmo: un'ora che passa senza accorgersene.",
        "paragraphs": [
            "La Zumba unisce musica latina e coreografie semplici per un allenamento cardio che diverte. Non serve saper ballare: si impara seguendo il gruppo e l'insegnante.",
            "Lunedì e giovedì, con Maria Cleri. Un corso aperto a tutti i livelli, pensato per scaricare lo stress e allenarsi con il sorriso.",
        ],
        "benefits": ["Cardio e fiato", "Coordinazione", "Energia e umore", "Allenamento di gruppo"],
        "for_who": "A chi vuole allenarsi divertendosi, senza pensare alla tecnica e con tanta musica.",
        "level": "Tutti i livelli",
        "where": "Sporting Village 2.0 · Alviano",
        "when": "Lunedì e giovedì · orario in segreteria",
        "instructors": [{"name": "Maria Cleri", "role": "Insegnante di Zumba", "initials": "MC", "photo": None}],
        "source": "Insegnante e giorni dal post Instagram di settembre 2026.",
        "related": ["danza-aerea", "funzionale", "boxe"],
    },
]

COURSE_BY_SLUG = {c["slug"]: c for c in COURSES}
COURSE_BY_NAME = {c["name"]: c for c in COURSES}


def course_card(c, filterable=False):
    cat = f' data-category="{c["category"]}"' if filterable else ""
    return f"""
            <a class="course-card" href="corso-{c["slug"]}.html"{cat} data-reveal>
                <div class="course-top">
                    <span class="course-num">{c["num"]}</span>
                    <span class="course-tag">{c["tag"]}</span>
                </div>
                <h3>{c["name"]}</h3>
                <p>{c["short"]}</p>
                <div class="course-foot"><span>{c["benefits"][0]} · {c["benefits"][1]}</span><svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg></div>
            </a>"""


def instructor_card(inst):
    if inst.get("photo"):
        avatar = f'<img src="{inst["photo"]}" width="120" height="120" alt="{inst["name"]}" loading="lazy" />'
    else:
        avatar = f'<span>{inst["initials"]}</span>'
    return f"""
                <article class="instructor-card">
                    <div class="instructor-avatar" aria-hidden="true">{avatar}</div>
                    <div>
                        <span class="instructor-label">Insegnante</span>
                        <h3>{inst["name"]}</h3>
                        <p>{inst["role"]}</p>
                    </div>
                </article>"""


def course_page(c):
    instructors = " · ".join(i["name"] for i in c["instructors"])
    inst_cards = "".join(instructor_card(i) for i in c["instructors"])
    benefits = "".join(f"<li>{b}</li>" for b in c["benefits"])
    paras = "".join(f"<p>{p}</p>" for p in c["paragraphs"])
    related = "".join(course_card(COURSE_BY_SLUG[s]) for s in c["related"])
    meta = f"""
                    <div class="course-meta">
                        <div class="course-meta-item"><span>Insegnante</span><strong>{instructors}</strong></div>
                        <div class="course-meta-item"><span>Livello</span><strong>{c["level"]}</strong></div>
                        <div class="course-meta-item"><span>Dove</span><strong>{c["where"]}</strong></div>
                        <div class="course-meta-item"><span>Orari</span><strong>{c["when"]}</strong></div>
                    </div>"""
    actions = f"""
                    <div class="button-row">
                        <a class="button button-primary button-lg" href="contatti.html">Parla con noi <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a>
                        <a class="button button-outline button-lg" href="corsi.html">Tutti i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                    </div>"""
    content = page_hero(
        f'{c["name"]}<span>.</span>', c["lead"],
        f'Corso {c["num"]} · {c["tag"]}', c["slug"], actions,
        breadcrumb([("Home", "index.html"), ("Corsi", "corsi.html"), (c["name"], None)]),
        art_label=c["tag"]
    ) + f"""
        <section class="section section-dark">
            <div class="section-shell">
                {meta}
                <div class="course-layout">
                    <div class="course-main" data-reveal>
                        <p class="eyebrow">Il corso</p>
                        <h2 class="section-title">{c["tagline"]}</h2>
                        {paras}
                        <ul class="feature-list">{benefits}</ul>
                        <div class="course-for">
                            <span class="plan-kicker">Per chi è</span>
                            <p>{c["for_who"]}</p>
                        </div>
                    </div>
                    <aside class="course-aside" data-reveal data-delay="1">
                        {inst_cards}
                        <div class="course-aside-cta">
                            <p>Vuoi provare o chiedere il calendario aggiornato?</p>
                            <a class="button button-primary" href="contatti.html">Contatta il team <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                        </div>
                        <p class="course-source">{c["source"]}</p>
                    </aside>
                </div>
            </div>
        </section>
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head section-head--tight">
                    <div data-reveal><p class="eyebrow">Continua</p><h2 class="section-title">Altri corsi.</h2></div>
                    <a class="text-link" href="corsi.html">Tutti i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                </div>
                <div class="related-grid">{related}</div>
            </div>
        </section>
    """ + contact_cta()
    return shell("corsi", f'{c["name"]} · Sporting Village 2.0', c["lead"], "page-inner page-corso", content)


def corsi_page():
    cards = "".join(course_card(c, True) for c in COURSES)
    filters = [("tutti", "Tutti"), ("forza", "Forza"), ("mobilita", "Mobilità"), ("ritmo", "Ritmo"), ("acrobatica", "Acrobatica")]
    chips = "".join(f'<button class="filter-chip{" is-active" if k == "tutti" else ""}" type="button" data-filter="{k}">{v}</button>' for k, v in filters)
    content = page_hero(
        'Tutti i corsi<span>.</span>',
        "Otto discipline, un solo posto. Scegli quella che ti somiglia — o cambia quando vuoi: qui non c'è un solo modo di allenarsi.",
        "Corsi · Stagione 2026/2027", "corsi",
        f'<div class="button-row"><a class="button button-primary button-lg" href="#catalogo">Esplora i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-down" /></svg></a><a class="button button-outline button-lg" href="contatti.html">Chiedi un consiglio <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("Corsi", None)]),
        art_label="Forza · Mobilità · Ritmo"
    ) + f"""
        <section class="section section-dark" id="catalogo">
            <div class="section-shell">
                <div class="section-head section-head--tight">
                    <div data-reveal><p class="eyebrow">Catalogo</p><h2 class="section-title">Trova il tuo<br />spazio.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Filtra per tipo di lavoro. Ogni scheda porta al corso completo, con insegnante, orari e dettagli.</p>
                </div>
                <div class="filter-bar" data-course-filter role="group" aria-label="Filtra i corsi">{chips}</div>
                <p class="filter-status" data-filter-status aria-live="polite"><span>08</span> corsi</p>
                <div class="course-grid course-grid--filter">{cards}</div>
                <div class="course-note" data-reveal>
                    <p><strong>Non sai quale scegliere?</strong> Raccontaci il tuo obiettivo: ti aiutiamo a capire da dove partire.</p>
                    <a class="text-link" href="contatti.html">Parla con il team <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                </div>
            </div>
        </section>
    """ + next_links([
        ("Sala pesi", "Tre percorsi", "Base, programmazione lunga o personal.", "palestra.html#sala-pesi"),
        ("Servizi", "Abbonamenti", "Mensile, annuale e percorsi su misura.", "servizi.html"),
        ("Staff", "Le persone", "Chinesiologi e PT che ti seguono.", "staff.html"),
    ]) + contact_cta()
    return shell("corsi", "Corsi · Sporting Village 2.0", "Otto discipline allo Sporting Village 2.0 di Alviano: danza aerea, calisthenics, yoga, posturale, funzionale, pilates, boxe e Zumba.", "page-inner page-corsi", content)


def palestra_page():
    paths = [
        ("01", "Pacchetto base", "La scheda personalizzata è inclusa nell'abbonamento: parti con un programma costruito su di te e allenati in autonomia.", "Base"),
        ("02", "Programmazione a lungo termine", "Per chi vuole allenarsi in maniera più specifica, con un piano che dura nel tempo e verifiche periodiche.", "Percorso"),
        ("03", "Personal", "Un personal trainer al tuo fianco per tutto l'allenamento: tecnica, carichi e ritmo seguiti da vicino.", "Personal"),
    ]
    path_cards = "".join(f"""
                <article class="path-option" data-reveal{f' data-delay="{i}"' if i else ''}>
                    <span class="path-option-num">{n}</span>
                    <span class="path-option-label">{lab}</span>
                    <h3>{t}</h3>
                    <p>{d}</p>
                </article>""" for i, (n, t, d, lab) in enumerate(paths))
    content = page_hero(
        'La palestra<span>.</span>',
        "900 mq ad Alviano: sala pesi, spazio per i corsi e un Centro Salute con professionisti che lavorano insieme.",
        "La palestra · Alviano (TR)", "palestra",
        f'<div class="button-row"><a class="button button-primary button-lg" href="#sala-pesi">Sala pesi <svg class="icon" aria-hidden="true"><use href="#i-arrow-down" /></svg></a><a class="button button-outline button-lg" href="corsi.html">I corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("La palestra", None)]),
        art_label="900 mq · Alviano"
    ) + f"""
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">01</span> Gli spazi</p><h2 class="section-title">Tutto sotto<br />lo stesso tetto.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Una struttura di 900 mq pensata per allenarsi, cambiarsi e prendersi cura di sé. Sala pesi, spazio corsi e Centro Salute.</p>
                </div>
                <div class="palestra-facts">
                    <div class="fact"><span class="fact-value">700</span><h3>mq di sala</h3><p>Sala pesi e spazio libero per attività e corsi.</p></div>
                    <div class="fact"><span class="fact-value">200</span><h3>mq di servizi</h3><p>Spogliatoi e Centro Salute, dentro la struttura.</p></div>
                    <div class="fact"><span class="fact-value">01</span><h3>Community</h3><p>Persone, non numeri: qui ci si conosce e si cresce insieme.</p></div>
                </div>
            </div>
        </section>

        <section class="section section-dark" id="sala-pesi">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">02</span> Sala pesi</p><h2 class="section-title">Tre modi<br />per allenarti.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Non un solo modo di intendere la sala pesi. Scegli il livello di supporto che vuoi: dalla scheda inclusa al personal che ti segue per tutta la sessione.</p>
                </div>
                <div class="paths-grid">{path_cards}</div>
                <div class="paths-note" data-reveal>
                    <p><strong>Quale scegliere?</strong> Parti dal base se vuoi autonomia, passa alla programmazione lunga se cerchi continuità, scegli il personal se vuoi essere seguito in ogni allenamento.</p>
                    <a class="button button-primary" href="contatti.html">Parla con il team <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                </div>
            </div>
        </section>

        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">03</span> Centro Salute</p><h2 class="section-title">Non solo<br />allenamento.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Un circuito di professionisti che affianca i personal trainer: osteopatia, posturologia, nutrizione ed estetica, con percorsi definiti insieme.</p>
                </div>
                <div class="service-grid">
                    <article class="service-card" data-reveal><span class="service-num">01</span><h3>Osteopatia</h3><p>Trattamenti manuali e valutazione per ritrovare mobilità e equilibrio.</p><span class="service-tag">Su richiesta</span></article>
                    <article class="service-card" data-reveal data-delay="1"><span class="service-num">02</span><h3>Posturologia</h3><p>Analisi e percorsi per migliorare postura e movimento.</p><span class="service-tag">Su richiesta</span></article>
                    <article class="service-card" data-reveal data-delay="2"><span class="service-num">03</span><h3>Nutrizione</h3><p>Educazione alimentare e percorsi dedicati, anche sportivi.</p><span class="service-tag">Su richiesta</span></article>
                    <article class="service-card" data-reveal><span class="service-num">04</span><h3>Estetica</h3><p>Trattamenti viso e corpo con tecnologie sicure.</p><span class="service-tag">Su richiesta</span></article>
                </div>
                <p class="plan-note" data-reveal><strong>Il team al completo.</strong> Conosci le persone che seguono i percorsi e gli allenamenti nella pagina Staff.</p>
            </div>
        </section>
    """ + next_links([
        ("Corsi", "Le discipline", "Otto corsi, tutti i livelli.", "corsi.html"),
        ("Servizi", "Abbonamenti", "Formule e percorsi su misura.", "servizi.html"),
        ("Staff", "Le persone", "Chinesiologi e PT.", "staff.html"),
    ]) + contact_cta()
    return shell("palestra", "La palestra · Sporting Village 2.0", "900 mq ad Alviano: sala pesi, spazio corsi e Centro Salute. Tre percorsi per la sala pesi: base, programmazione a lungo termine e personal.", "page-inner page-palestra", content)


def orari_page():
    rows = ""
    for c in COURSES:
        inst = " · ".join(i["name"] for i in c["instructors"])
        rows += f"""
                <a class="schedule-item" href="corso-{c["slug"]}.html">
                    <span class="schedule-course"><small>{c["num"]}</small>{c["name"]}</span>
                    <span class="schedule-when">{c["when"]}</span>
                    <span class="schedule-where">{c["where"]}</span>
                    <span class="schedule-instructor">{inst}</span>
                </a>"""
    content = page_hero(
        'Orari<span>.</span>',
        "Giorni, orari e sedi dei corsi. Il calendario viene aggiornato con gli insegnanti: qui trovi l'ultima versione pubblicata, in segreteria quella definitiva.",
        "Stagione 2026/2027", "orari",
        f'<div class="button-row"><a class="button button-primary button-lg" href="contatti.html">Chiedi il calendario <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a><a class="button button-outline button-lg" href="corsi.html">Vedi i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("Orari", None)]),
        art_label="Stagione 2026/2027"
    ) + f"""
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head section-head--tight">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">01</span> Calendario</p><h2 class="section-title">La settimana<br />del Village.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Orari indicativi raccolti dagli ultimi post del profilo. La stagione in corso può variare: chiedi conferma a Leonardo o Jacopo.</p>
                </div>
                <div class="schedule-list">{rows}</div>
                <p class="schedule-note" data-reveal><strong>Nota:</strong> gli orari della sala pesi e dei corsi possono cambiare durante la stagione. Il calendario ufficiale è in segreteria; qui trovi la fotografia più recente.</p>
            </div>
        </section>

        <section class="section section-dark">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">02</span> Sala pesi</p><h2 class="section-title">Quando<br />vuoi tu.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">La sala pesi ha orari dedicati e tre percorsi: base, programmazione a lungo termine e personal. Chiedi gli orari di apertura aggiornati.</p>
                </div>
                <div class="button-row" data-reveal>
                    <a class="button button-primary" href="palestra.html#sala-pesi">Scopri i tre percorsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                    <a class="button button-outline" href="contatti.html">Chiedi gli orari <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a>
                </div>
            </div>
        </section>
    """ + next_links([
        ("Corsi", "Le discipline", "Danza, forza, mobilità e ritmo.", "corsi.html"),
        ("Staff", "Le persone", "Chi insegna e chi ti segue.", "staff.html"),
        ("Contatti", "Parla con noi", "Due referenti, un unico team.", "contatti.html"),
    ]) + contact_cta()
    return shell("orari", "Orari · Sporting Village 2.0", "Orari indicativi dei corsi dello Sporting Village 2.0 ad Alviano: calisthenics, boxe, danza aerea, yoga, posturale, pilates, funzionale e Zumba.", "page-inner page-orari", content)


STAFF = [
    ("Leonardo Bonaccorsi", "Chinesiologo · PT", "Allenamenti personalizzati e functional recovery. Studente magistrale in attività motorie preventive.", "leonardo-bonaccorsi"),
    ("Jacopo Schiaroli", "Chinesiologo · PT", "Istruttore posturale e funzionale, allenatore portieri e istruttore Padel.", "jacopo-schiaroli"),
    ("Matteo Carboni", "Chinesiologo", "Specializzato in problematiche muscolo-scheletriche e alterazioni posturali. Studente in Osteopatia.", "matteo-carboni"),
    ("Rocco Guazzaroni", "Chinesiologo", "Laurea magistrale in Management dello Sport e delle Attività Motorie.", "rocco-guazzaroni"),
]


def staff_page():
    cards = ""
    for i, (name, role, bio, slug) in enumerate(STAFF):
        delay = f' data-delay="{i % 4}"' if i % 4 else ""
        cards += f"""
                <article class="staff-card" data-reveal{delay}>
                    <div class="staff-photo"><img src="images/staff/{slug}.jpg" width="420" height="420" alt="{name}" loading="lazy" /></div>
                    <span class="staff-role">{role}</span>
                    <h3>{name}</h3>
                    <p>{bio}</p>
                </article>"""
    instructors = ""
    for c in COURSES:
        names = " · ".join(i["name"] for i in c["instructors"])
        instructors += f'<a class="instructor-link" href="corso-{c["slug"]}.html"><span>{c["name"]}</span><strong>{names}</strong><svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg></a>'
    content = page_hero(
        'Lo staff<span>.</span>',
        "Chinesiologi e personal trainer: professionisti diversi, un unico modo di prendersi cura di te. Insieme ai tecnici dei corsi e ai professionisti del Centro Salute.",
        "Le persone · Village Team", "staff",
        f'<div class="button-row"><a class="button button-primary button-lg" href="contatti.html">Parla con il team <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a><a class="button button-outline button-lg" href="palestra.html#sala-pesi">I percorsi sala pesi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("Staff", None)]),
        art_label="Village Team"
    ) + f"""
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">01</span> Il team</p><h2 class="section-title">Le persone<br />in sala.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Non solo chi ti allena, ma chi ti ascolta prima di scrivere una scheda. Qui trovi il team fisso del Village.</p>
                </div>
                <div class="staff-grid staff-grid--page">{cards}</div>
                <p class="staff-credit" data-reveal>Foto e profili dal profilo Instagram <a href="https://www.instagram.com/sportingvillage2.0/" target="_blank" rel="noopener noreferrer">@sportingvillage2.0</a>. Verifica con la società l'organico aggiornato.</p>
            </div>
        </section>

        <section class="section section-dark">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">02</span> Insegnanti dei corsi</p><h2 class="section-title">Chi tiene<br />le lezioni.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Ogni corso ha il suo insegnante. Clicca per vedere il profilo del corso, gli orari e i dettagli.</p>
                </div>
                <div class="instructor-links">{instructors}</div>
            </div>
        </section>
    """ + next_links([
        ("Corsi", "Tutte le discipline", "Otto corsi, una pagina per ognuno.", "corsi.html"),
        ("Orari", "Il calendario", "Giorni, orari e sedi.", "orari.html"),
        ("Contatti", "Parla con noi", "Leonardo e Jacopo.", "contatti.html"),
    ]) + contact_cta()
    return shell("staff", "Staff · Sporting Village 2.0", "Lo staff dello Sporting Village 2.0: Leonardo Bonaccorsi, Jacopo Schiaroli, Matteo Carboni e Rocco Guazzaroni, più gli insegnanti dei corsi.", "page-inner page-staff", content)


def contatti_page():
    content = page_hero(
        'Contatti<span>.</span>',
        "Due referenti, un unico team. Scrivici o chiamaci: ti rispondiamo noi, senza moduli e senza passaggi inutili.",
        "Alviano (TR) · Stagione 2026/2027", "contatti",
        f'<div class="button-row"><a class="button button-primary button-lg" href="{WA_LEO}" target="_blank" rel="noopener noreferrer">WhatsApp Leonardo <svg class="icon" aria-hidden="true"><use href="#i-whatsapp" /></svg></a><a class="button button-outline button-lg" href="{WA_JAC}" target="_blank" rel="noopener noreferrer">WhatsApp Jacopo <svg class="icon" aria-hidden="true"><use href="#i-whatsapp" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("Contatti", None)]),
        art_label="Alviano (TR)"
    ) + f"""
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">01</span> Referenti</p><h2 class="section-title">Scegli chi<br />contattare.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Leonardo e Jacopo hanno gli stessi canali: telefono e WhatsApp. Nessuna preferenza, nessun modulo.</p>
                </div>
                <div class="contact-grid">
                    <div class="contact-block" data-reveal>
                        <span class="contact-label">Referente</span>
                        <h3>Leonardo</h3>
                        <ul class="contact-list">
                            <li><a href="tel:+393338966872">333 896 6872 <span>Chiama</span></a></li>
                            <li><a href="{WA_LEO}" target="_blank" rel="noopener noreferrer">WhatsApp <span>Scrivi</span></a></li>
                        </ul>
                    </div>
                    <div class="contact-block" data-reveal data-delay="1">
                        <span class="contact-label">Referente</span>
                        <h3>Jacopo</h3>
                        <ul class="contact-list">
                            <li><a href="tel:+393473542153">347 354 2153 <span>Chiama</span></a></li>
                            <li><a href="{WA_JAC}" target="_blank" rel="noopener noreferrer">WhatsApp <span>Scrivi</span></a></li>
                        </ul>
                    </div>
                    <div class="contact-block" data-reveal data-delay="2">
                        <span class="contact-label">Dove siamo</span>
                        <h3>Vocabolo Giardino, snc<br />05020 Alviano (TR)</h3>
                        <a class="text-link text-link--dark" href="https://maps.google.com/?q=Sporting+Village+2.0+Alviano" target="_blank" rel="noopener noreferrer">Apri in Google Maps <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg></a>
                    </div>
                    <div class="contact-block" data-reveal data-delay="3">
                        <span class="contact-label">Social</span>
                        <h3>@sportingvillage2.0</h3>
                        <a class="text-link text-link--dark" href="https://www.instagram.com/sportingvillage2.0/" target="_blank" rel="noopener noreferrer">Apri Instagram <svg class="icon" aria-hidden="true"><use href="#i-instagram" /></svg></a>
                    </div>
                </div>
                <div class="contact-note" data-reveal>
                    <p><strong>Come iniziare.</strong> Scrivici cosa ti interessa: un corso, la sala pesi o un percorso personalizzato. Ti diciamo orari, formule e disponibilità, e fissiamo il primo passo.</p>
                </div>
            </div>
        </section>
    """ + next_links([
        ("Corsi", "Le discipline", "Otto corsi, tutti i livelli.", "corsi.html"),
        ("Servizi", "Abbonamenti", "Formule e percorsi.", "servizi.html"),
        ("Staff", "Le persone", "Il team del Village.", "staff.html"),
    ])
    return shell("contatti", "Contatti · Sporting Village 2.0", "Contatta lo Sporting Village 2.0 di Alviano: Leonardo 333 896 6872 e Jacopo 347 354 2153, telefono e WhatsApp.", "page-inner page-contatti", content)


def write(name, html):
    html = html.replace("__PAGE__", name)
    (ROOT / name).write_text(html, encoding="utf-8")
    print("wrote", name)


def main():
    write("corsi.html", corsi_page())
    for c in COURSES:
        write(f"corso-{c['slug']}.html", course_page(c))
    write("palestra.html", palestra_page())
    write("orari.html", orari_page())
    write("staff.html", staff_page())
    write("contatti.html", contatti_page())


if __name__ == "__main__":
    main()
