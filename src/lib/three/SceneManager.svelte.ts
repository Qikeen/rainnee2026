import * as THREE from 'three';
import { TrackballControls } from 'three/examples/jsm/controls/TrackballControls.js';
import { GUI } from 'lil-gui';
import { writable, type Writable } from 'svelte/store';

export interface FrameData {
    time: number;
    delta: number;
}

/**
 * setup receives the scene, camera, gui, controls, frame store,
 * AND the renderer itself so setups can do post-processing render passes.
 * The setup fn may return an optional cleanup callback.
 */
export type SceneSetup = (
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    gui: GUI,
    controls: TrackballControls,
    frame: Writable<FrameData>,
    renderer: THREE.WebGLRenderer
) => (() => void) | void;

export class SceneManager {
    private scene    = new THREE.Scene();
    private camera:   THREE.PerspectiveCamera;
    public  renderer: THREE.WebGLRenderer;
    private controls: TrackballControls;
    private gui:      GUI;
    private frameId = 0;
    private setupCleanup?: () => void;

    public frame = writable<FrameData>({ time: 0, delta: 0 });
    private clock = new THREE.Clock();

    constructor(canvas: HTMLCanvasElement, container: HTMLElement, setup: SceneSetup) {
        this.camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
        this.camera.position.z = 5;

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.controls = new TrackballControls(this.camera, canvas);
        this.controls.rotateSpeed = 2.0;
        this.controls.zoomSpeed   = 0.1;
        this.controls.panSpeed    = 0.8;
        this.controls.staticMoving        = false;
        this.controls.dynamicDampingFactor = 0.07;

        this.gui = new GUI({ container, title: 'Project Controls' });
        this.clock.start();

        const cleanup = setup(this.scene, this.camera, this.gui, this.controls, this.frame, this.renderer);
        if (cleanup) this.setupCleanup = cleanup;

        this.animate();
    }

    private animate = () => {
        this.frameId = requestAnimationFrame(this.animate);
        const delta = this.clock.getDelta();
        const time  = this.clock.getElapsedTime();
        this.frame.set({ time, delta });
        this.controls.update();
        // NOTE: setups that do their own post-process pass should suppress
        // the default render by overriding via the renderer directly.
        // Setups that don't need post-processing can rely on the default render.
    };

    public resize(w: number, h: number) {
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
    }

    public destroy() {
        cancelAnimationFrame(this.frameId);
        this.setupCleanup?.();
        this.gui.destroy();
        this.renderer.dispose();
        this.scene.clear();
    }
}
