(function () {
    "use strict";

    const CHIAVE_CONSENSO = "sportingvillage2_cookie_consent";
    const VERSIONE_CONSENSO = 1;
    const radice = document.documentElement;

    let statoConsenso = null;

    function leggiConsenso() {
        try {
            const salvato = window.sessionStorage.getItem(CHIAVE_CONSENSO);
            if (!salvato) return null;
            const dati = JSON.parse(salvato);
            if (!dati || dati.versione !== VERSIONE_CONSENSO) return null;
            if (dati.scelta !== "all" && dati.scelta !== "necessary") return null;
            return dati.scelta;
        } catch (error) {
            return null;
        }
    }

    function scriviConsenso(scelta) {
        try {
            window.sessionStorage.setItem(
                CHIAVE_CONSENSO,
                JSON.stringify({ scelta: scelta, versione: VERSIONE_CONSENSO })
            );
        } catch (error) {
            /* Storage bloccato: la scelta resta valida per la pagina corrente. */
        }
    }

    function banner() {
        return document.getElementById("cookieBanner");
    }

    function aggiornaSpazioBanner() {
        const el = banner();
        if (!el || el.hidden) {
            document.body.style.removeProperty("--cookie-banner-offset");
            return;
        }
        const rect = el.getBoundingClientRect();
        const bottomGap = Math.max(0, window.innerHeight - rect.bottom);
        document.body.style.setProperty(
            "--cookie-banner-offset",
            Math.ceil(rect.height + bottomGap + 16) + "px"
        );
    }

    function nascondiBanner() {
        const el = banner();
        if (el) el.hidden = true;
        document.body.style.removeProperty("--cookie-banner-offset");
    }

    function aggiornaStatoBanner() {
        const stato = document.querySelector("[data-cookie-status]");
        if (!stato) return;
        stato.hidden = !statoConsenso;
        if (statoConsenso) {
            stato.textContent = "Scelta salvata per questa sessione: " +
                (statoConsenso === "all" ? "Accetta tutti" : "Solo necessari") + ".";
        }
    }

    function mostraBanner() {
        const el = banner();
        if (!el) return;
        aggiornaStatoBanner();
        el.hidden = false;
        aggiornaSpazioBanner();
    }

    function mostraPlaceholder(iframe, mostra) {
        const box = iframe.closest("[data-consent-embed]");
        const placeholder = box ? box.querySelector("[data-consent-placeholder]") : null;
        if (placeholder) placeholder.hidden = !mostra;
    }

    function caricaIframe(iframe) {
        const src = iframe.dataset.consentSrc;
        if (!src) return;
        iframe.hidden = false;
        if (iframe.getAttribute("src") !== src) iframe.src = src;
        mostraPlaceholder(iframe, false);
    }

    function scaricaIframe(iframe) {
        if (iframe.hasAttribute("src")) iframe.src = "about:blank";
        iframe.hidden = true;
        mostraPlaceholder(iframe, true);
    }

    function caricaScriptEsterni() {
        document
            .querySelectorAll('script[type="text/plain"][data-consent-src]')
            .forEach(function (template) {
                if (template.dataset.consentLoaded === "true") return;
                const script = document.createElement("script");
                script.src = template.dataset.consentSrc;
                script.async = true;
                script.dataset.consentLoaded = "true";
                document.head.appendChild(script);
            });
    }

    function applicaContenuti(scelta) {
        const iframes = document.querySelectorAll("iframe[data-consent-src]");
        if (scelta === "all") {
            iframes.forEach(caricaIframe);
            caricaScriptEsterni();
        } else {
            iframes.forEach(scaricaIframe);
        }
    }

    function impostaConsenso(scelta) {
        const precedente = statoConsenso;
        statoConsenso = scelta;
        scriviConsenso(scelta);
        radice.dataset.cookieConsent = scelta;
        nascondiBanner();
        applicaContenuti(scelta);

        document.dispatchEvent(new CustomEvent("consentchange", {
            detail: { scelta: scelta }
        }));

        if (
            precedente === "all" &&
            scelta === "necessary" &&
            document.querySelector('script[data-consent-loaded="true"]')
        ) {
            window.location.reload();
        }
    }

    document.addEventListener("click", function (event) {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        const azione = target.closest("[data-cookie-action]");
        if (azione) {
            event.preventDefault();
            const scelta = azione.getAttribute("data-cookie-action") === "all" ? "all" : "necessary";
            impostaConsenso(scelta);
            return;
        }

        const apri = target.closest("[data-cookie-open]");
        if (apri) {
            event.preventDefault();
            const el = banner();
            if (!el) return;
            mostraBanner();
            const focusTarget = el.querySelector("[data-cookie-action]");
            if (focusTarget) focusTarget.focus();
            return;
        }

        const carica = target.closest("[data-consent-load]");
        if (carica) {
            event.preventDefault();
            const box = carica.closest("[data-consent-embed]");
            const iframe = box ? box.querySelector("iframe[data-consent-src]") : null;
            if (iframe) caricaIframe(iframe);
        }
    });

    window.addEventListener("resize", function () {
        const el = banner();
        if (el && !el.hidden) aggiornaSpazioBanner();
    });

    window.addEventListener("load", function () {
        const el = banner();
        if (el && !el.hidden) aggiornaSpazioBanner();
    });

    function avviaConsenso() {
        const scelta = leggiConsenso();
        if (scelta) {
            statoConsenso = scelta;
            radice.dataset.cookieConsent = scelta;
            nascondiBanner();
            applicaContenuti(scelta);
        } else {
            delete radice.dataset.cookieConsent;
            mostraBanner();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", avviaConsenso, { once: true });
    } else {
        avviaConsenso();
    }
})();
