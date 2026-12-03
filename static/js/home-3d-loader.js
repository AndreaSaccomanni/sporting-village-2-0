(function () {
    "use strict";

    const mount = document.getElementById("gym-mount");
    if (!mount) return;

    let requested = false;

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

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        fallback();
        return;
    }

    const connection = navigator.connection;
    if (connection && connection.saveData) {
        fallback();
        return;
    }

    const testCanvas = document.createElement("canvas");
    if (!(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"))) {
        fallback();
        return;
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
