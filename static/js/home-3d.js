import * as THREE from "./three.module.min.js";

/* The camera flies across the gym floor while the page scrolls. `anchor`
   pins a key to a section; `at` is only the fallback when that section is
   not rendered (e.g. the mobile-only beat on desktop widths). */
const CAMERA_KEYS = [
    { anchor: null, at: 0, pos: [0.2, 1.8, 11.2], look: [-2.7, 0.4, 0] },
    { anchor: "#home-3d", at: 0.1, pos: [1.6, 1.5, 9.2], look: [-2.4, 0.35, 0] },
    { anchor: "#corsi", at: 0.24, pos: [2.9, 1.6, 7.8], look: [-1.4, 0.4, 0] },
    { anchor: "#palestra", at: 0.42, pos: [-2.7, 2.3, 8.4], look: [-1, 0, 0] },
    { anchor: "#servizi-preview", at: 0.58, pos: [1.6, 2.8, 8.8], look: [-0.7, 0.2, 0] },
    { anchor: "#staff", at: 0.74, pos: [-1.4, 2.4, 9.8], look: [-1, 0.1, 0] },
    { anchor: "#contatti", at: 0.9, pos: [0, 2, 11.6], look: [-0.3, 0.25, 0] }
];

const mount = document.getElementById("gym-mount");

if (mount && !mount.dataset.sceneReady) {
    mount.dataset.sceneReady = "1";

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
        mount.classList.add("is-fallback");
    } else {
        try {
            init(mount);
        } catch (error) {
            mount.classList.add("is-fallback");
            console.error("3D scene failed:", (error && (error.stack || error.message)) || error);
        }
    }
}

function init(mount) {
    const mobileQuery = window.matchMedia("(max-width: 720px)");
    const canvas = document.createElement("canvas");
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: "high-performance"
        });
    } catch (error) {
        mount.classList.add("is-fallback");
        return;
    }

    renderer.setClearColor(0x070a08, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    canvas.className = "gym-canvas";
    canvas.setAttribute("aria-hidden", "true");
    mount.prepend(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a08);
    scene.fog = new THREE.FogExp2(0x070a08, 0.028);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0.2, 1.9, 10.4);
    camera.lookAt(0, 0.15, 0);

    buildEnvironment(renderer, scene);
    buildLights(scene);

    const floor = new THREE.Group();
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a100c,
        roughness: 0.9,
        metalness: 0.12
    });
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(6, 96), floorMaterial);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.25;
    floor.add(floorMesh);

    const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(2.34, 2.52, 0.16, 64),
        new THREE.MeshStandardMaterial({ color: 0x080d0a, roughness: 0.76, metalness: 0.25 })
    );
    platform.position.y = -1.36;
    floor.add(platform);

    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x00d15a,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.3, 96), ringMaterial);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -1.235;
    floor.add(outerRing);

    const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(1.3, 1.315, 96),
        new THREE.MeshBasicMaterial({
            color: 0x00d15a,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -1.23;
    floor.add(innerRing);
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, 0x0f3a20, 0x0a1810);
    grid.position.y = -1.22;
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
    scene.add(grid);

    const barbell = buildBarbell();
    scene.add(barbell.group);

    const dumbbell = buildDumbbell();
    dumbbell.group.position.set(-2.25, -0.88, 1.15);
    dumbbell.group.rotation.set(0.05, 0.6, -0.08);
    scene.add(dumbbell.group);

    const medicineBall = buildMedicineBall();
    medicineBall.position.set(2.25, -0.87, 1.1);
    scene.add(medicineBall);

    const backdrop = buildBackdrop();
    backdrop.position.set(0, 1.05, -3.4);
    scene.add(backdrop);

    const particles = buildParticles();
    scene.add(particles);

    const pointer = { x: 0, y: 0 };
    const damped = { x: 0, y: 0, scroll: 0 };
    const lookPoint = new THREE.Vector3();
    const clock = new THREE.Clock();
    let keys = [];
    let posCurve = null;
    let lookCurve = null;
    let maxScroll = 1;
    let running = false;
    let elapsed = 0;
    let rebuildQueued = false;
    let lastWidth = 0;
    let lastHeight = 0;

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function anchorAt(selector) {
        const element = selector ? document.querySelector(selector) : null;
        if (!element || !element.offsetParent) return null;
        const rect = element.getBoundingClientRect();
        const center = rect.top + window.scrollY + rect.height / 2 - window.innerHeight / 2;
        return clamp(center / maxScroll, 0, 1);
    }

    /* Keys are pinned to section centres, so the camera stays in sync when
       copy, images or fonts change the page height. */
    function rebuild() {
        maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        keys = [];
        CAMERA_KEYS.forEach(function (key) {
            const at = key.anchor ? anchorAt(key.anchor) : key.at;
            if (at === null) return;
            if (keys.length && at <= keys[keys.length - 1].at + 0.002) return;
            keys.push({
                at: at,
                pos: new THREE.Vector3(key.pos[0], key.pos[1], key.pos[2]),
                look: new THREE.Vector3(key.look[0], key.look[1], key.look[2])
            });
        });
        if (!keys.length) {
            keys.push({
                at: 0,
                pos: new THREE.Vector3(0.2, 1.9, 10.4),
                look: new THREE.Vector3(-1.2, 0.35, 0)
            });
        }
        if (keys[0].at > 0) keys[0].at = 0;
        posCurve = new THREE.CatmullRomCurve3(keys.map(function (k) { return k.pos; }), false, "centripetal");
        lookCurve = new THREE.CatmullRomCurve3(keys.map(function (k) { return k.look; }), false, "centripetal");
    }

    function scheduleRebuild() {
        if (rebuildQueued) return;
        rebuildQueued = true;
        window.requestAnimationFrame(function () {
            rebuildQueued = false;
            rebuild();
        });
    }

    function remap(progress) {
        const count = keys.length;
        if (count < 2) return 0;
        if (progress <= keys[0].at) return 0;
        if (progress >= keys[count - 1].at) return 1;
        for (let i = 1; i < count; i += 1) {
            if (progress <= keys[i].at) {
                const span = Math.max(keys[i].at - keys[i - 1].at, 0.0001);
                const segment = (progress - keys[i - 1].at) / span;
                return (i - 1 + segment) / (count - 1);
            }
        }
        return 1;
    }

    function resize() {
        const width = mount.clientWidth || window.innerWidth;
        const height = mount.clientHeight || window.innerHeight;
        if (!width || !height) return;
        if (width !== lastWidth || height !== lastHeight) {
            lastWidth = width;
            lastHeight = height;
            const dpr = mobileQuery.matches ? 1.5 : 1.75;
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.fov = camera.aspect < 0.9 ? 44 : 36;
            camera.updateProjectionMatrix();
        }
        scheduleRebuild();
    }

    function onPointerMove(event) {
        if (mobileQuery.matches) return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    }

    function resetPointer() {
        pointer.x = 0;
        pointer.y = 0;
    }

    function start() {
        if (running) return;
        running = true;
        clock.start();
        renderer.setAnimationLoop(tick);
    }

    function stop() {
        if (!running) return;
        running = false;
        renderer.setAnimationLoop(null);
    }

    function tick() {
        if (document.hidden) return;
        const dt = Math.min(Math.max(clock.getDelta(), 0), 1 / 30);
        elapsed += dt;

        damped.x = THREE.MathUtils.damp(damped.x, pointer.x, 5, dt);
        damped.y = THREE.MathUtils.damp(damped.y, pointer.y, 5, dt);
        damped.scroll = THREE.MathUtils.damp(damped.scroll, clamp(window.scrollY / maxScroll, 0, 1), 4, dt);

        const u = remap(clamp(damped.scroll, 0, 1));
        posCurve.getPoint(u, camera.position);
        lookCurve.getPoint(u, lookPoint);

        if (camera.aspect < 1) {
            const spread = clamp(1.15 / camera.aspect, 1, 2.2);
            camera.position.sub(lookPoint).multiplyScalar(spread).add(lookPoint);
        }

        camera.position.x += damped.x * 0.22;
        camera.position.y -= damped.y * 0.1;
        camera.lookAt(lookPoint);

        const lift = Math.sin(elapsed * 0.9) * 0.035;
        barbell.group.position.y = 0.16 + lift;
        barbell.group.rotation.y = -0.58 + Math.sin(elapsed * 0.32) * 0.035 + damped.x * 0.11;
        barbell.group.rotation.z = 0.035 + damped.y * 0.025;
        dumbbell.group.rotation.y = 0.6 + Math.sin(elapsed * 0.22) * 0.08;
        dumbbell.group.position.y = -0.88 + Math.sin(elapsed * 0.8 + 1.2) * 0.016;
        medicineBall.rotation.y = Math.sin(elapsed * 0.18) * 0.2;
        particles.rotation.y = elapsed * 0.018;

        renderer.render(scene, camera);
    }

    function onVisibilityChange() {
        if (document.hidden) stop();
        else start();
    }

    function onContextLost(event) {
        event.preventDefault();
        stop();
        mount.classList.add("is-fallback");
    }

    function onContextRestored() {
        mount.classList.remove("is-fallback");
        resize();
        start();
    }

    if (new URLSearchParams(window.location.search).has("debug")) {
        window.__home3d = { renderer: renderer, scene: scene, camera: camera };
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", resetPointer, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(document.body);

    rebuild();
    resize();

    try {
        renderer.render(scene, camera);
        mount.classList.remove("is-fallback");
        mount.classList.add("has-webgl");
        window.requestAnimationFrame(function () {
            mount.classList.add("is-ready");
            start();
        });
    } catch (error) {
        mount.classList.add("is-fallback");
        renderer.dispose();
        return;
    }

    window.addEventListener("pagehide", function (event) {
        if (event.persisted) return;
        stop();
        resizeObserver.disconnect();
        scene.traverse(function (object) {
            if (object.geometry) object.geometry.dispose();
            if (!object.material) return;
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach(function (material) {
                if (material.map) material.map.dispose();
                material.dispose();
            });
        });
        if (scene.environment) scene.environment.dispose();
        renderer.dispose();
    }, { once: true });
}

function buildEnvironment(renderer, scene) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#15231a");
    gradient.addColorStop(0.42, "#080d0a");
    gradient.addColorStop(0.75, "#0b1a10");
    gradient.addColorStop(1, "#030504");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 512);

    const glow = context.createRadialGradient(760, 150, 0, 760, 150, 330);
    glow.addColorStop(0, "rgba(0, 209, 90, .5)");
    glow.addColorStop(0.45, "rgba(0, 145, 62, .16)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 1024, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;

    scene.environment = texture;
}

function buildLights(scene) {
    scene.add(new THREE.AmbientLight(0x213526, 0.9));

    const key = new THREE.DirectionalLight(0xf4fff6, 3.1);
    key.position.set(4.5, 6.5, 5);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x83ffb1, 1.2);
    fill.position.set(-4, 2.5, 3.5);
    scene.add(fill);

    const green = new THREE.PointLight(0x00d15a, 16, 12, 2);
    green.position.set(-3.2, 1.2, 2.8);
    scene.add(green);

    const rim = new THREE.PointLight(0x53f58d, 8, 10, 2);
    rim.position.set(3.4, 0.4, 1.8);
    scene.add(rim);
}

function buildBarbell() {
    const group = new THREE.Group();
    const plateGeometry = new THREE.CylinderGeometry(1.18, 1.18, 0.17, 64);
    plateGeometry.rotateZ(Math.PI / 2);
    const rimGeometry = new THREE.TorusGeometry(1.14, 0.035, 10, 64);
    const innerRimGeometry = new THREE.TorusGeometry(0.72, 0.018, 8, 64);
    const hubGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 32);
    hubGeometry.rotateZ(Math.PI / 2);
    const sleeveGeometry = new THREE.CylinderGeometry(0.115, 0.115, 0.78, 24);
    sleeveGeometry.rotateZ(Math.PI / 2);
    const collarGeometry = new THREE.CylinderGeometry(0.19, 0.19, 0.08, 24);
    collarGeometry.rotateZ(Math.PI / 2);

    const barMaterial = new THREE.MeshStandardMaterial({ color: 0xcbd5ce, roughness: 0.22, metalness: 0.94 });
    const sleeveMaterial = new THREE.MeshStandardMaterial({ color: 0x667169, roughness: 0.34, metalness: 0.85 });
    const plateMaterial = new THREE.MeshStandardMaterial({ color: 0x0e1812, roughness: 0.38, metalness: 0.55 });
    const hubMaterial = new THREE.MeshStandardMaterial({ color: 0x8c978f, roughness: 0.28, metalness: 0.9 });
    const neonMaterial = new THREE.MeshBasicMaterial({ color: 0x00d15a, toneMapped: false });
    const innerNeonMaterial = new THREE.MeshBasicMaterial({ color: 0x53f58d, transparent: true, opacity: 0.6, toneMapped: false });

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 4.9, 24), barMaterial);
    shaft.rotation.z = Math.PI / 2;
    group.add(shaft);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.093, 0.093, 1.7, 24), sleeveMaterial);
    grip.rotation.z = Math.PI / 2;
    group.add(grip);

    const sleeveTransforms = [];
    const collarTransforms = [];
    const plateTransforms = [];
    const hubTransforms = [];
    const rimTransforms = [];
    const innerRimTransforms = [];

    [-1, 1].forEach(function (side) {
        sleeveTransforms.push({ position: [side * 2.35, 0, 0] });
        collarTransforms.push({ position: [side * 2.02, 0, 0] });

        [1.58, 1.82].forEach(function (distance) {
            plateTransforms.push({ position: [side * distance, 0, 0] });
            hubTransforms.push({ position: [side * distance, 0, 0] });

            [-1, 1].forEach(function (face) {
                rimTransforms.push({ position: [side * distance + face * 0.095, 0, 0], rotation: [0, Math.PI / 2, 0] });
                innerRimTransforms.push({ position: [side * distance + face * 0.092, 0, 0], rotation: [0, Math.PI / 2, 0] });
            });
        });
    });

    group.add(instancedMesh(sleeveGeometry, sleeveMaterial, sleeveTransforms));
    group.add(instancedMesh(collarGeometry, hubMaterial, collarTransforms));
    group.add(instancedMesh(plateGeometry, plateMaterial, plateTransforms));
    group.add(instancedMesh(hubGeometry, hubMaterial, hubTransforms));
    group.add(instancedMesh(rimGeometry, neonMaterial, rimTransforms));
    group.add(instancedMesh(innerRimGeometry, innerNeonMaterial, innerRimTransforms));

    group.position.y = 0.16;
    group.rotation.set(0.035, -0.58, 0.035);
    return { group: group };
}

function instancedMesh(geometry, material, transforms) {
    const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
    const dummy = new THREE.Object3D();
    transforms.forEach(function (transform, index) {
        dummy.position.set(transform.position[0], transform.position[1], transform.position[2]);
        if (transform.rotation) dummy.rotation.set(transform.rotation[0], transform.rotation[1], transform.rotation[2]);
        else dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
}

function buildDumbbell() {
    const group = new THREE.Group();
    const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.9, 18),
        new THREE.MeshStandardMaterial({ color: 0xaab5ad, roughness: 0.3, metalness: 0.9 })
    );
    handle.rotation.z = Math.PI / 2;
    group.add(handle);

    [-1, 1].forEach(function (side) {
        const weight = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.36, 0.2, 32),
            new THREE.MeshStandardMaterial({ color: 0x101a13, roughness: 0.5, metalness: 0.4 })
        );
        weight.rotation.z = Math.PI / 2;
        weight.position.x = side * 0.53;
        group.add(weight);

        const band = new THREE.Mesh(
            new THREE.TorusGeometry(0.3, 0.018, 8, 48),
            new THREE.MeshBasicMaterial({ color: 0x00d15a, transparent: true, opacity: 0.8, toneMapped: false })
        );
        band.rotation.y = Math.PI / 2;
        band.position.x = side * 0.64;
        group.add(band);
    });
    return { group: group };
}

function buildMedicineBall() {
    const group = new THREE.Group();
    const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 32, 24),
        new THREE.MeshStandardMaterial({ color: 0x0c1710, roughness: 0.72, metalness: 0.22 })
    );
    group.add(ball);

    const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.375, 0.018, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x00d15a, transparent: true, opacity: 0.7, toneMapped: false })
    );
    band.rotation.x = Math.PI / 2;
    group.add(band);
    return group;
}

function buildBackdrop() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(0, 209, 90, .32)");
    gradient.addColorStop(0.4, "rgba(0, 145, 62, .1)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.7,
        toneMapped: false
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), material);
    plane.renderOrder = -1;
    return plane;
}

function buildParticles() {
    const count = 70;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 5.4;
        positions[i * 3 + 1] = Math.random() * 3.2 - 0.7;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
        color: 0x53f58d,
        size: 0.018,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        toneMapped: false
    });
    return new THREE.Points(geometry, material);
}
