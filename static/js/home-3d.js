import * as THREE from "./three.module.min.js";

/* The home background: one abstract core, four camera keys, native scroll.
   No gym props. The object is decoration; the HTML copy carries the page. */
const BG = 0x070a08;
const ACCENT = 0x00d15a;
const KEYS = [
    { at: 0, pos: [0, 0, 8], look: [-0.5, 0.1, 0] },
    { at: 0.33, pos: [3, 1.4, 6.8], look: [-1.5, 0.35, 0] },
    { at: 0.66, pos: [-3, 0.6, 6.4], look: [-1.2, -0.1, 0] },
    { at: 1, pos: [0.5, -0.4, 5.6], look: [-0.5, 0.1, 0] }
];

const NOISE = /* glsl */ `
    float svHash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    }
    float svNoise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(mix(svHash(i), svHash(i + vec3(1, 0, 0)), f.x),
                mix(svHash(i + vec3(0, 1, 0)), svHash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(svHash(i + vec3(0, 0, 1)), svHash(i + vec3(1, 0, 1)), f.x),
                mix(svHash(i + vec3(0, 1, 1)), svHash(i + vec3(1, 1, 1)), f.x), f.y),
            f.z
        );
    }
`;

const clamp = THREE.MathUtils.clamp;
const mount = document.getElementById("gym-mount");

if (mount && !mount.dataset.sceneReady) {
    mount.dataset.sceneReady = "1";
    init(mount);
}

function detectTier() {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return "poster";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const memory = navigator.deviceMemory ?? 8;
    return coarse || memory <= 4 ? "low" : "high";
}

function init(container) {
    const tier = detectTier();
    if (tier === "poster") {
        container.classList.add("is-fallback");
        return;
    }

    const canvas = document.createElement("canvas");
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: false,
            antialias: tier === "high",
            powerPreference: "high-performance"
        });
    } catch (error) {
        container.classList.add("is-fallback");
        return;
    }

    const bg = new THREE.Color(BG);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1));
    renderer.setClearColor(BG, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = false;

    canvas.className = "gym-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.prepend(canvas);

    const scene = new THREE.Scene();
    scene.background = bg;
    scene.fog = new THREE.Fog(BG, 9, 24);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    const envTexture = buildEnvironment(renderer, scene);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.DirectionalLight(0xeaf0ff, 2.2);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(ACCENT, 1.2);
    rimLight.position.set(-6, -4, -3);
    scene.add(rimLight);
    const edgeLight = new THREE.DirectionalLight(0xf4f8ff, 2.0);
    edgeLight.position.set(-4, 3, -5);
    scene.add(edgeLight);
    const faceLight = new THREE.DirectionalLight(0xdce8f2, 0.55);
    faceLight.position.set(0, 0, 10);
    scene.add(faceLight);

    const core = buildCore(tier);
    scene.add(core.group);

    const glow = buildGlow();
    scene.add(glow);

    const dust = buildDust(tier === "high" ? 1400 : 350);
    scene.add(dust);

    const posCurve = new THREE.CatmullRomCurve3(
        KEYS.map(function (k) { return new THREE.Vector3(k.pos[0], k.pos[1], k.pos[2]); }),
        false,
        "catmullrom",
        0.5
    );
    const lookCurve = new THREE.CatmullRomCurve3(
        KEYS.map(function (k) { return new THREE.Vector3(k.look[0], k.look[1], k.look[2]); }),
        false,
        "catmullrom",
        0.5
    );

    const pointer = { x: 0, y: 0 };
    const aim = new THREE.Vector3();
    const look = new THREE.Vector3();
    const state = { progress: 0, maxScroll: 1, width: 0, height: 0 };
    let raf = 0;
    let running = false;
    let last = 0;
    let autoSpin = 0;
    let spin = 0;
    let spinTarget = 0;

    function remap(progress) {
        for (let i = 1; i < KEYS.length; i += 1) {
            const a = KEYS[i - 1].at;
            const b = KEYS[i].at;
            if (progress <= b) return (i - 1 + (progress - a) / (b - a)) / (KEYS.length - 1);
        }
        return 1;
    }

    function measure() {
        state.maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        if (!width || !height) return;
        if (width === state.width && height === state.height) return;
        state.width = width;
        state.height = height;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (tier === "static") render(0);
    }

    function render(dt) {
        const target = clamp(window.scrollY / state.maxScroll, 0, 1);
        state.progress = clamp(THREE.MathUtils.damp(state.progress, target, 4, dt), 0, 1);

        /* getPointAt indezes the curve; never pass an unclamped value. */
        const u = clamp(remap(state.progress), 0, 1);
        posCurve.getPointAt(u, camera.position);
        lookCurve.getPointAt(u, aim);

        /* Portrait frames are narrow: pull back so the object still fits. */
        const portrait = camera.aspect < 1;
        const spread = clamp(1.1 / camera.aspect, 1, 2.0);
        camera.position.sub(aim).multiplyScalar(spread).add(aim);
        if (portrait) aim.y += 0.9;

        camera.position.x += pointer.x * 0.3;
        camera.position.y += pointer.y * 0.18;
        look.lerp(aim, 1 - Math.exp(-6 * Math.max(dt, 1 / 240)));
        camera.lookAt(look);

        autoSpin += dt * 0.14;
        spin = THREE.MathUtils.damp(spin, spinTarget, 4, dt);
        core.group.rotation.y = autoSpin + spin;
        core.group.rotation.x = THREE.MathUtils.damp(
            core.group.rotation.x,
            state.progress * 0.8 - 0.3,
            2,
            dt
        );
        core.shell.rotation.z -= dt * 0.05;
        core.ring.rotation.x = THREE.MathUtils.damp(
            core.ring.rotation.x,
            1.35 + state.progress * 0.5,
            2,
            dt
        );
        core.ring.rotation.y += dt * 0.08;
        dust.rotation.y += dt * 0.006;
        core.uniforms.time.value += dt;

        renderer.render(scene, camera);
    }

    function frame(now) {
        if (!running) return;
        const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 30);
        last = now;
        render(dt);
        raf = window.requestAnimationFrame(frame);
    }

    function start() {
        if (running || tier === "static") return;
        running = true;
        last = performance.now();
        raf = window.requestAnimationFrame(frame);
    }

    function stop() {
        running = false;
        window.cancelAnimationFrame(raf);
    }

    function onPointerMove(event) {
        if (tier === "static") return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    }

    function onVisibilityChange() {
        if (document.hidden) stop();
        else start();
    }

    function onContextLost(event) {
        event.preventDefault();
        stop();
        container.classList.add("is-fallback");
    }

    function onContextRestored() {
        container.classList.remove("is-fallback");
        measure();
        start();
    }

    function cleanup() {
        stop();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        scene.traverse(function (object) {
            if (object.geometry) object.geometry.dispose();
            if (!object.material) return;
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach(function (material) {
                if (material.map) material.map.dispose();
                material.dispose();
            });
        });
        if (envTexture) envTexture.dispose();
        renderer.dispose();
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(container);
    resizeObserver.observe(document.body);

    measure();
    posCurve.getPointAt(0, camera.position);
    lookCurve.getPointAt(0, look);

    try {
        render(0);
        container.classList.remove("is-fallback");
        container.classList.add("has-webgl");
        window.requestAnimationFrame(function () {
            container.classList.add("is-ready");
            start();
        });
    } catch (error) {
        container.classList.add("is-fallback");
        renderer.dispose();
        return;
    }

    const grab = document.querySelector("[data-core-grab]");
    if (grab && tier !== "static") {
        let dragging = false;
        let pointerId = null;
        let lastX = 0;

        grab.addEventListener("pointerdown", function (event) {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            dragging = true;
            pointerId = event.pointerId;
            lastX = event.clientX;
            grab.classList.add("is-dragging");
            if (grab.setPointerCapture) grab.setPointerCapture(event.pointerId);
        });

        grab.addEventListener("pointermove", function (event) {
            if (!dragging || event.pointerId !== pointerId) return;
            const delta = event.clientX - lastX;
            lastX = event.clientX;
            spinTarget += delta * 0.008;
        });

        function release(event) {
            if (event.pointerId !== pointerId) return;
            dragging = false;
            grab.classList.remove("is-dragging");
            if (pointerId !== null && grab.releasePointerCapture) {
                try { grab.releasePointerCapture(pointerId); } catch (error) {}
            }
            pointerId = null;
        }

        grab.addEventListener("pointerup", release);
        grab.addEventListener("pointercancel", release);
    }

    window.addEventListener("pagehide", function (event) {
        if (event.persisted) return;
        cleanup();
    }, { once: true });

    if (new URLSearchParams(window.location.search).has("debug")) {
        window.__home3d = { renderer: renderer, scene: scene, camera: camera };
    }
}

function buildGlow() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(0, 209, 90, .3)");
    gradient.addColorStop(0.45, "rgba(0, 209, 90, .08)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texture,
        color: 0xb6ffd2,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
    }));
    sprite.position.set(0, 0, -1.6);
    sprite.scale.set(6, 6, 1);
    return sprite;
}

function buildEnvironment(renderer, scene) {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x1b232c);

    const room = new THREE.Mesh(
        new THREE.BoxGeometry(14, 10, 14),
        new THREE.MeshBasicMaterial({ color: 0x030504, side: THREE.BackSide })
    );
    envScene.add(room);

    const panels = [];
    function panel(color, position, scale) {
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1),
            new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide })
        );
        mesh.position.set(position[0], position[1], position[2]);
        mesh.scale.set(scale[0], scale[1], 1);
        mesh.lookAt(0, 0, 0);
        envScene.add(mesh);
        panels.push(mesh);
    }

    panel(0xffffff, [0, 4, -4], [7, 2.2]);
    panel(ACCENT, [-4.5, -0.5, -2.5], [2.5, 5]);
    panel(0x9fb4ff, [4.5, 1, -3], [2.2, 4]);
    panel(ACCENT, [0, -4, -1], [4, 1.2]);
    panel(0xdce6f2, [0, 0, 6], [5, 3]);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const target = pmrem.fromScene(envScene, 0.045);
    scene.environment = target.texture;
    pmrem.dispose();

    room.geometry.dispose();
    room.material.dispose();
    panels.forEach(function (mesh) {
        mesh.geometry.dispose();
        mesh.material.dispose();
    });

    return target.texture;
}

function buildCore(tier) {
    const group = new THREE.Group();
    const uniforms = { time: { value: 0 } };
    const material = new THREE.MeshStandardMaterial({
        color: 0x2a333d,
        metalness: 0.82,
        roughness: 0.38,
        envMapIntensity: 1.9
    });

    material.onBeforeCompile = function (shader) {
        shader.uniforms.uTime = uniforms.time;
        shader.vertexShader = "uniform float uTime;\n" + NOISE + shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n" +
            "float svN = svNoise(position * 1.4 + vec3(0.0, uTime * 0.35, 0.0));\n" +
            "transformed += objectNormal * (svN - 0.5) * 0.34;"
        );
    };

    const blob = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.25, tier === "high" ? 24 : 10),
        material
    );
    group.add(blob);

    const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.25, 1),
        new THREE.MeshBasicMaterial({
            color: ACCENT,
            wireframe: true,
            transparent: true,
            opacity: 0.055,
            toneMapped: false
        })
    );
    shell.scale.setScalar(1.36);
    group.add(shell);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.78, 0.005, 6, 220),
        new THREE.MeshBasicMaterial({
            color: ACCENT,
            transparent: true,
            opacity: 0.42,
            toneMapped: false
        })
    );
    ring.rotation.set(1.35, 0, 0.3);
    group.add(ring);

    return { group: group, shell: shell, ring: ring, uniforms: uniforms };
}

function buildDust(count) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const dust = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
            size: 0.02,
            color: 0xc9d4ff,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.5,
            depthWrite: false
        })
    );
    dust.frustumCulled = false;
    return dust;
}
