<script lang="ts">
    import ThreeScene from '$lib/components/ThreeScene.svelte';
    import { raineSetup } from '$lib/three/raineScene.ts';
    import { appState } from '$lib/stores.svelte.ts';
    import { onMount } from 'svelte';

    let { children } = $props();

    // ── Loader ────────────────────────────────────────────────────────────────
    let loaderOverlay: HTMLDivElement;
    let loaderProgress: HTMLDivElement;

    onMount(() => {
        // Kick the loader bar after first paint
        requestAnimationFrame(() => {
            if (loaderProgress) loaderProgress.style.width = '100%';
        });
        const fadeTimer = setTimeout(() => {
            if (loaderOverlay) loaderOverlay.style.opacity = '0';
            setTimeout(() => {
                if (loaderOverlay) loaderOverlay.style.display = 'none';
                appState.loaderDone = true;
                appState.scrollHintVisible = true;
            }, 1500);
        }, 2600);
        return () => clearTimeout(fadeTimer);
    });

    // ── Header hide / show on scroll ─────────────────────────────────────────
    let header: HTMLElement;
    let lastScroll = 0;
    onMount(() => {
        const onScroll = () => {
            const cur = window.pageYOffset;
            if (header) {
                header.style.transform = (cur > 100 && cur > lastScroll)
                    ? 'translateY(-100%)'
                    : 'translateY(0)';
            }
            lastScroll = cur;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    });

    // ── Scroll hint fade ──────────────────────────────────────────────────────
    let scrollHint: HTMLDivElement;
    onMount(() => {
        const onScroll = () => {
            const p = Math.min(1, window.pageYOffset / 300);
            if (scrollHint) {
                scrollHint.style.opacity = (1 - p).toFixed(2);
                scrollHint.style.transform = `translateX(-50%) translateY(${p * 40}px)`;
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    });

    // Ticker text
    const tickerText = "DOUBLE CAPSTONE — UT DALLAS, FALL 2026 · BERLIN 2026 — VISUALS FOR A LIVE PEPPER'S GHOST PERFORMANCE · NANTES, FRANCE — RESIDENCY, JUNE 2026 · CROW MUSEUM OF ASIAN ART — SCULPTURE INSTALLATION ·\u00a0";
</script>

<!-- ── Loader ───────────────────────────────────────────────────────────── -->
<div id="loader" bind:this={loaderOverlay}>
    <div class="loader-content">
        <div class="loader-label">LOADING</div>
        <div class="loader-bar-bg">
            <div class="loader-progress" bind:this={loaderProgress}></div>
        </div>
    </div>
</div>

<!-- ── Three.js canvas ───────────────────────────────────────────────────── -->
<div id="webgl-wrap">
    <ThreeScene setup={raineSetup} />
</div>

<!-- ── Vignette ─────────────────────────────────────────────────────────── -->
<div id="vignette"></div>

<!-- ── Scroll hint ───────────────────────────────────────────────────────── -->
<div
    id="scroll-hint"
    bind:this={scrollHint}
    style="opacity: {appState.scrollHintVisible ? '1' : '0'}"
>
    <div class="scroll-line"></div>
</div>

<!-- ── Side ticker rail ──────────────────────────────────────────────────── -->
<div class="ticker-wrap">
    <div class="ticker">{tickerText}{tickerText}</div>
</div>

<!-- ── UI layer ──────────────────────────────────────────────────────────── -->
<div id="ui-layer">
    <header id="main-header" bind:this={header}>
        <a href="/" class="logo" aria-label="Raine — home">RAINE.</a>
        <div class="system-status">
            <div class="status-item">
                <span class="dot dot-green"></span>
                AVAILABLE FOR WORK
            </div>
            <div class="sep"></div>
            <div class="status-item">
                <span class="dot dot-yellow"></span>
                BASS SCHOOL, UT DALLAS
            </div>
            <div class="sep"></div>
            <div class="status-item">DALLAS–FORT WORTH, TX</div>
        </div>
    </header>

    <main>
        {@render children()}
    </main>

    </div>

<style>
   /* ── CSS variables ──────────────────────────────────────────────────────── */
:global(:root) {
    --bg: #010108;
    --accent: #3b9eff;
    --text-main: #ffffff;
    --font-sans: 'Inter', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
    --rail-width: 60px;
    --header-h: 54px;
    --color-ready: #00ff88;
    --color-process: #ffcc00;
}


:global(*, *::before, *::after) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

:global(body) {
    background-color: var(--bg);
    color: var(--text-main);
    font-family: var(--font-sans);
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
}

/* ── Loader ─────────────────────────────────────────────────────────────── */
#loader {
    position: fixed;
    inset: 0;
    background: var(--bg);
    z-index: 100;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: opacity 1.5s ease-in-out;
}

.loader-content {
    width: 200px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.loader-label {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.7);
}

.loader-bar-bg {
    width: 100%;
    height: 1px;
    background: rgba(255, 255, 255, 0.1);
    position: relative;
}

.loader-progress {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 0%;
    background: #00ccff;
    transition: width 2.4s cubic-bezier(0.65, 0, 0.35, 1);
}

/* ── WebGL canvas ───────────────────────────────────────────────────────── */
#webgl-wrap {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    width: 100vw;
    height: 100vh;
}

:global(#webgl-wrap .scene-container) {
    width: 100%;
    height: 100%;
}

:global(#webgl-wrap canvas) {
    display: block;
    width: 100%;
    height: 100%;
}

/* ── Vignette ───────────────────────────────────────────────────────────── */
#vignette {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background: radial-gradient(circle, transparent 20%, rgba(0, 0, 0, 0.8) 100%);
}

/* ── Scroll hint ────────────────────────────────────────────────────────── */
#scroll-hint {
    position: fixed;
    bottom: 4vh;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    transition: opacity 0.8s ease, transform 0.8s ease;
    z-index: 10;
    pointer-events: none;
}

.scroll-line {
    width: 1px;
    height: 40px;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0));
    animation: pulseLine 2s infinite ease-in-out;
}

@keyframes pulseLine {

    0%,
    100% {
        opacity: 0.3;
        transform: scaleY(1) translateOrigin(top);
    }

    50% {
        opacity: 0.8;
        transform: scaleY(0.5);
    }
}

/* ── Ticker rail ────────────────────────────────────────────────────────── */
.ticker-wrap {
    position: fixed;
    top: 0;
    right: 0;
    width: var(--rail-width);
    height: 100vh;
    overflow: hidden;
    border-left: 1px solid rgba(255, 255, 255, 0.08);
    z-index: 20;
    background: rgba(1, 1, 8, 0.5);
    backdrop-filter: blur(8px);
    pointer-events: none;
}

.ticker {
    display: flex;
    flex-direction: column;
    animation: tickerV 60s linear infinite;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.2em;
    opacity: 0.3;
    text-transform: uppercase;
    writing-mode: vertical-rl;
    padding-top: 100%;
    white-space: nowrap;
}

@keyframes tickerV {
    0% {
        transform: translateY(0);
    }

    100% {
        transform: translateY(-50%);
    }
}

@keyframes tickerH {
    0% {
        transform: translateX(0);
    }

    100% {
        transform: translateX(-50%);
    }
}

/* ── Header ─────────────────────────────────────────────────────────────── */
#ui-layer {
    position: relative;
    z-index: 10;
    pointer-events: none;
}

header {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: var(--header-h);
    padding: 0 3vw;
    padding-right: calc(3vw + var(--rail-width));
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 40;
    background: rgba(1, 1, 8, 0.4);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    pointer-events: auto;
}

header::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--accent), transparent);
    opacity: 0.3;
}

.logo {
    color: var(--text-main);
    text-decoration: none;
    font-weight: 900;
    font-size: 0.85rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    transition: color 0.3s;
    flex-shrink: 0;
}

.logo:hover {
    color: var(--accent);
}

.system-status {
    font-family: var(--font-mono);
    font-size: 8px;
    letter-spacing: 0.1em;
    opacity: 0.6;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: 20px;
}

.status-item {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    animation: pulseDot 2s infinite;
}

.dot-green {
    background: var(--color-ready);
    box-shadow: 0 0 8px var(--color-ready);
}

.dot-yellow {
    background: var(--color-process);
    box-shadow: 0 0 8px var(--color-process);
}

.sep {
    width: 1px;
    height: 10px;
    background: rgba(255, 255, 255, 0.15);
}

@keyframes pulseDot {
    0% {
        opacity: 0.4;
        transform: scale(1);
    }

    50% {
        opacity: 1;
        transform: scale(1.4);
    }

    100% {
        opacity: 0.4;
        transform: scale(1);
    }
}

/* ── Sections (global) ──────────────────────────────────────────────────── */
:global(section) {
    padding: 0 4vw;
    padding-right: calc(4vw + var(--rail-width));
    display: flex;
    flex-direction: column;
}

:global(.btn) {
    display: inline-block;
    padding: 1rem 2rem;
    border: 1px solid rgba(255, 255, 255, 0.1);
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    color: var(--text-main);
    text-decoration: none;
    background: transparent;
    transition: all 0.3s ease;
}

:global(.btn:hover) {
    background: #fff;
    color: #000;
}

/* ── Footer ─────────────────────────────────────────────────────────────── */


/* ── Mobile ─────────────────────────────────────────────────────────────── */
@media (max-width: 768px) {
    :global(:root) {
        --rail-width: 0px;
    }

    /* On narrow / portrait screens the ticker becomes a horizontal strip
       along the bottom edge instead of being hidden */
    .ticker-wrap {
        top: auto;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 28px;
        border-left: none;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
    }

    .ticker {
        display: block;
        width: max-content;
        writing-mode: horizontal-tb;
        padding-top: 0;
        animation: tickerH 60s linear infinite;
        opacity: 0.5;
    }

    #scroll-hint {
        bottom: calc(4vh + 28px);
    }

    :global(section),
    footer {
        padding-right: 4vw;
    }
}
</style>
