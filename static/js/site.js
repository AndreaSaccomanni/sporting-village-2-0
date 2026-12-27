(function () {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress-bar");
    const menuToggle = document.getElementById("menu-toggle");
    const mobilePanel = document.getElementById("mobile-nav");
    const mobileLinks = mobilePanel ? mobilePanel.querySelectorAll("a") : [];
    const pageMain = document.querySelector("main");
    const pageFooter = document.querySelector("footer");
    const year = document.getElementById("year");

    if (year) year.textContent = String(new Date().getFullYear());


    /* ---------- Hero: sul telefono lo scroll porta ai corsi, non al 3D ---------- */

    const heroScroll = document.querySelector(".hero-scroll");
    const mobile3dQuery = window.matchMedia("(max-width: 720px)");

    function syncHeroScrollTarget() {
        if (!heroScroll) return;
        const mobile = mobile3dQuery.matches;
        heroScroll.setAttribute("href", mobile ? "#corsi" : "#home-3d");
        heroScroll.setAttribute("aria-label", mobile ? "Scorri ai corsi" : "Scorri per esplorare l'universo Sporting Village in 3D");
    }

    syncHeroScrollTarget();
    if (typeof mobile3dQuery.addEventListener === "function") {
        mobile3dQuery.addEventListener("change", syncHeroScrollTarget);
    }

    /* ---------- Hero orbit: light parallax on fine pointers ---------- */

    const heroOrbit = document.querySelector(".universe-panel--hero > .hero-orbit");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (heroOrbit && !reduceMotion && finePointer.matches) {
        let orbitFrame = 0;
        let orbitX = 0;
        let orbitY = 0;

        function paintOrbit() {
            orbitFrame = 0;
            heroOrbit.style.transform = "translate3d(" + orbitX.toFixed(1) + "px, " + orbitY.toFixed(1) + "px, 0)";
        }

        window.addEventListener("pointermove", function (event) {
            const nx = (event.clientX / window.innerWidth - .5) * 2;
            const ny = (event.clientY / window.innerHeight - .5) * 2;
            orbitX = -nx * 14;
            orbitY = -ny * 10;
            if (!orbitFrame) orbitFrame = window.requestAnimationFrame(paintOrbit);
        }, { passive: true });
    }


    /* ---------- Transizione tra pagine: ingresso ---------- */

    const transitionRoot = document.documentElement;
    const NAV_FLAG = "sv-page-transition";
    const ENTRY_FALLBACK_MS = 700;
    const NAV_DELAY_MS = 300;

    let navigationStarted = false;
    let entryTimer = 0;

    function markInternalNavigation() {
        try {
            window.sessionStorage.setItem(NAV_FLAG, "1");
        } catch (error) { /* storage non disponibile */ }
    }

    function focusPageHeading() {
        const heading = document.querySelector("main h1") || document.querySelector("h1");
        if (!heading) return;
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.style.setProperty("outline", "none", "important");
        heading.focus({ preventScroll: true });
    }

    function clearTransitionClasses() {
        transitionRoot.classList.remove("is-leaving", "is-entering");
    }

    function finishEntry() {
        if (!transitionRoot.classList.contains("is-entering")) return;
        transitionRoot.classList.remove("is-entering");
        transitionRoot.style.removeProperty("--exit-origin");
        if (entryTimer) {
            window.clearTimeout(entryTimer);
            entryTimer = 0;
        }
    }

    if (!reduceMotion && pageMain) {
        transitionRoot.classList.add("is-entering");
        entryTimer = window.setTimeout(finishEntry, ENTRY_FALLBACK_MS);
        document.addEventListener("animationend", function (event) {
            if (event.target !== pageMain || event.animationName !== "pageIn") return;
            finishEntry();
        });
    }

    try {
        if (window.sessionStorage.getItem(NAV_FLAG) === "1") {
            window.sessionStorage.removeItem(NAV_FLAG);
            focusPageHeading();
        }
    } catch (error) { /* storage non disponibile */ }

    window.addEventListener("pageshow", function (event) {
        if (!event.persisted) return;
        navigationStarted = false;
        clearTransitionClasses();
        transitionRoot.style.removeProperty("--exit-origin");
        if (entryTimer) {
            window.clearTimeout(entryTimer);
            entryTimer = 0;
        }
    });


    /* ---------- Header + barra di avanzamento ---------- */

    let ticking = false;

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            const y = window.scrollY;
            if (header) header.classList.toggle("is-scrolled", y > 12);

            if (progressBar) {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
                progressBar.style.transform = "scaleX(" + ratio + ")";
            }
            ticking = false;
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Menu mobile ---------- */

    let menuReturnFocus = null;

    function setMenu(open) {
        if (!menuToggle || !mobilePanel) return;
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
        mobilePanel.classList.toggle("is-open", open);
        if (pageMain) pageMain.toggleAttribute("inert", open);
        if (pageFooter) pageFooter.toggleAttribute("inert", open);
        if (open) {
            if (!menuReturnFocus) menuReturnFocus = document.activeElement;
            mobilePanel.removeAttribute("inert");
            document.body.style.overflow = "hidden";
            const firstLink = mobilePanel.querySelector("a");
            if (firstLink) window.setTimeout(function () { firstLink.focus({ preventScroll: true }); }, 50);
        } else {
            mobilePanel.setAttribute("inert", "");
            document.body.style.overflow = "";
            if (menuReturnFocus && typeof menuReturnFocus.focus === "function") {
                menuReturnFocus.focus({ preventScroll: true });
            }
            menuReturnFocus = null;
        }
    }

    if (menuToggle && mobilePanel) {
        menuToggle.addEventListener("click", function () {
            setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
        });

        mobileLinks.forEach(function (link) {
            link.addEventListener("click", function () { setMenu(false); });
        });

        document.querySelectorAll(".brand").forEach(function (link) {
            link.addEventListener("click", function () { setMenu(false); });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
                setMenu(false);
                menuToggle.focus();
            }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 1000) setMenu(false);
        });
    }

    /* ---------- Reveal on scroll ---------- */

    const revealItems = document.querySelectorAll("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealItems.forEach(function (item) { item.classList.add("is-visible"); });
    } else {
        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

        revealItems.forEach(function (item) { revealObserver.observe(item); });
    }

    /* ---------- Filtro catalogo corsi ---------- */

    const filterBar = document.querySelector("[data-course-filter]");
    if (filterBar) {
        const chips = Array.from(filterBar.querySelectorAll("[data-filter]"));
        const cards = Array.from(document.querySelectorAll(".course-card[data-category]"));
        const grid = document.querySelector(".course-grid--filter");
        const status = document.querySelector("[data-filter-status]");
        let filterSequence = 0;

        chips.forEach(function (chip) {
            chip.setAttribute("aria-pressed", chip.classList.contains("is-active") ? "true" : "false");
        });

        function updateStatus(count) {
            if (!status) return;
            status.innerHTML = "<span>" + String(count).padStart(2, "0") + "</span> " + (count === 1 ? "corso" : "corsi");
        }

        function commitFilter(filter) {
            cards.forEach(function (card) {
                const show = filter === "tutti" || card.getAttribute("data-category") === filter;
                card.classList.toggle("is-hidden", !show);
            });
            updateStatus(cards.filter(function (card) { return !card.classList.contains("is-hidden"); }).length);
        }

        function setFilter(filter) {
            const sequence = ++filterSequence;
            if (grid) grid.getAnimations().forEach(function (animation) { animation.cancel(); });

            if (reduceMotion || !grid || typeof grid.animate !== "function") {
                commitFilter(filter);
                return;
            }

            grid.style.pointerEvents = "none";
            const out = grid.animate([
                { opacity: 1 },
                { opacity: 0 }
            ], { duration: 90, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });

            out.finished.then(function () {
                if (sequence !== filterSequence) return;
                commitFilter(filter);
                const enter = grid.animate([
                    { opacity: 0 },
                    { opacity: 1 }
                ], { duration: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
                return enter.finished;
            }).then(function () {
                if (sequence !== filterSequence) return;
                grid.style.pointerEvents = "";
            }).catch(function () {
                if (sequence !== filterSequence) return;
                grid.style.pointerEvents = "";
            });
        }

        chips.forEach(function (chip) {
            chip.addEventListener("click", function () {
                chips.forEach(function (item) {
                    const active = item === chip;
                    item.classList.toggle("is-active", active);
                    item.setAttribute("aria-pressed", active ? "true" : "false");
                });
                setFilter(chip.getAttribute("data-filter"));
            });
        });
    }

    /* ---------- Voce di menu attiva ---------- */

    const navLinks = document.querySelectorAll(".desktop-nav a");
    const sections = [];
    if (document.body.classList.contains("page-home")) {
        navLinks.forEach(function (link) {
            const href = link.getAttribute("href");
            if (!href || href.charAt(0) !== "#") return;
            const target = document.querySelector(href);
            if (target) sections.push({ link: link, section: target });
        });
    }

    if (sections.length && "IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                sections.forEach(function (pair) {
                    pair.link.classList.toggle("is-active", pair.section === entry.target);
                });
            });
        }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

        sections.forEach(function (pair) { sectionObserver.observe(pair.section); });
    }

    /* ---------- Tilt 3D leggero sulle card della home ---------- */

    if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const tiltCards = document.querySelectorAll(".page-home .course-card, .page-home .staff-card, .page-home .season-card");

        tiltCards.forEach(function (card) {
            let frame = 0;
            let rect = null;
            let px = 0;
            let py = 0;

            function update() {
                if (!rect) return;
                const rx = (-py * 3.4).toFixed(2);
                const ry = (px * 3.4).toFixed(2);
                card.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-3px)";
                frame = 0;
            }

            card.addEventListener("pointerenter", function () {
                rect = card.getBoundingClientRect();
                card.classList.add("is-tilting");
            });

            card.addEventListener("pointermove", function (event) {
                if (!rect) rect = card.getBoundingClientRect();
                px = (event.clientX - rect.left) / rect.width - 0.5;
                py = (event.clientY - rect.top) / rect.height - 0.5;
                if (!frame) frame = window.requestAnimationFrame(update);
            });

            card.addEventListener("pointerleave", function () {
                if (frame) window.cancelAnimationFrame(frame);
                frame = 0;
                rect = null;
                card.classList.remove("is-tilting");
                card.style.transform = "";
            });

            card.addEventListener("pointercancel", function () {
                if (frame) window.cancelAnimationFrame(frame);
                frame = 0;
                rect = null;
                card.classList.remove("is-tilting");
                card.style.transform = "";
            });
        });
    }

    /* ---------- Alone che segue il puntatore sulle card ---------- */

    if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
        document.querySelectorAll(".course-card").forEach(function (card) {
            let spotlightFrame = 0;

            card.addEventListener("pointermove", function (event) {
                if (spotlightFrame) return;
                const x = event.clientX;
                const y = event.clientY;
                spotlightFrame = window.requestAnimationFrame(function () {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty("--mx", (x - rect.left) + "px");
                    card.style.setProperty("--my", (y - rect.top) + "px");
                    spotlightFrame = 0;
                });
            });

            card.addEventListener("pointerleave", function () {
                if (!spotlightFrame) return;
                window.cancelAnimationFrame(spotlightFrame);
                spotlightFrame = 0;
            });
        });
    }

    /* ---------- Transizione tra pagine: uscita ---------- */

    function isInternalPageLink(link) {
        const href = link.getAttribute("href");
        if (!href || href.charAt(0) === "#") return false;
        if (link.hasAttribute("download")) return false;
        if (link.target && link.target !== "_self") return false;

        let url;
        try {
            url = new URL(link.href, window.location.href);
        } catch (error) {
            return false;
        }
        if (url.origin !== window.location.origin) return false;
        if (url.protocol !== "http:" && url.protocol !== "https:") return false;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
        return true;
    }

    document.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const origin = event.target instanceof Element ? event.target : null;
        const link = origin ? origin.closest("a[href]") : null;
        if (!link || !isInternalPageLink(link)) return;

        if (navigationStarted) {
            event.preventDefault();
            return;
        }

        if (reduceMotion) {
            markInternalNavigation();
            return;
        }

        navigationStarted = true;
        event.preventDefault();
        markInternalNavigation();

        if (mobilePanel && mobilePanel.classList.contains("is-open")) setMenu(false);
        if (entryTimer) {
            window.clearTimeout(entryTimer);
            entryTimer = 0;
        }
        clearTransitionClasses();
        if (event.clientX > 0 || event.clientY > 0) {
            transitionRoot.style.setProperty("--exit-origin", event.clientX + "px " + event.clientY + "px");
        } else if (!transitionRoot.style.getPropertyValue("--exit-origin")) {
            transitionRoot.style.setProperty("--exit-origin", "50% 50%");
        }
        transitionRoot.classList.add("is-leaving");

        window.setTimeout(function () {
            window.location.href = link.href;
        }, NAV_DELAY_MS);
    });
})();
