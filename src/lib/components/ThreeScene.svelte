<script lang="ts">
	import { SceneManager, type SceneSetup } from '$lib/three/SceneManager.svelte.ts';

	// We take 'setup' as a prop from the layout
	let { setup }: { setup: SceneSetup } = $props();
	
	let container = $state<HTMLDivElement>();
	let canvas = $state<HTMLCanvasElement>();
	let manager: SceneManager;

	// This runs whenever the 'setup' function changes (i.e., when you navigate)
	$effect(() => {
		if (canvas && container && setup) {
			// Create a brand new instance of our Engine
			manager = new SceneManager(canvas, container, setup);

			// Watch for resize changes
			const obs = new ResizeObserver((entries) => {
				const { width, height } = entries[0].contentRect;
				manager.resize(width, height);
			});
			obs.observe(container);

			// CLEANUP: Svelte runs this when the component is destroyed
			return () => {
				manager.destroy();
				obs.disconnect();
			};
		}
	});
</script>

<div bind:this={container} class="scene-container">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.scene-container { width: 100%; height: 100%; }
	canvas { display: block; width: 100%; height: 100%; }
</style>