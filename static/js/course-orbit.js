(function () {
    "use strict";

    const root = document.querySelector("[data-course-orbit]");
    if (!root) return;

    const stage = root.querySelector("[data-orbit-stage]");
    const layer = root.querySelector("[data-orbit-planets]");
    const countEl = root.querySelector("[data-orbit-count]");
    const titleEl = root.querySelector("[data-orbit-title]");
    const metaEl = root.querySelector("[data-orbit-meta]");
    const prev = root.querySelector("[data-orbit-prev]");
    const next = root.querySelector("[data-orbit-next]");
    const cards = Array.from(document.querySelectorAll("#corsi .course-grid .course-card"));

    if (!stage || !layer || !countEl || !titleEl || !metaEl || cards.length < 2) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = ["#00d15a", "#53f58d", "#5eead4", "#38bdf8", "#a3e635", "#fbbf24", "#fb7185", "#c084fc"];
    const planets = [];

    let angle = 0;
    let targetAngle = 0;
    let velocity = 0;
    let dragging = false;
    let dragged = false;
    let pointerId = null;
    let captured = false;
    let startX = 0;
    let startY = 0;
    let startAngle = 0;
    let lastX = 0;
    let lastTime = 0;
    let selected = 0;
    let paused = false;
    let raf = 0;
    let lastFrame = 0;
    let stageWidth = 0;
    let stageHeight = 0;

    function damp(current, target, lambda, dt) {
        return target + (current - target) * Math.exp(-lambda * dt);
    }

    function readout(index) {
        const card = cards[index];
        if (!card) return;
        const num = card.querySelector(".course-num");
        const title = card.querySelector("h3");
        const tag = card.querySelector(".course-tag");
        const foot = card.querySelector(".course-foot span");
        const label = String(index + 1).padStart(2, "0");

        selected = index;
        countEl.textContent = label + " / " + String(cards.length).padStart(2, "0");
        titleEl.textContent = title ? title.textContent.trim() : "Corso";
        metaEl.textContent = [tag ? tag.textContent.trim() : "", foot ? foot.textContent.trim() : ""]
            .filter(Boolean)
            .join(" · ");
    }

    cards.forEach(function (card, index) {
        const num = card.querySelector(".course-num");
        const title = card.querySelector("h3");
        const link = document.createElement("a");
        const ring = index < 4 ? 0 : 1;
        const base = (index % 4) * (Math.PI / 2) + (ring ? Math.PI / 4 : 0);

        link.className = "orbit-planet";
        link.href = card.getAttribute("href");
        link.dataset.index = String(index);
        link.style.setProperty("--planet", colors[index % colors.length]);
        link.setAttribute("aria-label", (num ? num.textContent.trim() + " — " : "") + (title ? title.textContent.trim() : "Corso") + ". Apri la scheda del corso.");
        link.innerHTML = '<span class="orbit-num">' + (num ? num.textContent.trim() : String(index + 1)) + '</span><span class="orbit-name">' + (title ? title.textContent.trim() : "Corso") + "</span>";

        link.addEventListener("pointerenter", function () {
            paused = true;
            readout(index);
        });
        link.addEventListener("pointerleave", function () {
            paused = false;
        });
        link.addEventListener("focus", function () {
            paused = true;
            readout(index);
        });
        link.addEventListener("blur", function () {
            paused = false;
        });
        link.addEventListener("click", function (event) {
            if (!dragged) return;
            event.preventDefault();
            event.stopPropagation();
        });

        layer.appendChild(link);
        planets.push({ el: link, ring: ring, base: base });
    });

    function measure() {
        stageWidth = stage.clientWidth;
        stageHeight = stage.clientHeight;
    }

    function layout() {
        const innerX = Math.min(stageWidth * 0.22, 150);
        const innerY = Math.min(stageHeight * 0.2, 112);
        const outerX = Math.min(stageWidth * 0.42, 280);
        const outerY = Math.min(stageHeight * 0.34, 166);

        planets.forEach(function (planet) {
            const orbitalAngle = angle + planet.base;
            const x = Math.cos(orbitalAngle) * (planet.ring ? outerX : innerX);
            const y = Math.sin(orbitalAngle) * (planet.ring ? outerY : innerY);
            const z = Math.sin(orbitalAngle) * 54;
            const depth = (Math.sin(orbitalAngle) + 1) / 2;
            const scale = 0.76 + depth * 0.32;

            planet.el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px," + z.toFixed(2) + "px) scale(" + scale.toFixed(3) + ")";
            planet.el.style.opacity = (0.62 + depth * 0.38).toFixed(3);
            planet.el.style.zIndex = String(Math.round(depth * 100));
        });
    }

    function frame(now) {
        if (reduceMotion) {
            raf = 0;
            return;
        }
        if (!lastFrame) lastFrame = now;
        const dt = Math.min((now - lastFrame) / 1000, 1 / 30);
        lastFrame = now;

        if (!dragging && !paused) {
            targetAngle += dt * 0.12;
            targetAngle += velocity * dt;
            velocity *= Math.pow(0.9, dt * 60);
        }

        angle = damp(angle, targetAngle, 8, dt);
        layout();
        raf = window.requestAnimationFrame(frame);
    }

    function start() {
        if (raf || reduceMotion) return;
        lastFrame = 0;
        raf = window.requestAnimationFrame(frame);
    }

    function onPointerDown(event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        dragging = true;
        dragged = false;
        pointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        startAngle = targetAngle;
        lastX = event.clientX;
        lastTime = performance.now();
        paused = true;
        stage.classList.add("is-dragging");
    }

    function onPointerMove(event) {
        if (!dragging || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        /* Leave vertical gestures to native scrolling. */
        if (!dragged && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
            finishDrag(false);
            return;
        }
        if (Math.abs(dx) > 6) {
            dragged = true;
            if (!captured && stage.setPointerCapture) {
                try { stage.setPointerCapture(event.pointerId); captured = true; } catch (error) {}
            }
        }

        const now = performance.now();
        const elapsed = Math.max(now - lastTime, 16);
        velocity = ((event.clientX - lastX) / elapsed) * 0.44;
        lastX = event.clientX;
        lastTime = now;
        targetAngle = startAngle + dx * 0.007;
        if (reduceMotion) layout();
    }

    function finishDrag(allowClick) {
        if (!dragging) return;
        dragging = false;
        paused = false;
        stage.classList.remove("is-dragging");
        if (captured && pointerId !== null && stage.releasePointerCapture) {
            try { stage.releasePointerCapture(pointerId); } catch (error) {}
        }
        captured = false;
        pointerId = null;
        if (!allowClick) dragged = false;
        window.setTimeout(function () { dragged = false; }, 0);
        start();
    }

    function onPointerUp(event) {
        if (event.pointerId !== pointerId) return;
        finishDrag(true);
    }

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", finishDrag);
    stage.addEventListener("pointerenter", function () { paused = true; });
    stage.addEventListener("pointerleave", function () { paused = false; });

    if (prev) {
        prev.addEventListener("click", function () {
            selected = (selected - 1 + planets.length) % planets.length;
            targetAngle = -planets[selected].base;
            if (reduceMotion) { angle = targetAngle; layout(); }
            readout(selected);
            start();
        });
    }
    if (next) {
        next.addEventListener("click", function () {
            selected = (selected + 1) % planets.length;
            targetAngle = -planets[selected].base;
            if (reduceMotion) { angle = targetAngle; layout(); }
            readout(selected);
            start();
        });
    }

    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(function () {
            measure();
            layout();
        });
        observer.observe(stage);
    } else {
        window.addEventListener("resize", function () {
            measure();
            layout();
        });
    }

    root.classList.add("is-ready");
    measure();
    layout();
    readout(0);
    if (!reduceMotion) start();
})();
