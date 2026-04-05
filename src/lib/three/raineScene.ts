/**
 * raineScene.ts
 *
 * The full "Fluid Signals" Three.js scene as a SceneSetup function
 * compatible with SceneManager.svelte.ts.
 *
 * Pass this to <ThreeScene setup={raineSetup} /> in your layout.
 */
import '@fontsource/inter/900.css';

import * as THREE from 'three';
import type { SceneSetup } from './SceneManager.svelte.ts';

const VERTICAL_RANGE = 1400;
const DROP_COUNT = 2000;

const BLOOM_VERT = /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
`;

const BLOOM_FRAG = /* glsl */`
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uBloomIntensity;
    uniform float uThreshold;
    varying vec2 vUv;
    void main() {
        float d = distance(vUv, vec2(0.5));
        float ca = smoothstep(0.4, 1.0, d) * 0.003;
        vec3 color = vec3(
            texture2D(tDiffuse, vUv + vec2(ca, 0.0)).r,
            texture2D(tDiffuse, vUv).g,
            texture2D(tDiffuse, vUv - vec2(ca, 0.0)).b
        );
        vec3 bloom = vec3(0.0);
        for (float i = -4.0; i <= 4.0; i++) {
            for (float j = -4.0; j <= 4.0; j++) {
                vec2 off = vec2(i, j) * 0.0015;
                vec3 s = texture2D(tDiffuse, vUv + off).rgb;
                float br = dot(s, vec3(0.2126, 0.7152, 0.0722));
                bloom += s * max(0.0, br - uThreshold);
            }
        }
        color += (bloom / 81.0) * uBloomIntensity;
        gl_FragColor = vec4(color, 1.0);
    }
`;

export const raineSetup: SceneSetup = (scene, camera, gui, controls, frame, renderer) => {

    // ── Override SceneManager defaults ────────────────────────────────────────
    camera.fov  = 32;
    camera.near = 1;
    camera.far  = 3000;
    camera.position.set(0, 0, 120);
    camera.updateProjectionMatrix();
    controls.enabled = false;

    renderer.toneMapping         = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;

    scene.background = new THREE.Color(0x010108);
    scene.fog        = new THREE.FogExp2(0x010108, 0.002);

    // ── Post-processing ───────────────────────────────────────────────────────
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    const dpr = window.devicePixelRatio;

    const rt = new THREE.WebGLRenderTarget(w * dpr, h * dpr, {
        minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat
    });

    const postScene  = new THREE.Scene();
    const postCam    = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postMat    = new THREE.ShaderMaterial({
        uniforms: {
            tDiffuse:        { value: null },
            uResolution:     { value: new THREE.Vector2(w, h) },
            uBloomIntensity: { value: 1 },
            uThreshold:      { value: 0.65}
        },
        vertexShader:   BLOOM_VERT,
        fragmentShader: BLOOM_FRAG
    });
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

    // ── Lights ────────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x4455ff, 0.2));
    [
        [0x00ccff, 120 *10, 300, -150, -50,  -50],
        [0x7700ff, 10  *10000, 250,  100,  50, -100],
        [0xff8c1e, 80 *1000, 200,  -80, 200,   80]
    ].forEach(([color, intensity, dist, x, y, z]) => {
        const l = new THREE.PointLight(color as number, intensity as number, dist as number, 2);
        l.position.set(x as number, y as number, z as number);
        scene.add(l);
    });

    // ── Background "RAINE" text ───────────────────────────────────────────────
    const bgMat  = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false });
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600), bgMat);
    bgMesh.position.set(0, 0, -550);
    scene.add(bgMesh);

    document.fonts.ready.then(() => {
        const c = document.createElement('canvas');
        c.width = 2048; c.height = 1024;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = 'white';
        ctx.font = '900 380px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RAINE', 1024, 512);
        bgMat.map = new THREE.CanvasTexture(c);
        bgMat.opacity = 0.065;
        bgMat.needsUpdate = true;
    });

    // ── Drop instanced mesh ───────────────────────────────────────────────────
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        pts.push(new THREE.Vector2(0.6 * Math.sin(Math.PI * t) * (1.7 - t), (t - 0.5) * 2.25));
    }
    const dropGeo = new THREE.LatheGeometry(pts, 12);
    const dropMat = new THREE.MeshPhysicalMaterial({
        color: 0x2266aa, metalness: 0.9, roughness: 0.05,
        transmission: 0.7, thickness: 3.0, ior: 1.5,
        transparent: true, opacity: 0.95,
        reflectivity: 1.0, clearcoat: 1.0, iridescence: 1.0,
        emissive: new THREE.Color(0x2266aa), emissiveIntensity: 0.5
    });
    const drops    = new THREE.InstancedMesh(dropGeo, dropMat, DROP_COUNT);
    const dropData = Array.from({ length: DROP_COUNT }, () => {
        const z = (Math.random() - 0.5) * 160;
        return {
            basePos:    new THREE.Vector3((Math.random() - 0.5) * 450, (Math.random() - 0.5) * VERTICAL_RANGE, z),
            scaleBase:  0.4 + Math.random() * 4.8,
            scaleY:     1.0 + Math.random() * 0.4,
            rotSpeed:   (Math.random() - 0.5) * 0.005,
            driftSpeed: 0.2 + Math.random() * 0.5,
            driftAmp:   2 + Math.random() * 10,
            phase:      Math.random() * Math.PI * 2,
            isFg:       z > 0
        };
    });
    scene.add(drops);

    // ── Field points (mouse ring) ─────────────────────────────────────────────
    const fGeo = new THREE.BufferGeometry();
    const fPos = new Float32Array(45 * 3);
    for (let i = 0; i < 45; i++) {
        const a = (i / 45) * Math.PI * 2;
        fPos.set([Math.cos(a) * 3, Math.sin(a) * 3, 0], i * 3);
    }
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    const fieldPoints = new THREE.Points(fGeo, new THREE.PointsMaterial({
        color: 0x00ccff, size: 0.25, transparent: true, opacity: 0.7,
        blending: THREE.AdditiveBlending, depthTest: false
    }));
    scene.add(fieldPoints);

    // ── Monoliths ─────────────────────────────────────────────────────────────
    const monoliths: THREE.Mesh[] = [];
    [
        { x: -42, baseY:    0, e: 0x777777 },
        { x: -20, baseY: -700, e: 0x7700ff }
    ].forEach(({ x, baseY, e }) => {
        const m = new THREE.Mesh(
            new THREE.BoxGeometry(38, 110, 4),
            new THREE.MeshPhysicalMaterial({
                color: 0x0a0a1a, metalness: 1.0,
                transmission: 0.6, thickness: 12, ior: 2.4,
                transparent: true, opacity: 0.4,
                emissive: new THREE.Color(e), emissiveIntensity: 2.5
            })
        );
        m.position.set(x, baseY, -25);
        m.userData['baseY'] = baseY;
        scene.add(m);
        monoliths.push(m);
    });

    // ── Input state ───────────────────────────────────────────────────────────
    let tScrollY = 0, scrollY = 0;
    let mouseX = 0, mouseY = 0;
    const mouse = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const intersect = new THREE.Vector3();
    const plane     = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dummy      = new THREE.Object3D();

    const onScroll    = () => { tScrollY = window.scrollY; };
    const onMouseMove = (e: MouseEvent) => {
        mouseX = (e.clientX / window.innerWidth)  * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        mouse.set(mouseX, mouseY);
    };
    const onResize = () => {
        const rw = renderer.domElement.clientWidth;
        const rh = renderer.domElement.clientHeight;
        camera.aspect = rw / rh;
        camera.updateProjectionMatrix();
        renderer.setSize(rw, rh, false);
        rt.setSize(rw * window.devicePixelRatio, rh * window.devicePixelRatio);
        postMat.uniforms['uResolution'].value.set(rw, rh);
    };

    window.addEventListener('scroll',     onScroll,    { passive: true });
    window.addEventListener('mousemove',  onMouseMove);
    window.addEventListener('resize',     onResize);

    // ── Per-frame logic via frame store subscription ──────────────────────────
    const unsubscribe = frame.subscribe(({ time }) => {
        scrollY += (tScrollY - scrollY) * 0.06;
        const sNorm = scrollY / (document.body.scrollHeight - window.innerHeight || 1);
        const sOff  = -sNorm * 800;

        camera.position.x += (mouseX * 8 - camera.position.x) * 0.1;
        camera.position.y += ((sNorm * 15 - mouseY * 6) - camera.position.y) * 0.1;
        camera.lookAt(mouseX * 3, sNorm * 8, -120);

        camera.updateMatrixWorld();

        raycaster.setFromCamera(mouse, camera);

        if (raycaster.ray.intersectPlane(plane, intersect)) {
        raycaster.ray.intersectPlane(plane, intersect);
        }
        fieldPoints.position.lerp(intersect, 0.2);
        fieldPoints.rotation.z -= 0.03;

        for (let i = 0; i < DROP_COUNT; i++) {
            const d = dropData[i];
            let y = d.basePos.y + Math.sin(time * 0.3 + d.basePos.x * 0.015) * 7;
            y += sOff * (d.isFg ? 1.0 : 0.55);
            y = ((y + 700) % 1400 + 1400) % 1400 - 700;

            const cx = d.basePos.x + Math.sin(time * d.driftSpeed + d.phase) * d.driftAmp;
            const dx = cx - intersect.x, dy = y - intersect.y;
            const distSq = dx * dx + dy * dy;
            let fx = 0, fy = 0, ri = 0;
            if (distSq < 196) {
                const dist = Math.sqrt(distSq);
                const pw = Math.pow(1 - dist / 14, 2);
                fx = (dx / dist) * pw * 12;
                fy = (dy / dist) * pw * 12;
                ri = pw * 0.35;
            }
            dummy.position.set(cx + fx, y + fy, d.basePos.z + Math.cos(time * d.driftSpeed * 0.8 + d.phase) * (d.driftAmp * 0.5));
            dummy.rotation.y = (time * d.rotSpeed * 10) + ri * 1.5;
            dummy.scale.set(d.scaleBase, d.scaleBase * d.scaleY, d.scaleBase);
            dummy.updateMatrix();
            drops.setMatrixAt(i, dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;

        monoliths.forEach(m => {
            m.position.y = (((m.userData['baseY'] + sOff * 0.8) + 700) % 1400 + 1400) % 1400 - 700;
        });
        bgMesh.position.y = sOff * 0.22;

        // Post-processing render (overrides SceneManager's default render)
        renderer.setRenderTarget(rt);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        postMat.uniforms['tDiffuse'].value = rt.texture;
        renderer.render(postScene, postCam);
    });

    // ── Cleanup ───────────────────────────────────────────────────────────────
    return () => {
        unsubscribe();
        window.removeEventListener('scroll',    onScroll);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize',    onResize);
        rt.dispose();
    };
};
