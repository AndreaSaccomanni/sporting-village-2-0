import * as THREE from "./three.module.min.js";

/* Sporting Village 2.0 — the home universe.
   One procedural scene behind the page: a luminous core, eight course planets,
   orbit lines, a star field and near-camera dust. Decorative only; the HTML
   carries every course, link and label. Native scroll moves the camera. */

const BG = 0x070a08;
const ACCENT = 0x00d15a;
const ACCENT_BRIGHT = 0x53f58d;

/* Tints stay inside the brand green ramp: hue and chroma shift, never rainbow. */
const COURSES = [
    { slug: "danza-aerea", name: "Danza aerea", color: 0x53f58d, radius: 0.42, a: 2.25, b: 1.85, tilt: 0.30, phase: 0.25, speed: 0.120, ring: 0.50, moon: true },
    { slug: "calisthenics", name: "Calisthenics", color: 0x00e066, radius: 0.50, a: 2.95, b: 2.45, tilt: -0.38, phase: 1.85, speed: 0.100, ring: -0.42, moon: false },
    { slug: "yoga", name: "Yoga", color: 0xa9f7c8, radius: 0.40, a: 3.55, b: 3.00, tilt: 0.18, phase: 3.60, speed: 0.085, ring: 0.70, moon: true },
    { slug: "posturale", name: "Posturale", color: 0x3fd694, radius: 0.36, a: 3.00, b: 2.70, tilt: 0.52, phase: 5.00, speed: 0.095, ring: -0.60, moon: false },
    { slug: "funzionale", name: "Funzionale", color: 0x0a9d5a, radius: 0.54, a: 4.05, b: 3.35, tilt: -0.22, phase: 2.70, speed: 0.075, ring: 0.44, moon: false },
    { slug: "pilates", name: "Pilates", color: 0x8ef0b4, radius: 0.38, a: 3.75, b: 3.20, tilt: -0.50, phase: 4.40, speed: 0.080, ring: -0.50, moon: true },
    { slug: "boxe", name: "Boxe", color: 0x0d5c38, radius: 0.46, a: 4.55, b: 3.80, tilt: 0.36, phase: 0.95, speed: 0.065, ring: 0.24, moon: false },
    { slug: "zumba", name: "Zumba", color: 0x2ee873, radius: 0.48, a: 4.25, b: 3.55, tilt: -0.14, phase: 5.80, speed: 0.070, ring: 0.62, moon: true }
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

const CORONA_VERTEX = /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
    }
`;

const CORONA_FRAGMENT = /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
        float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.6);
        vec3 color = mix(vec3(0.0, 0.72, 0.30), vec3(0.60, 1.0, 0.74), rim);
        gl_FragColor = vec4(color, rim * 0.92);
    }
`;

const PARTICLE_VERTEX = /* glsl */ `
    attribute float aSize;
    attribute vec3 aColor;
    uniform float uPixelRatio;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPixelRatio * (24.0 / max(-mv.z, 1.0));
        vColor = aColor;
        vAlpha = smoothstep(70.0, 10.0, -mv.z);
    }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
        vec2 d = gl_PointCoord - 0.5;
        float disc = smoothstep(0.5, 0.05, length(d));
        if (disc < 0.01) discard;
        gl_FragColor = vec4(vColor, disc * vAlpha * 0.85);
    }
`;

const clamp = THREE.MathUtils.clamp;

function badgeInk(color) {
    const channels = [(color >> 16) & 255, (color >> 8) & 255, color & 255].map(function (value) {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    return luminance > 0.42 ? "var(--green-ink)" : "var(--green-bright)";
}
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

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return "static";

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const memory = navigator.deviceMemory ?? 8;
    const cores = navigator.hardwareConcurrency ?? 8;
    return coarse || visibleWidth() <= 900 || memory <= 4 || cores <= 4 ? "low" : "high";
}

function visibleWidth() {
    return document.documentElement.clientWidth || window.innerWidth;
}

function init(container) {
    const tier = detectTier();
    if (tier === "poster") {
        container.classList.add("is-fallback");
        return;
    }

    const reduceMotion = tier === "static";
    const lowTier = tier === "low";
    const canvas = document.createElement("canvas");
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: false,
            antialias: !lowTier,
            powerPreference: lowTier ? "low-power" : "high-performance",
            stencil: false
        });
    } catch (error) {
        container.classList.add("is-fallback");
        return;
    }

    if (renderer.capabilities.isWebGL2 === false) {
        renderer.dispose();
        container.classList.add("is-fallback");
        return;
    }

    const maxDpr = lowTier ? 1.5 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setClearColor(BG, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = false;

    canvas.className = "gym-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.transition = "none";
    container.prepend(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 26, 58);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.08, 160);
    const envTexture = lowTier ? null : buildEnvironment(renderer, scene);

    scene.add(new THREE.AmbientLight(0xc6ecd8, lowTier ? 1.05 : 0.42));

    const keyLight = new THREE.DirectionalLight(0xf2fff7, 2.5);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(ACCENT_BRIGHT, 1.7);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const edgeLight = new THREE.DirectionalLight(0xd8fff0, 1.2);
    edgeLight.position.set(-3, 6, -6);
    if (!lowTier) scene.add(edgeLight);

    const coreLight = new THREE.PointLight(ACCENT_BRIGHT, 28, 14, 2);
    coreLight.position.set(0, 0, 0.4);
    scene.add(coreLight);

    const system = new THREE.Group();
    scene.add(system);

    const core = buildCore(lowTier);
    system.add(core.group);

    const particles = buildParticles(lowTier ? 96 : 1200, lowTier);
    scene.add(particles.stars.group);
    scene.add(particles.dust.group);

    const nebulas = buildNebulas(lowTier ? 0 : 3);
    scene.add(nebulas.group);

    const planets = COURSES.map(function (course, index) {
        return buildPlanet(course, index, lowTier, system);
    });
    const pickTargets = planets.map(function (planet) { return planet.hit; });
    pickTargets.push(core.hit);

    const labelsRoot = document.querySelector("[data-planet-labels]");
    const labels = labelsRoot ? buildLabels(labelsRoot, planets) : [];

    const badgesRoot = document.querySelector("[data-planet-badges]");
    const badges = [];
    if (badgesRoot) {
        badgesRoot.textContent = "";
        planets.forEach(function (planet, index) {
            const el = document.createElement("span");
            el.className = "planet-badge";
            el.textContent = String(index + 1).padStart(2, "0");
            el.style.setProperty("--badge-ink", badgeInk(COURSES[index].color));
            badgesRoot.append(el);
            badges.push({ el: el, planet: planet });
        });
    }

    const cardsBySlug = new Map();
    document.querySelectorAll(".course-card[data-course]").forEach(function (card) {
        cardsBySlug.set(card.getAttribute("data-course"), card);
    });

    const legendList = document.querySelector("[data-universe-legend]");
    if (legendList) {
        legendList.textContent = "";
        COURSES.forEach(function (course, index) {
            const li = document.createElement("li");
            const link = document.createElement("a");
            link.href = "corso-" + course.slug + ".html";
            const number = document.createElement("span");
            number.className = "universe-legend-index";
            number.textContent = String(index + 1).padStart(2, "0");
            const dot = document.createElement("span");
            dot.className = "universe-legend-dot";
            dot.style.setProperty("--dot-color", "#" + course.color.toString(16).padStart(6, "0"));
            const name = document.createElement("span");
            name.textContent = course.name;
            link.append(number, dot, name);
            li.append(link);
            legendList.append(li);
        });
    }

    const grab = document.querySelector("[data-core-grab]");
    const section = document.getElementById("home-3d");
    const heroSection = document.querySelector(".hero");
    const heroEyebrow = document.querySelector(".hero-eyebrow");
    const heroLead = document.querySelector(".hero-lead");
    const heroActions = document.querySelector(".hero-actions");
    const heroNote = document.querySelector(".hero-note");
    const heroTitleMark = document.querySelector(".hero-title-mark");
    const heroStats = document.querySelector(".hero-stats");
    const heroScroll = document.querySelector(".hero-scroll");
    const header = document.querySelector(".site-header");
    const sectionHead = document.querySelector("#home-3d .home-3d-head");
    const sectionMeta = document.querySelector("#home-3d .home-3d-meta");
    const universePanel = document.querySelector(".universe-panel");
    const universeCue = document.querySelector(".universe-cue");
    const staticMasks = [];
    const textMasks = [];

    const raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0;
    const pointerNdc = new THREE.Vector2(2, 2);
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, inside: false };
    const projected = new THREE.Vector3();
    const coreWorld = new THREE.Vector3();
    const coreScale = new THREE.Vector3();
    const toPlanet = new THREE.Vector3();
    const cameraDir = new THREE.Vector3();
    const plannedPosition = new THREE.Vector3();
    const plannedLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0, 0, 0);

    const state = {
        width: 0,
        height: 0,
        chapterTop: 0,
        chapterBottom: 0,
        coursesTop: 0,
        coursesBottom: 0,
        heroHeight: 1,
        headerBottom: 0,
        dpr: 0,
        progress: 0,
        reveal: 0,
        keys: [],
        lastTime: 0
    };

    let raf = 0;
    let running = false;
    let destroyed = false;
    let started = false;
    let hoverSlug = null;
    let cardSlug = null;
    let hovering = false;
    let spin = 0;
    let spinTarget = 0;
    let spinVelocity = 0;
    let autoSpin = lowTier ? 2.64 : 0;
    let suppressClickUntil = 0;
    let firstFrame = true;
    let booted = false;

    const reduceCheck = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceNow = reduceMotion || reduceCheck.matches;

    reduceCheck.addEventListener?.("change", function (event) {
        if (event.matches !== reduceNow) {
            reduceNow = event.matches;
            applyHover(true);
            if (reduceNow) {
                stop();
                renderFrame(0, true);
            } else {
                start();
            }
        }
    });

    function buildCameraKeys() {
        const vh = window.innerHeight || 800;
        const top = state.chapterTop || vh;
        const bottom = Math.max(top + vh * 0.4, state.chapterBottom || top + vh * 0.4);
        const approach = Math.max(vh * 0.5, top - vh * 1.05);
        const exit = bottom + vh * 0.85;
        return [
            { at: 0, pos: [0, 0.5, 10.5], look: [0, 0, 0] },
            { at: approach, pos: [0.8, 0.9, 13.4], look: [0, 0.05, 0] },
            { at: top + (bottom - top) * 0.22, pos: [2.2, 0.9, 10.8], look: [0, 0.1, 0] },
            { at: top + (bottom - top) * 0.64, pos: [-1.2, 0.6, 7.8], look: [0, 0.05, 0] },
            { at: bottom, pos: [-3.4, 1.4, 10.6], look: [0, 0.1, 0] },
            { at: exit, pos: [0, 1.6, 20], look: [0, 0.2, 0] }
        ];
    }

    function measure() {
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        state.width = width;
        state.height = height;
        state.heroHeight = Math.max(1, heroSection?.offsetHeight || window.innerHeight);
        state.headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;

        if (section) {
            const rect = section.getBoundingClientRect();
            const y = window.scrollY || window.pageYOffset || 0;
            state.chapterTop = rect.top + y;
            state.chapterBottom = rect.bottom + y;
        } else {
            state.chapterTop = window.innerHeight;
            state.chapterBottom = window.innerHeight * 1.6;
        }
        const courses = document.querySelector("#corsi");
        state.coursesTop = courses ? courses.offsetTop : Infinity;
        state.coursesBottom = courses ? courses.offsetTop + courses.offsetHeight : state.chapterBottom + height;
        state.keys = buildCameraKeys();
        refreshMasks();
        resizeLabels();
        updateLegendState();

        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        if (width && height) {
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.fov = camera.aspect < 0.9 ? 46 : 38;
            if (dpr !== state.dpr) {
                state.dpr = dpr;
                renderer.setPixelRatio(dpr);
                particles.material.uniforms.uPixelRatio.value = dpr;
            }
            camera.updateProjectionMatrix();
        }
        system.scale.setScalar(camera.aspect < 0.9 ? 0.58 : 1);

        if ((reduceNow || !running) && booted) {
            renderFrame(0, true);
        }
    }

    function smooth(t) {
        const x = clamp(t, 0, 1);
        return x * x * (3 - 2 * x);
    }

    function sampleKeys(scrollY) {
        const keys = state.keys;
        let index = 0;
        while (index < keys.length - 2 && scrollY > keys[index + 1].at) index += 1;
        const a = keys[index];
        const b = keys[index + 1];
        const span = Math.max(1, b.at - a.at);
        const t = smooth((scrollY - a.at) / span);
        plannedPosition.set(
            a.pos[0] + (b.pos[0] - a.pos[0]) * t,
            a.pos[1] + (b.pos[1] - a.pos[1]) * t,
            a.pos[2] + (b.pos[2] - a.pos[2]) * t
        );
        plannedLook.set(
            a.look[0] + (b.look[0] - a.look[0]) * t,
            a.look[1] + (b.look[1] - a.look[1]) * t,
            a.look[2] + (b.look[2] - a.look[2]) * t
        );

        if (camera.aspect < 0.9) {
            plannedLook.x *= 0.35;
            plannedLook.y *= 0.6;
        }
    }

    function frameCamera(dt, immediate) {
        const scrollY = reduceNow ? 0 : (window.scrollY || window.pageYOffset || 0);
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        state.progress = reduceNow ? 0 : clamp(scrollY / maxScroll, 0, 1);
        const heroH = state.heroHeight || window.innerHeight;
        state.reveal = reduceNow ? 1 : smooth(clamp((scrollY - heroH * 0.04) / (heroH * 0.96), 0, 1));
        sampleKeys(scrollY);

        const spread = camera.aspect < 0.9 ? 1.28 : clamp(1.16 / camera.aspect, 1, 1.45);
        plannedPosition.sub(plannedLook).multiplyScalar(spread).add(plannedLook);

        pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 4, dt);
        pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 4, dt);
        plannedPosition.x += pointer.x * (hovering ? 0.42 : 0.24);
        plannedPosition.y += pointer.y * (hovering ? 0.28 : 0.16);

        if (camera.aspect < 0.9) {
            const minDistance = 3.15 / (Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * Math.max(0.35, camera.aspect));
            const dx = plannedPosition.x - plannedLook.x;
            const dy = plannedPosition.y - plannedLook.y;
            const dz = plannedPosition.z - plannedLook.z;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (distance > 0.001 && distance < minDistance) {
                const scale = minDistance / distance;
                plannedPosition.set(
                    plannedLook.x + dx * scale,
                    plannedLook.y + dy * scale,
                    plannedLook.z + dz * scale
                );
            }
        }

        if (immediate || firstFrame) {
            camera.position.copy(plannedPosition);
            currentLook.copy(plannedLook);
        } else {
            const k = 1 - Math.exp(-4.2 * dt);
            camera.position.lerp(plannedPosition, k);
            currentLook.lerp(plannedLook, k);
        }
        camera.lookAt(currentLook);
    }

    function renderFrame(dt, immediate) {
        if (destroyed) return;
        frameCamera(dt, immediate);

        if (!reduceNow) {
            autoSpin += dt * 0.032;
            spinVelocity *= Math.exp(-1.8 * dt);
            spinTarget += spinVelocity * dt;
            spin = THREE.MathUtils.damp(spin, spinTarget, 6, dt);
        }
        system.rotation.y = autoSpin + spin;
        system.rotation.x = THREE.MathUtils.damp(system.rotation.x, state.progress * 0.16 - 0.06, 1.5, dt);
        core.update(dt, reduceNow);
        planets.forEach(function (planet, index) {
            const local = smooth(clamp((state.reveal - index * 0.035) / 0.72, 0, 1));
            planet.reveal = state.reveal <= 0 ? 0 : local;
            planet.update(dt, reduceNow);
        });
        particles.update(camera, dt, reduceNow);
        nebulas.update(dt, reduceNow);

        if (hovering || pointer.inside) updateHover();
        applyHover(immediate || reduceNow);

        camera.updateMatrixWorld();
        scene.updateMatrixWorld();
        canvas.style.opacity = String(reduceNow ? 1 : 0.16 + 0.84 * state.reveal);
        renderer.render(scene, camera);
        updateLabels();
        updateBadges();
        firstFrame = false;
    }

    function pick(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        if (!hits.length) return null;
        const hit = hits[0].object;
        return hit.userData.slug || null;
    }

    function updateHover() {
        if (!inUniverse()) {
            if (hoverSlug !== null) {
                hoverSlug = null;
                applyHover(true);
            }
            return;
        }
        if (!pointer.inside) {
            if (hoverSlug !== null) {
                hoverSlug = null;
                applyHover(false);
            }
            return;
        }
        const slug = pick(pointer.clientX ?? pointer.x * state.width, pointer.clientY ?? pointer.y * state.height);
        if (slug !== hoverSlug) {
            hoverSlug = slug;
            applyHover(false);
        }
    }

    function activeSlug() {
        return hoverSlug || cardSlug;
    }

    function applyHover(immediate) {
        const active = activeSlug();
        planets.forEach(function (planet) {
            const on = planet.slug === active;
            planet.setActive(on, immediate);
        });
        labels.forEach(function (label) {
            label.el.classList.toggle("is-active", label.slug === active);
        });
        if (labelsRoot) labelsRoot.classList.toggle("has-active", Boolean(active));
    }

    function updateLabels() {
        if (!labelsRoot || !labels.length || destroyed) return;
        if (container.classList.contains("is-fallback")) {
            if (labelsRoot.style.display !== "none") labelsRoot.style.display = "none";
            return;
        }
        if (labelsRoot.style.display === "none") labelsRoot.style.display = "";

        const width = window.innerWidth;
        const height = window.innerHeight;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const hide = scrollY > state.chapterBottom + height * 0.6;
        const headerBottom = state.headerBottom;

        camera.getWorldDirection(cameraDir);

        const active = activeSlug();
        if (!inUniverse() || !active) {
            labels.forEach(hideLabel);
            labelsRoot.classList.remove("has-active");
            return;
        }
        const placedRects = [];
        const ordered = labels.filter(function (label) { return label.slug === active; });

        ordered.forEach(function (label) {
            if (hide) {
                hideLabel(label);
                return;
            }
            label.anchor.getWorldPosition(projected);
            toPlanet.subVectors(projected, camera.position);
            if (toPlanet.dot(cameraDir) <= 0.15) {
                hideLabel(label);
                return;
            }
            projected.project(camera);
            if (projected.z < -1 || projected.z > 1) {
                hideLabel(label);
                return;
            }
            const x = (projected.x * 0.5 + 0.5) * width;
            const y = (-projected.y * 0.5 + 0.5) * height;
            if (x < 10 || x > width - 10 || y < 8 || y > height - 10) {
                hideLabel(label);
                return;
            }

            const isLeft = x > width - 176;
            const labelWidth = label.width || 124;
            const isActive = label.slug === active;
            const shift = labelWidth + 16;
            const candidates = [
                [0, 0], [0, -26], [0, 26], [0, -50], [0, 50], [0, -78], [0, 78], [0, -110], [0, 110],
                [-shift, 0], [shift, 0], [-shift, -26], [shift, -26], [-shift, 26], [shift, 26]
            ];
            let placedX = null;
            let placedY = null;

            for (let o = 0; o < candidates.length; o += 1) {
                const dx = candidates[o][0];
                const dy = candidates[o][1];
                const labelLeft = (isLeft ? x - labelWidth : x) + dx;
                const labelRight = labelLeft + labelWidth;
                const top = y + dy - 14;
                const bottom = y + dy + 14;
                if (labelLeft < 8 || labelRight > width - 8) continue;
                if (top < headerBottom + 6 || bottom > height - 4) continue;

                let blocked = false;
                for (let index = 0; index < staticMasks.length; index += 1) {
                    const mask = staticMasks[index];
                    const maskTop = mask.top - scrollY;
                    const maskBottom = mask.bottom - scrollY;
                    if (maskBottom < 0 || maskTop > height) continue;
                    if (labelRight > mask.left - 6 && labelLeft < mask.right + 6 && bottom > maskTop - 6 && top < maskBottom + 6) {
                        blocked = true;
                        break;
                    }
                }
                if (!blocked) {
                    for (let index = 0; index < placedRects.length; index += 1) {
                        const rect = placedRects[index];
                        if (labelRight > rect.left - 8 && labelLeft < rect.right + 8 && bottom > rect.top - 8 && top < rect.bottom + 8) {
                            blocked = true;
                            break;
                        }
                    }
                }
                if (!blocked) {
                    placedX = x + dx;
                    placedY = y + dy;
                    placedRects.push({ left: labelLeft, right: labelRight, top: top, bottom: bottom });
                    break;
                }
            }

            if (placedY === null) {
                if (!isActive) {
                    hideLabel(label);
                    return;
                }
                placedX = x;
                placedY = y;
            }

            label.el.classList.toggle("is-left", isLeft);
            const transform = "translate3d(" + placedX.toFixed(1) + "px," + placedY.toFixed(1) + "px,0)" + (isLeft ? " translateX(-100%)" : "");
            if (label.transform !== transform) {
                label.transform = transform;
                label.el.style.transform = transform;
            }
            label.el.classList.add("is-visible");
        });
    }

    function hideLabel(label) {
        if (!label.el.classList.contains("is-visible")) return;
        label.el.classList.remove("is-visible");
    }

    function hideBadge(badge) {
        if (!badge.el.classList.contains("is-visible")) return;
        badge.el.classList.remove("is-visible");
    }

    function updateBadges() {
        if (!badgesRoot || !badges.length) return;
        if (window.innerWidth > 720 || !inUniverse() || !stageClear()) {
            badges.forEach(hideBadge);
            return;
        }
        const width = window.innerWidth;
        const height = window.innerHeight;
        const headerBottom = state.headerBottom;
        camera.getWorldDirection(cameraDir);

        core.group.getWorldPosition(coreWorld);
        core.group.getWorldScale(coreScale);
        const coreDistance = camera.position.distanceTo(coreWorld);
        const coreRadius = 1.48 * Math.max(coreScale.x, coreScale.y, coreScale.z);
        const coreScreenRadius = coreRadius / (coreDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))) * (height * 0.5);
        coreWorld.project(camera);
        const coreScreenX = (coreWorld.x * 0.5 + 0.5) * width;
        const coreScreenY = (-coreWorld.y * 0.5 + 0.5) * height;

        badges.forEach(function (badge) {
            const planet = badge.planet;
            planet.anchor.getWorldPosition(projected);
            toPlanet.subVectors(projected, camera.position);
            const planetDistance = toPlanet.length();
            if (toPlanet.dot(cameraDir) <= 0.15) {
                hideBadge(badge);
                return;
            }
            projected.project(camera);
            if (projected.z < -1 || projected.z > 1) {
                hideBadge(badge);
                return;
            }
            const x = (projected.x * 0.5 + 0.5) * width;
            const y = (-projected.y * 0.5 + 0.5) * height;
            if (x < 8 || x > width - 8 || y < headerBottom + 6 || y > height - 8) {
                hideBadge(badge);
                return;
            }
            const behindCore = planetDistance > coreDistance &&
                Math.hypot(x - coreScreenX, y - coreScreenY) < coreScreenRadius * 1.05;
            if (behindCore) {
                hideBadge(badge);
                return;
            }
            badge.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
            badge.el.classList.add("is-visible");
        });
    }

    function refreshMasks() {
        staticMasks.length = 0;
        textMasks.length = 0;
        const scrollY = window.scrollY || window.pageYOffset || 0;

        function addRect(rect, isText) {
            if (rect.width <= 1 || rect.height <= 1) return;
            const mask = {
                left: rect.left,
                right: rect.right,
                top: rect.top + scrollY,
                bottom: rect.bottom + scrollY
            };
            staticMasks.push(mask);
            if (isText) textMasks.push(mask);
        }

        [universePanel, universeCue, heroStats, heroScroll, sectionHead, sectionMeta, heroTitleMark, grab]
            .forEach(function (element) {
                if (!element) return;
                addRect(element.getBoundingClientRect(), false);
            });

        [heroEyebrow, heroLead, heroActions, heroNote].forEach(function (element) {
            if (!element) return;
            addRect(element.getBoundingClientRect(), true);
        });

        document.querySelectorAll(".hero-title .title-line > span").forEach(function (line) {
            const range = document.createRange();
            range.selectNodeContents(line);
            const rects = range.getClientRects();
            for (let index = 0; index < rects.length; index += 1) addRect(rects[index], true);
        });

        document.querySelectorAll("main > .marquee, main > section:not(.hero):not(#home-3d), .site-footer")
            .forEach(function (element) {
                addRect(element.getBoundingClientRect(), false);
            });
    }

    function overText(clientX, clientY) {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const y = clientY + scrollY;
        for (let index = 0; index < textMasks.length; index += 1) {
            const mask = textMasks[index];
            if (clientX >= mask.left && clientX <= mask.right && y >= mask.top && y <= mask.bottom) return true;
        }
        return false;
    }

    function resizeLabels() {
        labels.forEach(function (label) {
            label.width = label.el.offsetWidth || 124;
        });
    }

    function onResize() {
        measure();
        resizeLabels();
        if (reduceNow) updateLabels();
    }

    function onPointerMove(event) {
        if (event.pointerType === "touch") return;
        pointer.targetX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        pointer.targetY = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
        pointer.clientX = event.clientX;
        pointer.clientY = event.clientY;
        pointer.inside = true;
        hovering = true;
        if (reduceNow) {
            updateHover();
            if (running) return;
            renderFrame(0, true);
        }
    }

    function onPointerLeave() {
        pointer.inside = false;
        hovering = false;
        if (hoverSlug !== null) {
            hoverSlug = null;
            applyHover(true);
            if (reduceNow) renderFrame(0, true);
        }
    }

    function onWindowClick(event) {
        if (!inUniverse()) return;
        if (event.defaultPrevented || event.button !== 0) return;
        if (performance.now() < suppressClickUntil) {
            suppressClickUntil = 0;
            return;
        }
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        if (target.closest("a, button, input, select, textarea, summary, label")) return;
        if (target.closest(".site-header, .site-footer, .mobile-panel, .universe-panel, .universe-cue, .hero-stats, .section-shell, .home-3d-head, .home-3d-meta, .core-grab, .planet-labels, .marquee")) return;
        const sceneSection = target.closest(".hero, .home-3d");
        if (!sceneSection) return;
        if (overText(event.clientX, event.clientY)) return;

        const slug = pick(event.clientX, event.clientY);
        if (!slug) return;

        event.preventDefault();
        const card = cardsBySlug.get(slug);
        if (card) {
            document.documentElement.style.setProperty("--exit-origin", event.clientX.toFixed(1) + "px " + event.clientY.toFixed(1) + "px");
            card.click();
        } else {
            window.location.href = "corso-" + slug + ".html";
        }
    }

    function onVisibilityChange() {
        if (document.hidden) stop();
        else if (sceneRelevant()) start();
    }

    function sceneRelevant() {
        if (reduceNow) return false;
        const y = window.scrollY || window.pageYOffset || 0;
        if (y < (state.heroHeight || window.innerHeight) * 0.35) return false;
        return y < (state.coursesBottom || state.chapterBottom) + window.innerHeight * 0.2;
    }

    /* Planets are interactive only once the universe is revealed and until
       the course grid starts. The animation itself keeps running. */
    function inUniverse() {
        if (state.reveal < 0.55) return false;
        const y = window.scrollY || window.pageYOffset || 0;
        if (y < (state.heroHeight || window.innerHeight) * 0.9) return false;
        return y < state.chapterBottom - window.innerHeight * 0.12;
    }

    function stageClear() {
        const y = window.scrollY || window.pageYOffset || 0;
        return (state.coursesTop || Infinity) - y > window.innerHeight * 0.55;
    }

    function updateLegendState() {
        if (!section) return;
        const y = window.scrollY || window.pageYOffset || 0;
        const show = y > (state.heroHeight || window.innerHeight) * 0.9 &&
            y < state.chapterBottom - window.innerHeight * 0.12 &&
            stageClear();
        section.classList.toggle("is-legend-visible", show);
    }

    function onScroll() {
        if (destroyed) return;
        updateLegendState();
        if (reduceNow) {
            labels.forEach(function (label) {
                if ((window.scrollY || 0) > state.heroHeight * 0.15) label.el.classList.remove("is-visible");
            });
            return;
        }
        if (!inUniverse()) {
            hoverSlug = null;
            cardSlug = null;
            applyHover(true);
        }
        if (sceneRelevant()) {
            if (!running && !document.hidden) start();
        } else {
            stop();
        }
    }

    function onContextLost(event) {
        event.preventDefault();
        stop();
        labelsRoot?.classList.add("is-off");
        container.classList.add("is-fallback");
        container.classList.remove("has-webgl", "is-ready");
    }

    function onContextRestored() {
        if (destroyed) return;
        container.classList.remove("is-fallback");
        labelsRoot?.classList.remove("is-off");
        measure();
        if (!reduceNow) start();
    }

    let lastPaint = 0;

    function frame(now) {
        if (!running || destroyed) return;
        const dt = Math.min(Math.max((now - state.lastTime) / 1000, 0), 1 / 30);
        state.lastTime = now;
        /* While the page is zooming out to navigate, stop drawing so the
           transition and the next page get the main thread. */
        if (document.documentElement.classList.contains("is-leaving")) {
            raf = window.requestAnimationFrame(frame);
            return;
        }
        /* Phones render the universe at 30 fps: smoother than a saturated GPU. */
        if (lowTier && now - lastPaint < 32) {
            raf = window.requestAnimationFrame(frame);
            return;
        }
        lastPaint = now;
        renderFrame(dt, false);
        raf = window.requestAnimationFrame(frame);
    }

    function start() {
        if (running || destroyed || reduceNow) return;
        running = true;
        state.lastTime = performance.now();
        raf = window.requestAnimationFrame(frame);
    }

    function stop() {
        running = false;
        window.cancelAnimationFrame(raf);
    }

    /* ---------- drag: rotate the whole system with inertia ---------- */

    let dragging = false;
    let dragPointerId = null;
    let dragLastX = 0;
    let dragLastTime = 0;

    function onGrabDown(event) {
        if (reduceNow || !inUniverse()) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        dragging = true;
        dragPointerId = event.pointerId;
        dragLastX = event.clientX;
        dragLastTime = performance.now();
        spinVelocity = 0;
        grab.classList.add("is-dragging");
        if (grab.setPointerCapture) {
            try { grab.setPointerCapture(event.pointerId); } catch (error) {}
        }
    }

    function onGrabMove(event) {
        if (!dragging || event.pointerId !== dragPointerId) return;
        const now = performance.now();
        const delta = event.clientX - dragLastX;
        const elapsed = Math.max(now - dragLastTime, 8) / 1000;
        dragLastX = event.clientX;
        dragLastTime = now;
        spinTarget += delta * 0.007;
        spinVelocity = clamp((delta / elapsed) * 0.007, -2.4, 2.4);
        suppressClickUntil = now + 240;
    }

    function endDrag(event) {
        if (!dragging) return;
        if (event && event.pointerId !== undefined && event.pointerId !== dragPointerId) return;
        dragging = false;
        grab.classList.remove("is-dragging");
        if (dragPointerId !== null && grab.releasePointerCapture) {
            try { grab.releasePointerCapture(dragPointerId); } catch (error) {}
        }
        dragPointerId = null;
        suppressClickUntil = performance.now() + 240;
        if (reduceNow) renderFrame(0, true);
    }

    /* ---------- horizontal scroll / swipe: rotate the orbit ---------- */

    let orbitPointerId = null;
    let orbitLastX = 0;
    let orbitLastY = 0;
    let orbitLastTime = 0;
    let orbitMoved = 0;

    function horizontalAllowed(target) {
        return !(target instanceof Element && target.closest("a, button, [data-core-grab]"));
    }

    function onOrbitDown(event) {
        if (reduceNow || !inUniverse() || !horizontalAllowed(event.target)) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        orbitPointerId = event.pointerId;
        orbitLastX = event.clientX;
        orbitLastY = event.clientY;
        orbitLastTime = performance.now();
        orbitMoved = 0;
        if (section.setPointerCapture) {
            try { section.setPointerCapture(event.pointerId); } catch (error) {}
        }
    }

    function onOrbitMove(event) {
        if (orbitPointerId === null || event.pointerId !== orbitPointerId) return;
        const dx = event.clientX - orbitLastX;
        const dy = event.clientY - orbitLastY;
        if (Math.abs(dx) > Math.abs(dy) + 1) {
            const now = performance.now();
            const elapsed = Math.max(now - orbitLastTime, 8) / 1000;
            spinTarget += dx * 0.006;
            spinVelocity = clamp((dx / elapsed) * 0.006, -2.2, 2.2);
            orbitMoved += Math.abs(dx);
            suppressClickUntil = now + 220;
            orbitLastX = event.clientX;
            orbitLastY = event.clientY;
            orbitLastTime = now;
        } else if (Math.abs(dy) > 8 && Math.abs(dx) < 4) {
            orbitPointerId = null;
            orbitMoved = 0;
        }
    }

    function endOrbitDrag(event) {
        if (orbitPointerId === null || (event && event.pointerId !== orbitPointerId)) return;
        if (orbitMoved > 8) suppressClickUntil = performance.now() + 220;
        if (section.releasePointerCapture) {
            try { section.releasePointerCapture(orbitPointerId); } catch (error) {}
        }
        orbitPointerId = null;
        orbitMoved = 0;
    }

    function onHorizontalWheel(event) {
        if (reduceNow || !inUniverse() || !horizontalAllowed(event.target)) return;
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) && !event.shiftKey) return;
        const delta = event.deltaX || event.deltaY;
        if (!delta) return;
        event.preventDefault();
        spinTarget += delta * 0.004;
        spinVelocity = clamp(delta * 0.014, -2.2, 2.2);
    }

    /* ---------- cards <-> planets ---------- */

    const cardHandlers = [];
    cardsBySlug.forEach(function (card, slug) {
        function enter() {
            if (!inUniverse()) return;
            cardSlug = slug;
            applyHover(reduceNow);
            if (reduceNow) renderFrame(0, true);
        }
        function leave() {
            if (cardSlug === slug) {
                cardSlug = null;
                applyHover(reduceNow);
                if (reduceNow) renderFrame(0, true);
            }
        }
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        card.addEventListener("focusin", enter);
        card.addEventListener("focusout", leave);
        cardHandlers.push({ card: card, enter: enter, leave: leave });
    });

    /* ---------- listeners + first frame ---------- */

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("click", onWindowClick);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);
    if (grab) {
        grab.addEventListener("pointerdown", onGrabDown);
        grab.addEventListener("pointermove", onGrabMove);
        grab.addEventListener("pointerup", endDrag);
        grab.addEventListener("pointercancel", endDrag);
    }
    if (section) {
        section.addEventListener("pointerdown", onOrbitDown);
        section.addEventListener("pointermove", onOrbitMove);
        section.addEventListener("pointerup", endOrbitDrag);
        section.addEventListener("pointercancel", endOrbitDrag);
        section.addEventListener("wheel", onHorizontalWheel, { passive: false });
    }

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    resizeObserver.observe(document.body);

    function onPageHide(event) {
        if (event.persisted) return;
        cleanup();
    }

    window.addEventListener("pagehide", onPageHide);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            if (destroyed) return;
            refreshMasks();
            resizeLabels();
            updateLabels();
        });
    }

    let cleaned = false;
    function cleanup() {
        if (cleaned) return;
        cleaned = true;
        destroyed = true;
        stop();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pagehide", onPageHide);
        document.removeEventListener("click", onWindowClick);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        if (grab) {
            grab.removeEventListener("pointerdown", onGrabDown);
            grab.removeEventListener("pointermove", onGrabMove);
            grab.removeEventListener("pointerup", endDrag);
            grab.removeEventListener("pointercancel", endDrag);
        }
        if (section) {
            section.removeEventListener("pointerdown", onOrbitDown);
            section.removeEventListener("pointermove", onOrbitMove);
            section.removeEventListener("pointerup", endOrbitDrag);
            section.removeEventListener("pointercancel", endOrbitDrag);
            section.removeEventListener("wheel", onHorizontalWheel);
        }
        cardHandlers.forEach(function (handler) {
            handler.card.removeEventListener("pointerenter", handler.enter);
            handler.card.removeEventListener("pointerleave", handler.leave);
            handler.card.removeEventListener("focusin", handler.enter);
            handler.card.removeEventListener("focusout", handler.leave);
        });

        scene.traverse(function (object) {
            if (object.geometry) object.geometry.dispose();
            const material = object.material;
            if (!material) return;
            const list = Array.isArray(material) ? material : [material];
            list.forEach(disposeMaterial);
        });
        envTexture.dispose();
        renderer.dispose();
        try { renderer.forceContextLoss(); } catch (error) {}
        if (canvas.isConnected) canvas.remove();
        if (labelsRoot) {
            labelsRoot.classList.remove("has-active", "is-off");
            labels.forEach(function (label) { label.el.remove(); });
            labelsRoot.style.display = "";
        }
        if (badgesRoot) badgesRoot.textContent = "";
        if (legendList) legendList.textContent = "";
        container.classList.remove("has-webgl", "is-ready", "is-fallback");
        if (section) section.classList.remove("is-legend-visible");
        document.body.classList.remove("scene-hover");
    }

    const materialTextures = new Set();
    function disposeMaterial(material) {
        const maps = ["map", "alphaMap", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap", "envMap"];
        maps.forEach(function (key) {
            const texture = material[key];
            if (texture && !materialTextures.has(texture)) {
                materialTextures.add(texture);
                texture.dispose();
            }
        });
        material.dispose();
    }

    measure();
    resizeLabels();
    updateLegendState();
    renderFrame(0, true);
    booted = true;

    container.classList.remove("is-fallback");
    container.classList.add("has-webgl");

    if (new URLSearchParams(window.location.search).has("debug")) {
        window.__home3d = {
            renderer: renderer,
            scene: scene,
            camera: camera,
            planets: planets,
            project: function (slug) {
                const planet = planets.find(function (item) { return item.slug === slug; });
                if (!planet) return null;
                planet.anchor.getWorldPosition(projected);
                const distance = projected.distanceTo(camera.position);
                projected.project(camera);
                return {
                    x: (projected.x * 0.5 + 0.5) * window.innerWidth,
                    y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
                    visible: projected.z > -1 && projected.z < 1,
                    distance: distance,
                    slug: slug
                };
            },
            click: function (slug) {
                const point = this.project(slug);
                if (!point) return null;
                const element = document.elementFromPoint(point.x, point.y);
                element?.dispatchEvent(new MouseEvent("click", {
                    bubbles: true,
                    cancelable: true,
                    clientX: point.x,
                    clientY: point.y,
                    button: 0
                }));
                return point;
            }
        };
    }

    if (reduceNow) {
        container.classList.add("is-ready");
        updateLabels();
        return;
    }

    window.requestAnimationFrame(function () {
        if (destroyed) return;
        container.classList.add("is-ready");
        if (sceneRelevant()) start();
    });
}

/* ------------------------------------------------------------------ pieces */

function buildCore(lowTier) {
    const group = new THREE.Group();
    const uniforms = { time: { value: 0 } };
    const detail = lowTier ? 3 : 4;

    const material = new THREE.MeshStandardMaterial({
        color: 0x0d1a13,
        metalness: lowTier ? 0.4 : 0.9,
        roughness: lowTier ? 0.45 : 0.32,
        envMapIntensity: 1.7,
        emissive: 0x0f4a2a,
        emissiveIntensity: lowTier ? 1.8 : 1.1
    });

    material.onBeforeCompile = function (shader) {
        shader.uniforms.uTime = uniforms.time;
        shader.vertexShader = "uniform float uTime;\n" + NOISE + shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n" +
            "float svN = svNoise(position * 1.7 + vec3(0.0, uTime * 0.22, 0.0));\n" +
            "transformed += objectNormal * (svN - 0.5) * 0.12;"
        );
    };

    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, detail), material);
    blob.userData.slug = "";
    group.add(blob);

    const corona = new THREE.Mesh(
        new THREE.SphereGeometry(1.48, lowTier ? 24 : 48, lowTier ? 16 : 32),
        new THREE.ShaderMaterial({
            vertexShader: CORONA_VERTEX,
            fragmentShader: CORONA_FRAGMENT,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );
    corona.userData.slug = "";
    group.add(corona);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.78, 0.007, 4, lowTier ? 64 : 220),
        new THREE.MeshBasicMaterial({
            color: ACCENT,
            transparent: true,
            opacity: 0.52,
            toneMapped: false,
            depthWrite: false
        })
    );
    ring.rotation.set(1.32, 0.08, 0.28);
    group.add(ring);

    let outerRing = null;
    if (!lowTier) {
        outerRing = new THREE.Mesh(
            new THREE.TorusGeometry(2.18, 0.0045, 4, 180),
            new THREE.MeshBasicMaterial({
                color: ACCENT_BRIGHT,
                transparent: true,
                opacity: 0.2,
                toneMapped: false,
                depthWrite: false
            })
        );
        outerRing.rotation.set(1.18, -0.24, -0.16);
        group.add(outerRing);
    }

    const haloTexture = radialTexture([
        [0, "rgba(214, 255, 231, .95)"],
        [0.12, "rgba(83, 245, 141, .5)"],
        [0.36, "rgba(0, 209, 90, .16)"],
        [1, "rgba(0, 0, 0, 0)"]
    ], lowTier ? 128 : 256);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: haloTexture,
        color: 0xd8ffea,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
    }));
    halo.scale.set(lowTier ? 8.2 : 10.5, lowTier ? 8.2 : 10.5, 1);
    halo.position.set(0, 0, -0.4);
    group.add(halo);

    if (!lowTier) {
        const auraTexture = radialTexture([
            [0, "rgba(83, 245, 141, .3)"],
            [0.42, "rgba(0, 209, 90, .12)"],
            [1, "rgba(0, 0, 0, 0)"]
        ], 256);
        const aura = new THREE.Sprite(new THREE.SpriteMaterial({
            map: auraTexture,
            color: 0x53f58d,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false
        }));
        aura.scale.set(21, 21, 1);
        aura.position.set(0, 0, -1.2);
        group.add(aura);

        const flareTexture = radialTexture([
            [0, "rgba(255, 255, 255, .55)"],
            [0.18, "rgba(83, 245, 141, .28)"],
            [1, "rgba(0, 0, 0, 0)"]
        ], 128);
        const flare = new THREE.Sprite(new THREE.SpriteMaterial({
            map: flareTexture,
            color: 0xb8ffd2,
            transparent: true,
            opacity: 0.7,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false
        }));
        flare.scale.set(3.4, 3.4, 1);
        group.add(flare);
    }

    return {
        group: group,
        hit: blob,
        update: function (dt, still) {
            if (!still) {
                uniforms.time.value += dt;
                ring.rotation.z += dt * 0.05;
                if (outerRing) outerRing.rotation.z -= dt * 0.03;
                blob.rotation.y += dt * 0.08;
            }
        }
    };
}

function buildPlanet(course, index, lowTier, parent) {
    const orbit = new THREE.Group();
    orbit.rotation.x = course.tilt;
    orbit.rotation.y = index * 0.17;
    parent.add(orbit);

    const orbitPoints = [];
    const segments = lowTier ? 64 : 128;
    for (let step = 0; step < segments; step += 1) {
        const angle = (step / segments) * Math.PI * 2;
        orbitPoints.push(Math.cos(angle) * course.a, 0, Math.sin(angle) * course.b);
    }
    const orbitGeometry = new THREE.BufferGeometry();
    orbitGeometry.setAttribute("position", new THREE.Float32BufferAttribute(orbitPoints, 3));
    const orbitLine = new THREE.LineLoop(orbitGeometry, new THREE.LineBasicMaterial({
        color: course.color,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        toneMapped: false
    }));
    orbit.add(orbitLine);

    const holder = new THREE.Group();
    orbit.add(holder);

    const material = new THREE.MeshStandardMaterial({
        color: course.color,
        roughness: lowTier ? 0.55 : 0.38,
        metalness: lowTier ? 0.12 : 0.38,
        envMapIntensity: 1.25,
        emissive: course.color,
        emissiveIntensity: lowTier ? 0.65 : 0.42
    });
    const bodyRadius = course.radius * (lowTier ? 1.22 : 1);
    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(bodyRadius, lowTier ? 24 : 32, lowTier ? 18 : 24),
        material
    );
    sphere.userData.slug = course.slug;
    holder.add(sphere);

    let ringMaterial = null;
    if (!lowTier) {
        ringMaterial = new THREE.MeshBasicMaterial({
            color: course.color,
            transparent: true,
            opacity: 0.62,
            toneMapped: false,
            depthWrite: false
        });
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(bodyRadius * 1.9, Math.max(0.009, bodyRadius * 0.055), 5, 64),
            ringMaterial
        );
        ring.rotation.x = Math.PI / 2 + course.ring;
        ring.rotation.y = 0.4 + index * 0.12;
        holder.add(ring);
    }

    let moonPivot = null;
    let moon = null;
    if (course.moon && !lowTier) {
        moonPivot = new THREE.Group();
        holder.add(moonPivot);
        moon = new THREE.Mesh(
            new THREE.SphereGeometry(bodyRadius * 0.24, 10, 8),
            new THREE.MeshStandardMaterial({
                color: 0xd6ffe6,
                roughness: 0.55,
                metalness: 0.2,
                emissive: 0x2c6b48,
                emissiveIntensity: 0.5
            })
        );
        moon.position.set(bodyRadius * 2.3, bodyRadius * 0.35, 0);
        moonPivot.add(moon);
    }

    const planet = {
        slug: course.slug,
        name: course.name,
        group: holder,
        anchor: sphere,
        hit: sphere,
        material: material,
        ringMaterial: ringMaterial,
        orbitLine: orbitLine,
        baseScale: 1,
        scale: 1,
        active: false,
        angle: course.phase,
        update: function (dt, still) {
            const r = this.reveal === undefined ? 1 : this.reveal;
            if (!still) {
                this.angle += dt * course.speed;
                if (moonPivot) moonPivot.rotation.y += dt * 0.9;
                sphere.rotation.y += dt * 0.24;
            }
            const orbitScale = 0.18 + 0.82 * r;
            holder.position.set(
                Math.cos(this.angle) * course.a * orbitScale,
                Math.sin(this.angle * 1.7 + course.phase) * (lowTier ? 0.18 : 0.11) * orbitScale,
                Math.sin(this.angle) * course.b * orbitScale
            );
            holder.rotation.z = Math.sin(this.angle * 0.6) * 0.16;
            const base = 0.35 + 0.65 * r;
            if (still) {
                this.scale = (this.active ? 1.1 : 1) * base;
            } else {
                this.scale = THREE.MathUtils.damp(this.scale, (this.active ? 1.16 : 1) * base, 8, dt);
            }
            holder.visible = r > 0.01;
            holder.scale.setScalar(this.scale);
            material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, (this.active ? 1.25 : 0.42) * (0.45 + 0.55 * r), 8, dt);
            if (ringMaterial) ringMaterial.opacity = THREE.MathUtils.damp(ringMaterial.opacity, (this.active ? 1 : 0.62) * r, 8, dt);
            orbitLine.material.opacity = 0.13 * r;
        },
        setActive: function (active, immediate) {
            const changed = this.active !== active;
            this.active = active;
            if (!changed && !immediate) return;
            if (immediate) {
                const r = this.reveal === undefined ? 1 : this.reveal;
                this.scale = (active ? 1.1 : 1) * (0.35 + 0.65 * r);
                holder.scale.setScalar(this.scale);
                material.emissiveIntensity = (active ? 1.25 : 0.42) * (0.45 + 0.55 * r);
                if (ringMaterial) ringMaterial.opacity = (active ? 1 : 0.62) * r;
            }
            if (moon) moon.material.emissiveIntensity = active ? 1.1 : 0.5;
        }
    };

    return planet;
}

function buildEnvironment(renderer, scene) {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0d1712);

    const room = new THREE.Mesh(
        new THREE.BoxGeometry(16, 11, 16),
        new THREE.MeshBasicMaterial({ color: 0x030604, side: THREE.BackSide })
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

    panel(0xeafff2, [0, 4.4, -4], [8, 2.4]);
    panel(0x00d15a, [-4.8, -0.4, -3], [3.0, 5.5]);
    panel(0x53f58d, [4.8, 1.2, -3.2], [2.4, 4.2]);
    panel(0x2a8a58, [0, -4.2, -1], [5, 1.6]);
    panel(0xcfffe2, [0, 0.4, 6], [5, 3]);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const target = pmrem.fromScene(envScene, 0.04);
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

function radialTexture(stops, size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    const half = size / 2;
    const gradient = context.createRadialGradient(half, half, 0, half, half, half);
    stops.forEach(function (stop) {
        gradient.addColorStop(stop[0], stop[1]);
    });
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
}

function buildParticles(total, lowTier) {
    const starCount = Math.round(total * 0.72);
    const dustCount = total - starCount;
    const material = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX,
        fragmentShader: PARTICLE_FRAGMENT,
        uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) } },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending
    });

    function makeCloud(count, spawn, sizeRange, brightness) {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);

        for (let index = 0; index < count; index += 1) {
            const point = spawn(index);
            positions[index * 3] = point[0];
            positions[index * 3 + 1] = point[1];
            positions[index * 3 + 2] = point[2];

            const green = 0.62 + Math.random() * 0.38;
            colors[index * 3] = (0.35 + Math.random() * 0.4) * brightness;
            colors[index * 3 + 1] = green * brightness;
            colors[index * 3 + 2] = (0.52 + Math.random() * 0.32) * brightness;
            sizes[index] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

        const points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        return points;
    }

    const stars = makeCloud(starCount, function () {
        const radius = 16 + Math.random() * 34;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sinPhi = Math.sin(phi);
        return [
            Math.cos(theta) * sinPhi * radius,
            Math.cos(phi) * radius,
            Math.sin(theta) * sinPhi * radius
        ];
    }, lowTier ? [0.5, 1.4] : [0.45, 1.7], 0.9);

    const dust = makeCloud(dustCount, function () {
        return [
            (Math.random() - 0.5) * 22,
            (Math.random() - 0.5) * 13,
            (Math.random() - 0.5) * 20 - 1
        ];
    }, lowTier ? [0.9, 2.1] : [0.8, 2.6], 0.7);

    const starsGroup = new THREE.Group();
    starsGroup.add(stars);
    const dustGroup = new THREE.Group();
    dustGroup.add(dust);

    return {
        stars: { group: starsGroup, points: stars },
        dust: { group: dustGroup, points: dust },
        material: material,
        update: function (camera, dt, still) {
            starsGroup.position.copy(camera.position).multiplyScalar(0.08);
            dustGroup.position.copy(camera.position).multiplyScalar(0.68);
            if (still) return;
            starsGroup.rotation.y += dt * 0.004;
            dustGroup.rotation.z += dt * 0.008;
        }
    };
}

function buildNebulas(count) {
    const group = new THREE.Group();
    const texture = radialTexture([
        [0, "rgba(83, 245, 141, .26)"],
        [0.35, "rgba(0, 209, 90, .10)"],
        [1, "rgba(0, 0, 0, 0)"]
    ], 256);

    const spots = [
        { position: [-15, 6, -36], scale: 44, color: 0x00d15a, opacity: 0.34 },
        { position: [21, -7, -32], scale: 38, color: 0x53f58d, opacity: 0.26 },
        { position: [-23, -13, -30], scale: 52, color: 0x2a8a58, opacity: 0.22 }
    ];

    const sprites = [];
    for (let index = 0; index < count; index += 1) {
        const spot = spots[index];
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
            map: texture,
            color: spot.color,
            transparent: true,
            opacity: spot.opacity,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            fog: false,
            toneMapped: false
        }));
        sprite.position.set(spot.position[0], spot.position[1], spot.position[2]);
        sprite.scale.set(spot.scale, spot.scale, 1);
        group.add(sprite);
        sprites.push(sprite.material.rotation);
    }

    return {
        group: group,
        sprites: sprites,
        update: function (dt, still) {
            if (still) return;
            for (let index = 0; index < group.children.length; index += 1) {
                group.children[index].material.rotation += dt * (index % 2 ? -0.006 : 0.005);
            }
        }
    };
}

function buildLabels(root, planets) {
    root.textContent = "";

    return planets.map(function (planet) {
        const el = document.createElement("span");
        el.className = "planet-label";
        el.dataset.slug = planet.slug;

        const dot = document.createElement("span");
        dot.className = "planet-label-dot";
        dot.setAttribute("aria-hidden", "true");

        const name = document.createElement("span");
        name.className = "planet-label-name";
        name.textContent = planet.name;

        el.appendChild(dot);
        el.appendChild(name);
        root.appendChild(el);

        return {
            slug: planet.slug,
            anchor: planet.anchor,
            el: el,
            width: 124,
            left: false
        };
    });
}
