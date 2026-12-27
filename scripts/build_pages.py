#!/usr/bin/env python3
"""Generate the inner pages and course pages of the Sporting Village 2.0 site.

The site itself stays static: run this script after editing data/content, then
serve the `static/` folder. Home and servizi.html are maintained by hand.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "static"
SITE_URL = "https://andreasaccomanni.github.io/sporting-village-2-0"
CSS_VERSION = "56"
SITE_JS_VERSION = "38"
CONSENT_JS_VERSION = "1"
PIVA = "----------------"

NAV = [
    ("corsi", "corsi.html", "Corsi"),
    ("servizi", "servizi.html", "Servizi"),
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


COOKIE_BANNER = """
<div id="cookieBanner" class="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookieTitle" aria-describedby="cookieDescription" hidden>
    <div class="cookie-banner__content">
        <h2 class="cookie-banner__title" id="cookieTitle">Cookie e contenuti esterni</h2>
        <p id="cookieDescription">Questo sito usa solo cookie tecnici e memoria di sessione. Non carica font, mappe, video, analytics o pixel da domini esterni. Puoi accettare tutti o restare sui soli necessari: la scelta vale per questa scheda. <a href="privacy.html">Informativa privacy e cookie</a>.</p>
        <p class="cookie-banner__status" data-cookie-status hidden></p>
    </div>
    <div class="cookie-banner__actions">
        <button type="button" class="cookie-banner__close" data-cookie-action="necessary" aria-label="Chiudi senza accettare: solo cookie necessari">×</button>
        <button type="button" class="cookie-banner__secondary" data-cookie-action="necessary">Solo necessari</button>
        <button type="button" class="cookie-banner__primary" data-cookie-action="all">Accetta tutti</button>
    </div>
</div>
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
        <div class="footer-bottom">
            <div class="footer-bottom-inner">
                <span>P.IVA {PIVA}</span>
                <div class="footer-legal">
                    <a href="privacy.html">Privacy e cookie</a>
                    <button type="button" class="footer-link-button" data-cookie-open>Preferenze cookie</button>
                </div>
            </div>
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


def page_hero(title, lead, eyebrow, art=None, actions="", crumb="", extra="", art_label=""):
    art_caption = f'<span class="page-hero-art-label">{art_label}</span>' if art and art_label else ""
    art_class = " page-hero-art--staff" if art == "staff" else ""
    art_html = f"""
                <div class="page-hero-art{art_class}" data-reveal data-delay="1" aria-hidden="true">
                    <img src="images/art/{art}.svg" width="900" height="900" alt="" loading="eager" />
                    {art_caption}
                </div>""" if art else ""
    inner_class = "section-shell page-hero-inner" + ("" if art else " page-hero-inner--text")
    return f"""
        <section class="page-hero">
            <div class="hero-grid" aria-hidden="true"></div>
            <div class="{inner_class}">
                <div class="page-hero-copy" data-reveal>
                    {crumb}
                    <p class="eyebrow"><span class="pulse-dot"></span> {eyebrow}</p>
                    <h1 class="page-title">{title}</h1>
                    <p class="page-lead">{lead}</p>
                    {actions}
                    {extra}
                </div>{art_html}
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
    <link rel="stylesheet" href="site.css?v={CSS_VERSION}" />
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
    {footer().strip()}
    {COOKIE_BANNER.strip()}
    {SPRITE.strip()}
    <script src="js/consent.js?v={CONSENT_JS_VERSION}"></script>
    <script src="js/site.js?v={SITE_JS_VERSION}"></script>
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
        "level": "Bambini e bambine 6–10 · Base · Intermedio",
        "where": "Sporting Village 2.0 · Alviano",
        "days": "Martedì e sabato",
        "instructors": [{"name": "Michela Dominici", "role": "Insegnante di Danza Aerea", "initials": "MD", "photo": None}],
        "source": "Descrizione fornita dalla società; insegnante e giorni dai post del profilo Instagram.",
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
        "days": "Lunedì e giovedì",
        "instructors": [{"name": "Giacomo Spaccini", "role": "Istruttore di Calisthenics", "initials": "GS", "photo": None}],
        "source": "Descrizione fornita dalla società; istruttore e giorni dai post del profilo Instagram.",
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
        "days": "Alviano: lunedì e mercoledì · Guardea: lunedì e giovedì",
        "instructors": [
            {"name": "Cristina Filacchione", "role": "Insegnante di Yoga · Alviano", "initials": "CF", "photo": None},
            {"name": "Paolo Pileri", "role": "Insegnante di Yoga · Guardea", "initials": "PP", "photo": None},
        ],
        "source": "Descrizione fornita dalla società; insegnanti e giorni dai post del profilo Instagram.",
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
        "days": "Più gruppi · giorni da confermare in segreteria",
        "instructors": [
            {"name": "Jacopo Schiaroli", "role": "Chinesiologo e istruttore posturale", "initials": "JS", "photo": "images/staff/jacopo-schiaroli.jpg"},
            {"name": "Matteo Luzi", "role": "Istruttore posturale", "initials": "ML", "photo": None},
        ],
        "source": "Descrizione fornita dalla società; istruttori e giorni dai post del profilo Instagram.",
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
        "days": "Lunedì e giovedì",
        "instructors": [{"name": "Jacopo Schiaroli", "role": "Chinesiologo e istruttore funzionale", "initials": "JS", "photo": "images/staff/jacopo-schiaroli.jpg"}],
        "source": "Descrizione fornita dalla società; istruttore e giorni dai post del profilo Instagram.",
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
        "days": "Martedì e venerdì",
        "instructors": [{"name": "Giulia Sirocchi", "role": "Insegnante di Pilates", "initials": "GS", "photo": None}],
        "source": "Insegnante dal carosello Instagram 2025/26; giorni aggiornati dalla società.",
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
        "level": "Bambini e bambine 6–12 · Adulti",
        "where": "Sporting Village 2.0 · Alviano",
        "days": "Lunedì, mercoledì e giovedì",
        "instructors": [{"name": "Andrea Fioretti", "role": "Istruttore di Boxe", "initials": "AF", "photo": None}],
        "source": "Insegnante dal carosello Instagram 2025/26; giorni aggiornati dalla società.",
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
        "days": "Lunedì e giovedì",
        "instructors": [{"name": "Maria Cleri", "role": "Insegnante di Zumba", "initials": "MC", "photo": None}],
        "source": "Insegnante e giorni dal post Instagram di settembre 2026.",
    },
]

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
                <div class="course-foot">
                    <span class="course-days"><small>Giorni</small>{c["days"]}</span>
                    <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg>
                </div>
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
    meta = f"""
                    <div class="course-meta">
                        <div class="course-meta-item"><span>Insegnante</span><strong>{instructors}</strong></div>
                        <div class="course-meta-item"><span>Livello</span><strong>{c["level"]}</strong></div>
                        <div class="course-meta-item"><span>Dove</span><strong>{c["where"]}</strong></div>
                        <div class="course-meta-item"><span>Giorni</span><strong>{c["days"]}</strong></div>
                    </div>"""
    actions = f"""
                    <div class="button-row">
                        <a class="button button-primary button-lg" href="contatti.html">Parla con noi <svg class="icon" aria-hidden="true"><use href="#i-chat" /></svg></a>
                        <a class="button button-outline button-lg" href="corsi.html">Tutti i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                    </div>"""
    content = page_hero(
        f'{c["name"]}<span>.</span>', c["lead"],
        f'Corso {c["num"]} · {c["tag"]}', None, actions,
        breadcrumb([("Home", "index.html"), ("Corsi", "corsi.html"), (c["name"], None)])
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
                            <p>{c["for_who"]} Il corso è aperto a uomini e donne.</p>
                        </div>
                    </div>
                    <aside class="course-aside" data-reveal data-delay="1">
                        {inst_cards}
                        <div class="course-aside-cta">
                            <p>Vuoi provare o chiedere conferma dei giorni?</p>
                            <a class="button button-primary" href="contatti.html">Contatta il team <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
                        </div>
                        <p class="course-source">{c["source"]}</p>
                    </aside>
                </div>
            </div>
        </section>
    """
    return shell("corsi", f'{c["name"]} · Sporting Village 2.0', c["lead"], "page-inner page-corso", content)


def corsi_page():
    cards = "".join(course_card(c, True) for c in COURSES)
    filters = [("tutti", "Tutti"), ("forza", "Forza"), ("mobilita", "Mobilità"), ("ritmo", "Ritmo"), ("acrobatica", "Acrobatica")]
    chips = "".join(f'<button class="filter-chip{" is-active" if k == "tutti" else ""}" type="button" data-filter="{k}">{v}</button>' for k, v in filters)
    content = page_hero(
        'Tutti i corsi<span>.</span>',
        "Otto discipline, un solo posto. Giorni e dettagli in un'unica vista: scegli il corso che ti somiglia e trova subito quando si allena.",
        "Corsi · Stagione 2026/2027", None,
        f'<div class="button-row"><a class="button button-primary button-lg" href="#catalogo">Esplora i corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-down" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("Corsi", None)])
    ) + f"""
        <section class="section section-dark" id="catalogo">
            <span id="giorni" class="visually-hidden" aria-hidden="true"></span>
            <div class="section-shell">
                <div class="section-head section-head--tight">
                    <div data-reveal><p class="eyebrow">Catalogo</p><h2 class="section-title">Trova il tuo<br />spazio.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Otto discipline, giorni e dettagli in un'unica vista. Filtra per tipo di lavoro e apri la scheda del corso; i giorni possono variare, chiedi conferma in segreteria.</p>
                </div>
                <div class="catalog-toolbar">
                    <div class="filter-bar" data-course-filter role="group" aria-label="Filtra i corsi">{chips}</div>
                    <p class="filter-status" data-filter-status aria-live="polite"><span>08</span> corsi</p>
                </div>
                <div class="course-grid course-grid--filter">{cards}</div>
            </div>
        </section>
    """ + contact_cta()
    return shell("corsi", "Corsi · Sporting Village 2.0", "Corsi dello Sporting Village 2.0 di Alviano: danza aerea, calisthenics, yoga, posturale, funzionale, pilates, boxe e Zumba, con giorni, sedi e insegnanti.", "page-inner page-corsi", content)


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
        "900 mq ad Alviano: sala pesi, spazio per i corsi e tre percorsi per allenarti, dal base al personal.",
        "La palestra · Alviano (TR)", "palestra",
        f'<div class="button-row"><a class="button button-primary button-lg" href="#sala-pesi">Sala pesi <svg class="icon" aria-hidden="true"><use href="#i-arrow-down" /></svg></a><a class="button button-outline button-lg" href="corsi.html">I corsi <svg class="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a></div>',
        breadcrumb([("Home", "index.html"), ("La palestra", None)]),
        art_label="900 mq · Alviano"
    ) + f"""
        <section class="section section-light">
            <div class="section-shell">
                <div class="section-head">
                    <div data-reveal><p class="eyebrow"><span class="eyebrow-index">01</span> Gli spazi</p><h2 class="section-title">Tutto sotto<br />lo stesso tetto.</h2></div>
                    <p class="section-intro" data-reveal data-delay="1">Una struttura di 900 mq pensata per allenarsi e cambiarsi. Sala pesi, spazio corsi e spogliatoi.</p>
                </div>
                <div class="palestra-facts">
                    <div class="fact"><span class="fact-value">700</span><h3>mq di sala</h3><p>Sala pesi e spazio libero per attività e corsi.</p></div>
                    <div class="fact"><span class="fact-value">200</span><h3>mq di servizi</h3><p>Spogliatoi e servizi, dentro la struttura.</p></div>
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

    """
    return shell("palestra", "La palestra · Sporting Village 2.0", "900 mq ad Alviano: sala pesi, spazio corsi e tre percorsi per la sala pesi: base, programmazione a lungo termine e personal.", "page-inner page-palestra", content)


def orari_redirect():
    return f"""<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Corsi · Sporting Village 2.0</title>
    <link rel="canonical" href="{SITE_URL}/corsi.html" />
    <meta name="robots" content="noindex,follow" />
    <meta http-equiv="refresh" content="0; url=corsi.html#giorni" />
    <script>location.replace("corsi.html#giorni");</script>
</head>
<body>
    <p>I giorni dei corsi sono nella pagina <a href="corsi.html#giorni">Corsi</a>.</p>
</body>
</html>
"""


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
        "Chinesiologi e personal trainer: professionisti diversi, un unico modo di prendersi cura di te. Insieme ai tecnici dei corsi.",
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
                    <p class="section-intro" data-reveal data-delay="1">Ogni corso ha il suo insegnante. Clicca per vedere il profilo del corso, i giorni e i dettagli.</p>
                </div>
                <div class="instructor-links">{instructors}</div>
            </div>
        </section>
    """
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
                    <p><strong>Come iniziare.</strong> Scrivici cosa ti interessa: un corso, la sala pesi o un percorso personalizzato. Ti diciamo giorni, formule e disponibilità, e fissiamo il primo passo.</p>
                    <p>Per sapere come trattiamo i dati quando ci scrivi o chiami, leggi l'<a href="privacy.html">informativa privacy e cookie</a>.</p>
                </div>
            </div>
        </section>
    """
    return shell("contatti", "Contatti · Sporting Village 2.0", "Contatta lo Sporting Village 2.0 di Alviano: Leonardo 333 896 6872 e Jacopo 347 354 2153, telefono e WhatsApp.", "page-inner page-contatti", content)


def privacy_page():
    content = """
        <section class="page-hero">
            <div class="hero-grid" aria-hidden="true"></div>
            <div class="section-shell page-hero-inner page-hero-inner--text">
                <div class="page-hero-copy" data-reveal>
                    <nav class="breadcrumb" aria-label="Percorso"><a href="index.html">Home</a><span class="breadcrumb-sep" aria-hidden="true">/</span><span aria-current="page">Privacy e cookie</span></nav>
                    <p class="eyebrow"><span class="pulse-dot"></span> Trasparenza · Dati e cookie</p>
                    <h1 class="page-title">Privacy e cookie<span>.</span></h1>
                    <p class="page-lead">Cosa succede ai tuoi dati quando visiti il sito o ci contatti, spiegato in modo semplice. <strong>Ultimo aggiornamento: 27 dicembre 2026.</strong></p>
                </div>
            </div>
        </section>

        <section class="section section-light">
            <div class="section-shell legal-shell">
                <article class="legal-body">
                    <h2>1. Titolare del trattamento</h2>
                    <p>Il titolare del trattamento è <strong>ASD Sporting Village 2.0</strong>, con sede legale in Vocabolo Giardino, snc, 05020 Alviano (TR), Italia — P.IVA <span class="legal-placeholder">----------------</span>.</p>
                    <p>Per chiarimenti sulla privacy o per esercitare i tuoi diritti puoi scrivere all'indirizzo email <span class="legal-placeholder">-----</span> (dato da compilare) oppure chiamare i recapiti pubblicati nella pagina <a href="contatti.html">Contatti</a>: Leonardo 333 896 6872 e Jacopo 347 354 2153.</p>

                    <h2>2. Quali dati trattiamo e perché</h2>
                    <p>Il sito è statico: non ha database, aree riservate, newsletter o moduli di contatto. Non raccogliamo dati attraverso form.</p>

                    <h3>Dati di navigazione e log tecnici</h3>
                    <p>Come ogni sito web, il server e il fornitore di hosting possono registrare indirizzo IP, data e ora della richiesta, pagina richiesta, browser, dispositivo e informazioni tecniche sulla connessione. Questi dati servono a garantire sicurezza, funzionamento e prevenzione di abusi. Base giuridica: interesse legittimo del titolare al funzionamento sicuro del sito (art. 6, par. 1, lett. f GDPR). I log tecnici sono conservati per il tempo strettamente necessario alla sicurezza e al funzionamento e comunque non oltre <span class="legal-placeholder">-----</span>, salvo necessità di accertamento di illeciti o obblighi di legge.</p>

                    <h3>Contatti diretti e canali esterni</h3>
                    <p>Quando ci chiami o ci scrivi ai numeri pubblicati, oppure quando scegli di aprire un collegamento a WhatsApp, Instagram o Google Maps, trattiamo i dati che ci comunichi volontariamente (numero di telefono, contenuto del messaggio ed eventuali dati che inserisci) solo per rispondere alla tua richiesta e gestire il primo contatto. Base giuridica: esecuzione di misure precontrattuali su tua richiesta (art. 6, par. 1, lett. b GDPR) o, se la richiesta non è precontrattuale, interesse legittimo a rispondere (art. 6, par. 1, lett. f GDPR). Conserviamo questi dati per il tempo necessario a gestire la richiesta e comunque non oltre <span class="legal-placeholder">-----</span>, salvo tutela legale o obblighi di legge.</p>
                    <p>WhatsApp, Instagram e Google Maps sono servizi di terzi: il sito non li incorpora e non invia loro dati automaticamente. Il collegamento si apre solo con un tuo clic e da quel momento si applicano anche le informative privacy dei rispettivi fornitori: <a href="https://www.whatsapp.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">WhatsApp</a>, <a href="https://privacycenter.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google</a>.</p>

                    <h3>Cookie, consenso ed eventuali contenuti esterni</h3>
                    <p>Usiamo solo memoria tecnica di sessione per il funzionamento del sito e per ricordare la scelta fatta nel banner; non impostiamo cookie di profilazione. Il dettaglio è nella sezione 6. Il sito non incorpora mappe, video o altri contenuti esterni: gli unici collegamenti esterni sono quelli che apri con un clic (WhatsApp, Instagram, Google Maps).</p>

                    <h3>Cosa non facciamo</h3>
                    <ul>
                        <li>Non usiamo analytics, pixel pubblicitari, strumenti di profilazione o tracciamento comportamentale.</li>
                        <li>Non inviamo newsletter e non gestiamo account, prenotazioni online, ordini o pagamenti.</li>
                        <li>Non carichiamo Google Fonts né altri font o script da CDN: Chakra Petch e Space Grotesk sono serviti direttamente da questo sito.</li>
                        <li>Non vendiamo, affittiamo o cediamo i tuoi dati a fini di marketing.</li>
                        <li>Non prendiamo decisioni automatizzate né effettuiamo profilazione.</li>
                    </ul>

                    <h2>3. Destinatari e fornitori</h2>
                    <p>I dati sono trattati da soggetti che aiutano a erogare il servizio, nei limiti necessari:</p>
                    <ul>
                        <li><strong>GitHub, Inc. (GitHub Pages)</strong> — hosting statico del sito, con sede negli Stati Uniti; per la sua informativa privacy: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub Privacy Statement</a>. Non utilizziamo altri fornitori per il funzionamento del sito.</li>
                        <li><strong>Meta Platforms (WhatsApp, Instagram)</strong> e <strong>Google (Google Maps)</strong> — solo se decidi di aprire i rispettivi collegamenti esterni o di contattarci tramite quei canali; in quel caso trattano i dati come titolari autonomi secondo le proprie informative.</li>
                        <li>Autorità o professionisti quando richiesto dalla legge o necessario per tutelare i diritti del titolare.</li>
                    </ul>
                    <p>I fornitori possono trattare dati anche fuori dallo Spazio Economico Europeo, in particolare negli Stati Uniti. Quando ciò accade, il trasferimento avviene secondo le garanzie previste dal GDPR, come le clausole contrattuali standard o i meccanismi di adeguatezza applicabili.</p>

                    <h2>4. Conservazione dei dati</h2>
                    <p>Conserviamo i dati solo per il tempo necessario alle finalità indicate:</p>
                    <ul>
                        <li>log tecnici del fornitore di hosting: <span class="legal-placeholder">-----</span> (durata da confermare con il fornitore);</li>
                        <li>richieste ricevute tramite telefono, WhatsApp o altri canali di contatto: <span class="legal-placeholder">-----</span>;</li>
                        <li>scelta di consenso in <code>sessionStorage</code>: fino alla chiusura della scheda o del browser;</li>
                        <li>eventuali dati ulteriori per obblighi di legge: per il tempo previsto dalla normativa applicabile.</li>
                    </ul>
                    <p>Alla scadenza i dati vengono cancellati o resi anonimi, salvo obblighi di legge o necessità di tutela legale.</p>

                    <h2>5. I tuoi diritti</h2>
                    <p>Puoi chiedere in qualsiasi momento l'accesso ai tuoi dati, la rettifica, la cancellazione, la limitazione del trattamento, la portabilità, l'opposizione al trattamento e la revoca del consenso (senza pregiudicare i trattamenti già effettuati).</p>
                    <p>Puoi esercitare questi diritti scrivendo a <span class="legal-placeholder">-----</span> (email privacy da compilare) oppure chiamando i recapiti pubblicati nella pagina <a href="contatti.html">Contatti</a>. Rispondiamo entro 30 giorni, salvo proroga nei casi previsti dall'art. 12 GDPR. Se ritieni che il trattamento violi la normativa, puoi presentare reclamo al <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.</p>

                    <h2>6. Cookie, storage e contenuti esterni</h2>
                    <p>Questo sito non imposta cookie propri né cookie di profilazione e non carica cookie di terze parti. Per funzionare e ricordare la scelta del banner usa esclusivamente <code>sessionStorage</code>, che resta nel browser e non viene inviato al server:</p>
                    <ul>
                        <li><code>sportingvillage2_cookie_consent</code> — contiene la scelta fatta nel banner nel formato <code>{"scelta":"necessary"|"all","versione":1}</code>. Serve a ricordare la preferenza per la sessione corrente della scheda/browser; si cancella alla chiusura della scheda o del browser e non viene trasmessa a terzi.</li>
                        <li><code>sv-page-transition</code> — contiene il valore <code>1</code> durante il passaggio tra pagine interne del sito; viene rimosso quando la pagina di destinazione è caricata e serve alla transizione e alla gestione del focus. Si cancella con la sessione.</li>
                    </ul>
                    <p>Il banner si chiude con la <strong>X</strong> o con <strong>Solo necessari</strong> senza accettare nulla: viene salvata la scelta <code>necessary</code> e restano attivi solo gli storage tecnici. Con <strong>Accetta tutti</strong> viene salvata la scelta <code>all</code>; allo stato attuale non ci sono contenuti esterni incorporati, analytics o pixel da attivare, quindi anche questa scelta non genera richieste verso domini terzi e vale per la sessione corrente. Se in futuro introdurremo contenuti esterni, verranno caricati solo dopo il consenso e aggiorneremo questa informativa.</p>
                    <p>Puoi cambiare scelta in qualsiasi momento con il pulsante <strong>Preferenze cookie</strong> nel footer, che riapre il banner e mostra la scelta salvata, oppure cancellando i dati del sito dalle impostazioni del browser. In una nuova scheda o in una nuova sessione la scelta viene azzerata e il banner ricompare.</p>

                    <h2>7. Modifiche all'informativa</h2>
                    <p>Possiamo aggiornare questa informativa quando cambiano i servizi o la normativa. La versione aggiornata è pubblicata su questa pagina con la data indicata sopra; se le modifiche sono sostanziali, ne diamo evidenza sul sito.</p>
                </article>
            </div>
        </section>
    """
    return shell(None, "Privacy e cookie · Sporting Village 2.0", "Informativa privacy e cookie dello Sporting Village 2.0 di Alviano: titolare, dati trattati, hosting GitHub Pages, conservazione, diritti e storage tecnico.", "page-inner page-privacy", content)


def write(name, html):
    html = html.replace("__PAGE__", name)
    (ROOT / name).write_text(html, encoding="utf-8")
    print("wrote", name)


def main():
    write("corsi.html", corsi_page())
    for c in COURSES:
        write(f"corso-{c['slug']}.html", course_page(c))
    write("palestra.html", palestra_page())
    write("orari.html", orari_redirect())
    write("staff.html", staff_page())
    write("contatti.html", contatti_page())
    write("privacy.html", privacy_page())


if __name__ == "__main__":
    main()
