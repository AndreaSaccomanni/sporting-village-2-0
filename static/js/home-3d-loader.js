(function () {
    "use strict";

    const mount = document.getElementById("gym-mount");
    if (!mount) return;
    if (window.matchMedia("(max-width: 720px)").matches) return;

    const TIMEOUT = 8000;
    let requested = false;

    function fallback() {
        if (mount.classList.contains("is-ready")) return;
        mount.classList.add("is-fallback");
    }

    function loadScene() {
        if (requested) return;
        requested = true;
        mount.dataset.sceneRequested = "1";

        const script = document.createElement("script");
        script.type = "module";
        script.src = "js/home-3d.js?v=33";
        script.addEventListener("error", function () {
            fallback();
        }, { once: true });
        document.head.appendChild(script);

        window.setTimeout(function () {
            if (!mount.classList.contains("is-ready") && !mount.classList.contains("is-fallback")) {
                fallback();
            }
        }, TIMEOUT);
    }

    const connection = navigator.connection;
    if (connection && connection.saveData) {
        fallback();
        return;
    }

    function idle(callback) {
        if (window.requestIdleCallback) window.requestIdleCallback(callback, { timeout: 2000 });
        else window.setTimeout(callback, 240);
    }

    /* Let the first screen (hero text and logo) paint before the WebGL scene
       starts compiling shaders and building geometry. */
    function schedule() {
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                window.setTimeout(function () {
                    idle(loadScene);
                }, 2400);
            });
        });
    }

    if (document.readyState === "complete") {
        schedule();
    } else {
        window.addEventListener("load", schedule, { once: true });
    }
})();
