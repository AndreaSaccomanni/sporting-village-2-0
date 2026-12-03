(function () {
    "use strict";

    const mount = document.getElementById("gym-mount");
    if (!mount) return;

    const desktopSlot = document.querySelector('[data-gym-slot="desktop"]');
    const mobileSlot = document.querySelector('[data-gym-slot="mobile"]');
    const mobileQuery = window.matchMedia("(max-width: 720px)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let requested = false;

    function placeMount() {
        const target = mobileQuery.matches ? mobileSlot : desktopSlot;
        if (target && mount.parentElement !== target) target.appendChild(mount);
    }

    function fallback() {
        mount.classList.add("is-fallback");
    }

    function loadScene() {
        if (requested) return;
        requested = true;

        const script = document.createElement("script");
        script.type = "module";
        script.src = "js/home-3d.js";
        script.addEventListener("error", fallback, { once: true });
        document.head.appendChild(script);

        window.setTimeout(function () {
            if (!mount.classList.contains("is-ready") && !mount.classList.contains("is-fallback")) {
                fallback();
            }
        }, 10000);
    }

    placeMount();
    if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", placeMount);
    else if (mobileQuery.addListener) mobileQuery.addListener(placeMount);

    if (reducedQuery.matches) {
        fallback();
        return;
    }

    const connection = navigator.connection;
    if (connection && connection.saveData) {
        fallback();
        return;
    }

    const testCanvas = document.createElement("canvas");
    const hasWebGL = Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
    if (!hasWebGL) {
        fallback();
        return;
    }

    if (mobileQuery.matches && "IntersectionObserver" in window) {
        const section = document.getElementById("home-3d");
        if (section) {
            const observer = new IntersectionObserver(function (entries) {
                if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
                observer.disconnect();
                loadScene();
            }, { rootMargin: "0px 0px -120px 0px" });
            observer.observe(section);
            return;
        }
    }

    const idle = window.requestIdleCallback || function (callback) {
        return window.setTimeout(callback, 180);
    };

    if (document.readyState === "complete") {
        idle(loadScene, { timeout: 1200 });
    } else {
        window.addEventListener("load", function () {
            idle(loadScene, { timeout: 1200 });
        }, { once: true });
    }
})();
