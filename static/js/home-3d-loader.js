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

    const connection = navigator.connection;
    if (connection && connection.saveData) {
        fallback();
        return;
    }

    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2");
    if (!gl) {
        fallback();
        return;
    }
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();

    function idle(callback) {
        if (window.requestIdleCallback) window.requestIdleCallback(callback, { timeout: 1200 });
        else window.setTimeout(callback, 180);
    }

    if (document.readyState === "complete") {
        idle(loadScene);
    } else {
        window.addEventListener("load", function () {
            idle(loadScene);
        }, { once: true });
    }
})();
