
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js";
import { DATA } from "./data-particle.js";

// ============================================================
// GRIT BY NAMRATA — RESPONSIVE MOTE PARTICLE ARTWORK
//
// Desktop:
// 1. Particles assemble.
// 2. Particle artwork moves right.
// 3. GRIT BY NAMRATA appears.
// 4. Scroll unlocks after the text reveal.
//
// Mobile:
// 1. Particles assemble.
// 2. GRIT BY NAMRATA appears.
// 3. Scroll unlocks after the text reveal.
//
// Particles remain visible and gently animated.
// ============================================================

const COUNT = 41993;
const MODE = 0;
const SIZE = 1.5;
const TINT = null;

const ASSEMBLE_END = 4.0;

const LOGO_MOVE_START = 4.0;
const LOGO_MOVE_END = 6.0;

const DESKTOP_TEXT_DELAY = 6.2;
const MOBILE_TEXT_DELAY = 0.15;

const BRAND_REVEAL_DURATION = 850;

// ============================================================
// VERTEX SHADER
// ============================================================

const VERTEX = `
attribute vec3 aColor;
attribute float aSeed;

uniform float uTime;
uniform float uSize;
uniform float uPR;
uniform float uMode;
uniform float uLogoShift;
uniform vec2 uMouse;
uniform vec3 uTint;
uniform float uUseTint;

varying vec3 vColor;

void main() {

    vec3 p = position;
    float s = aSeed;
    float t = uTime;
    float r = length(p.xy);

    float sizeMul = 1.0;
    vec3 offset = vec3(0.0);

    if (uMode < 0.5) {

        // Assemble particles.
        float assemble = smoothstep(0.0, 4.0, t);

        vec3 scatter = vec3(
            cos(s * 43.98),
            sin(s * 81.68),
            sin(s * 31.4)
        ) * (1.2 + s * 2.2);

        offset = scatter * (1.0 - assemble) * (1.0 - assemble);

        // Move logo right after assembly.
        float moveRight = smoothstep(4.0, 6.0, t);

        offset.x += moveRight * uLogoShift;

        // Permanent subtle particle movement.
        float idle = smoothstep(6.0, 7.0, t);

        offset.y += idle * sin(t * 0.7 + s * 8.0) * 0.008;
        offset.z += idle * sin(t * 0.8 + s * 5.0) * 0.006;

    } else if (uMode < 1.5) {

        offset = vec3(
            sin(t * 0.6 + s * 40.0),
            cos(t * 0.5 + s * 23.0),
            sin(t * 0.4 + s * 11.0)
        ) * 0.03;

    } else if (uMode < 2.5) {

        offset.z = sin(p.x * 4.0 + t * 2.0) * 0.12;
        offset.y = cos(p.x * 3.0 + t * 2.0) * 0.03;

    } else if (uMode < 3.5) {

        float d = distance(p.xy, uMouse);
        float f = 1.0 - smoothstep(0.0, 0.38, d);

        vec2 dir = normalize(p.xy - uMouse + vec2(0.0001));

        offset.xy = dir * f * f * 0.16;
        offset.z = f * (s - 0.5) * 0.16;

        offset += vec3(
            sin(t * 0.6 + s * 40.0),
            cos(t * 0.5 + s * 23.0),
            sin(t * 0.4 + s * 11.0)
        ) * 0.012;

    } else if (uMode < 4.5) {

        float a = sin(t * 0.8) * 0.9 * (1.0 - min(r, 1.0));

        float c = cos(a);
        float sn = sin(a);

        offset.xy = vec2(
            p.x * c - p.y * sn,
            p.x * sn + p.y * c
        ) - p.xy;

    } else if (uMode < 5.5) {

        float a = sin(t * 0.7) * 0.9;

        offset.x = p.x * (cos(a) - 1.0);
        offset.z = -p.x * sin(a);

    } else if (uMode < 6.5) {

        offset.xy = p.xy * (0.07 * sin(t * 2.2 - r * 2.5));
        offset.z = 0.05 * sin(t * 2.2 - r * 2.5);

    } else if (uMode < 7.5) {

        float w = sin(r * 12.0 - t * 3.0);

        offset.z = w * 0.08;

        offset.xy = normalize(p.xy + vec2(0.0001)) * w * 0.012;

    } else if (uMode < 8.5) {

        float d = distance(p.xy, uMouse);
        float f = 1.0 - smoothstep(0.0, 0.4, d);

        offset.xy = (uMouse - p.xy) * f * 0.45;
        offset.z = f * 0.12;

    } else {

        float tw = 0.5 + 0.5 * sin(
            t * (1.0 + s * 3.0) + s * 60.0
        );

        sizeMul = 0.35 + 1.5 * tw * tw * tw;

        offset = vec3(
            sin(t * 0.5 + s * 40.0),
            cos(t * 0.4 + s * 23.0),
            0.0
        ) * 0.01;
    }

    vec4 mv = modelViewMatrix * vec4(p + offset, 1.0);

    gl_Position = projectionMatrix * mv;

    gl_PointSize = uSize * uPR * sizeMul * (3.0 / -mv.z);

    vColor = mix(aColor, uTint, uUseTint);
}
`;

// ============================================================
// FRAGMENT SHADER
// ============================================================

const FRAGMENT = `
varying vec3 vColor;

void main() {

    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);

    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.2, d);

    gl_FragColor = vec4(vColor, alpha);
}
`;

// ============================================================
// CREATE MOTE
// ============================================================

function createMote(canvas) {

    if (!canvas) {
        console.error("Mote canvas #worksParticles not found.");
        return;
    }

    if (typeof DATA !== "string" || !DATA.length) {
        console.error("Mote DATA is empty or invalid.");
        return;
    }

    // ========================================================
    // DECODE ORIGINAL MOTE DATA
    // ========================================================

    let bytes;

    try {

        const binary = atob(DATA.trim());

        bytes = Uint8Array.from(
            binary,
            character => character.charCodeAt(0)
        );

    } catch (error) {

        console.error("Mote data decoding failed:", error);
        return;
    }

    const expectedLength = COUNT * 7;

    if (bytes.length !== expectedLength) {

        console.error(
            `Incorrect Mote data size. Expected ${expectedLength}, received ${bytes.length}.`
        );

        return;
    }

    const view = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength
    );

    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {

        const index = i * 3;

        positions[index] =
            view.getInt16(i * 4, true) / 30000;

        positions[index + 1] =
            view.getInt16(i * 4 + 2, true) / 30000;

        positions[index + 2] = 0;

        const colorStart = COUNT * 4 + i * 3;

        colors[index] = bytes[colorStart] / 255;
        colors[index + 1] = bytes[colorStart + 1] / 255;
        colors[index + 2] = bytes[colorStart + 2] / 255;

        seeds[i] = Math.random();
    }

    console.log("Mote particles decoded:", COUNT);

    // ========================================================
    // THREE.JS SETUP
    // ========================================================

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });

    } catch (error) {

        console.error("Mote WebGL initialization failed:", error);
        return;
    }

    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        50
    );

    const halfTan = Math.tan(45 * 0.5 * Math.PI / 180);

    // ========================================================
    // GEOMETRY
    // ========================================================

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
        "aColor",
        new THREE.BufferAttribute(colors, 3)
    );

    geometry.setAttribute(
        "aSeed",
        new THREE.BufferAttribute(seeds, 1)
    );

    // ========================================================
    // MATERIAL
    // ========================================================

    const material = new THREE.ShaderMaterial({

        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,

        transparent: true,
        depthWrite: false,

        uniforms: {

            uTime: { value: 0 },
            uSize: { value: SIZE },
            uPR: { value: 1 },
            uMode: { value: MODE },
            uLogoShift: { value: 0 },

            uMouse: {
                value: new THREE.Vector2(9, 9)
            },

            uTint: {
                value: new THREE.Color(TINT || "#ffffff")
            },

            uUseTint: {
                value: TINT ? 1 : 0
            }
        }
    });

    const points = new THREE.Points(geometry, material);

    points.frustumCulled = false;

    scene.add(points);

    // ========================================================
    // RESPONSIVE RESIZE
    // ========================================================

    function resize() {

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        if (!width || !height) return;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);

        const aspect = width / height;

        camera.aspect = aspect;

        const fitAspect = Math.min(aspect, 1);

        camera.position.z = Math.max(
            3,
            1.25 / (halfTan * fitAspect)
        );

        camera.updateProjectionMatrix();

        material.uniforms.uPR.value = pixelRatio;

        const visibleHalfWidth =
            camera.position.z * halfTan * aspect;

        if (width <= 600) {

            material.uniforms.uLogoShift.value = 0;

        } else if (width <= 900) {

            material.uniforms.uLogoShift.value = Math.min(
                visibleHalfWidth * 0.20,
                0.35
            );

        } else {

            material.uniforms.uLogoShift.value = Math.min(
                visibleHalfWidth * 0.48,
                0.90
            );
        }
    }

    const resizeObserver = new ResizeObserver(resize);

    resizeObserver.observe(canvas);

    resize();

    // ========================================================
    // BRAND TEXT
    // ========================================================

    const brand = document.querySelector("#introBrand");

    let brandRevealed = false;

    if (brand) {

        brand.style.opacity = "0";
        brand.style.visibility = "hidden";
        brand.style.transform = "translateY(20px)";

        brand.style.transition =
            "opacity 0.8s ease, transform 0.8s ease";
    }

    function revealBrand() {

        if (!brand || brandRevealed) return;

        brandRevealed = true;

        brand.style.visibility = "visible";

        if (window.matchMedia("(max-width: 650px)").matches) {
        brand.classList.add("mobile-revealed");
}

        requestAnimationFrame(() => {

            brand.style.opacity = "1";
            brand.style.transform = "translateY(0)";
        });

        console.log("GRIT BY NAMRATA revealed.");
    }

    // ========================================================
    // SCROLL LOCK
    // ========================================================

    const rootElement = document.documentElement;
    const bodyElement = document.body;

    const originalRootOverflow = rootElement.style.overflow;
    const originalBodyOverflow = bodyElement.style.overflow;

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let scrollLocked = false;
    let introCompletionStarted = false;
    let introCompletionTimer = null;

    function lockIntroScroll() {

        if (reduceMotion || scrollLocked) return;

        scrollLocked = true;

        rootElement.style.overflow = "hidden";
        bodyElement.style.overflow = "hidden";

        console.log("Intro started. Page scrolling locked.");
    }

    function unlockIntroScroll() {

        if (!scrollLocked) return;

        scrollLocked = false;

        if (introCompletionTimer !== null) {
            clearTimeout(introCompletionTimer);
            introCompletionTimer = null;
        }

        rootElement.style.overflow = originalRootOverflow;
        bodyElement.style.overflow = originalBodyOverflow;

        console.log("Intro completed. Page scrolling unlocked.");

        // Recalculate the horizontal galleries after unlocking.
        requestAnimationFrame(() => {

            if (window.ScrollTrigger) {
                window.ScrollTrigger.refresh();
            }
        });
    }

    function completeIntro() {

        if (introCompletionStarted) return;

        introCompletionStarted = true;

        revealBrand();

        // Wait until the brand's 0.8-second reveal has finished.
        introCompletionTimer = window.setTimeout(() => {

            unlockIntroScroll();

        }, BRAND_REVEAL_DURATION + 50);
    }

    // ========================================================
    // POINTER INTERACTION
    // ========================================================

    const target = new THREE.Vector2(9, 9);

    let active = false;

    function onMove(event) {

        const rect = canvas.getBoundingClientRect();

        const nx =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        const ny =
            -(((event.clientY - rect.top) / rect.height) * 2 - 1);

        target.set(
            nx * halfTan * camera.position.z * camera.aspect,
            ny * halfTan * camera.position.z
        );

        active = true;
    }

    function onLeave() {

        active = false;

        target.set(9, 9);
    }

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    // ========================================================
    // ANIMATION CLOCK
    // ========================================================

    let frame = null;
    let visible = false;
    let destroyed = false;

    let elapsed = 0;
    let previousFrameTime = null;

    function tick(now) {

        if (!visible || destroyed) {

            frame = null;
            previousFrameTime = null;

            return;
        }

        frame = requestAnimationFrame(tick);

        if (previousFrameTime === null) {
            previousFrameTime = now;
        }

        const delta = Math.min(
            (now - previousFrameTime) / 1000,
            0.05
        );

        previousFrameTime = now;

        elapsed += delta;

        // Update particle animation.
        material.uniforms.uTime.value = elapsed;

        const isMobile = window.matchMedia(
            "(max-width: 600px)"
        ).matches;

        const textRevealTime = isMobile
            ? MOBILE_TEXT_DELAY
            : DESKTOP_TEXT_DELAY;

        // Complete the intro only once.
        if (elapsed >= textRevealTime) {

            completeIntro();
        }

        material.uniforms.uMouse.value.lerp(
            target,
            active ? 0.25 : 1
        );

        renderer.render(scene, camera);
    }

    // ========================================================
    // VISIBILITY OBSERVER
    // ========================================================

    const visibilityObserver = new IntersectionObserver(entries => {

        if (destroyed) return;

        visible = entries[0].isIntersecting;

        if (visible && frame === null) {

            previousFrameTime = null;

            frame = requestAnimationFrame(tick);
        }

        if (!visible && frame !== null) {

            cancelAnimationFrame(frame);

            frame = null;

            previousFrameTime = null;
        }

    }, {
        threshold: 0
    });

 
    // Lock scrolling only when the page initially opens at the top.
    // Never lock scrolling when the browser restores a previous position.
    requestAnimationFrame(() => {

        if (window.scrollY <= 10 && !introCompletionStarted) {
            lockIntroScroll();
        }

    });

    visibilityObserver.observe(canvas);


    // ========================================================
    // CLEANUP
    // ========================================================

    function cleanup() {

        if (destroyed) return;

        destroyed = true;

        if (frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
        }

        if (introCompletionTimer !== null) {
            clearTimeout(introCompletionTimer);
            introCompletionTimer = null;
        }

        // Never leave the page locked when navigating away.
        unlockIntroScroll();

        visibilityObserver.disconnect();
        resizeObserver.disconnect();

        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", onLeave);

        geometry.dispose();
        material.dispose();
        renderer.dispose();

        console.log("Mote animation cleaned up.");
    }

    window.addEventListener("pagehide", cleanup, { once: true });
}

// ============================================================
// START PARTICLE ARTWORK
// ============================================================

console.log("Mote DATA loaded:", DATA?.length);

createMote(document.getElementById("worksParticles"));
