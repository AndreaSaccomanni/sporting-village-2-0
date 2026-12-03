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

    /* ---------- Home mobile: stats below the first screen ---------- */

    function relocateMobileStats() {
        if (!window.matchMedia("(max-width: 720px)").matches) return;
        const hero = document.querySelector(".hero");
        const stats = document.querySelector(".hero-stats");
        const stage = document.querySelector(".home-3d");
        if (!hero || !stats || stats.parentElement !== hero) return;
        (stage || hero).after(stats);
        document.documentElement.classList.add("stats-moved");
    }

    relocateMobileStats();

    /* ---------- Home mobile: Motion choreography ---------- */

    function initMobileHeroMotion() {
        if (!document.documentElement.classList.contains("motion-mobile")) return;
        if (reduceMotion || !window.Motion) return;

        const hero = document.querySelector(".hero");
        if (!hero) return;

        const { animate, stagger } = window.Motion;
        const titleLines = Array.from(hero.querySelectorAll(".title-line > span"));
        const mark = hero.querySelector(".hero-title-mark");
        const eyebrow = hero.querySelector(".hero-eyebrow");
        const lead = hero.querySelector(".hero-lead");
        const actions = hero.querySelector(".hero-actions");
        const note = hero.querySelector(".hero-note");
        const glow = hero.querySelector(".hero-glow");

        try {
            animate(titleLines, {
                transform: ["translateY(112%)", "translateY(0%)"]
            }, {
                duration: 0.9,
                delay: stagger(0.11),
                ease: [0.16, 1, 0.3, 1]
            });

            animate([eyebrow, lead, actions, note].filter(Boolean), {
                opacity: [0, 1],
                transform: ["translateY(14px)", "translateY(0)"]
            }, {
                duration: 0.55,
                delay: stagger(0.08, { startDelay: 0.42 }),
                ease: [0.16, 1, 0.3, 1]
            });

            if (mark) {
                animate(mark, {
                    opacity: [0, 1],
                    transform: [
                        "translateY(-50%) translateX(26px) rotate(-6deg)",
                        "translateY(-50%) translateX(0) rotate(0deg)"
                    ]
                }, {
                    duration: 0.9,
                    delay: 0.18,
                    ease: [0.16, 1, 0.3, 1]
                });
            }

            if (glow) {
                animate(glow, {
                    opacity: [0.5, 0.85, 0.5],
                    transform: ["scale(1)", "scale(1.08)", "scale(1)"]
                }, {
                    duration: 9,
                    repeat: Infinity,
                    ease: "easeInOut"
                });
            }
        } catch (error) {
            [eyebrow, lead, actions, note].forEach(function (element) {
                if (!element) return;
                element.style.opacity = "1";
                element.style.transform = "none";
            });
            mark && (mark.style.opacity = "1");
        }
    }

    initMobileHeroMotion();

    /* ---------- Tilt 3D leggero sulle card della home ---------- */

    if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const tiltCards = document.querySelectorAll(".page-home .course-card, .page-home .path-option, .page-home .staff-card, .page-home .season-card");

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
})();
