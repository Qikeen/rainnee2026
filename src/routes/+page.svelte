<!-- Hero, About, Projects, Pull Quote, Contact — all the RAINE. sections -->
<script lang="ts">
    import { onMount } from 'svelte';

    const projects = [
        {
            label: '01 // PROJECTION MAPPING',
            title: 'PARTICLE_FIELD',
            body: 'A GPU particle system projected onto a floor, driven by optical flow and depth sensing. Feels like a box of sand. Built as a fully modular, documented TOX with NDI input support for MadMapper integration.',
            detail: 'Currently being deployed as a live dance floor installation.',
            href: '/lab/particle-field', cta: 'View Brief'
        },
        {
            label: '02 // SIMULATION + MOTION',
            title: 'PATCH_FALL',
            body: 'Physics simulation to frame-perfect reveal.',
            detail: 'Cloth dynamics, geometry nodes, and 0.000001-level coordinate tuning.',
            href: '/lab/patch-fall', cta: 'View Case Study'
        },
        {
            label: '03 // INTERACTIVE WEB',
            title: 'WITHIN_THE_GLASS',
            body: 'A sequential interactive web experience in Three.js. Video, spatial audio, and 3D interaction layered into an editorial about terrarium ecology and the exotic pet trade.',
            detail: 'Built from scratch when the class lost access to its usual tool.',
            href: '/lab/wtg', cta: 'View Brief'
        },
        {
            label: '04 // STUDIES',
            title: 'LAB_WORK',
            body: 'An ongoing collection of motion graphics, 3D simulation, interactive web builds, and projection mapping studies.',
            detail: 'Updated each semester.',
            href: '/lab', cta: 'Enter Lab'
        }
    ];

    // Pull-quote scroll blur
    let quoteSection: HTMLElement;
    let stepWords: NodeListOf<Element>;
    onMount(() => {
        stepWords = document.querySelectorAll('.step-word');
        const onScroll = () => {
            if (!quoteSection || !stepWords.length) return;
            const rect = quoteSection.getBoundingClientRect();
            const progress = 1 - (rect.top / window.innerHeight);
            const norm = Math.max(0, Math.min(1, (progress - 1) / 0.45));
            stepWords.forEach(w => {
                const el = w as HTMLElement;
                const wp = Math.max(0, Math.min(1, norm * 3));
                el.style.opacity   = (1 - wp).toFixed(2);
                el.style.filter    = `blur(${wp * 12}px)`;
                el.style.transform = `translateY(${-wp * 25}px)`;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    });
</script>

<!-- ── Hero ─────────────────────────────────────────────────────────────── -->
<section class="hero">
    <div>
        <span class="eyebrow">Creative Technologist / Immersive Systems</span>
        <h1>FLUID<br>SIGNALS.</h1>
        <p>
            I work across the full stack, from AV hardware and signal routing to generative
            code and motion design. Every transition is considered, every handoff is intentional.
            Systems designed to disappear.
        </p>
    </div>
</section>

<!-- ── About ─────────────────────────────────────────────────────────────── -->
<section class="about">
    <div class="about-header">
        <span class="about-label">SYSTEM_OVERVIEW</span>
    </div>
    <div class="about-grid">
        <div class="about-main">
            <p class="about-copy">
                I'm a creative technologist currently studying at the
                <span>Bass School of Arts, Humanities and Technology at UT Dallas</span>
                while building systems for international stages. Every tool is just a new language.
                Once you understand the underlying voice, the rest follows. The medium changes, the logic doesn't.
            </p>
            <p class="about-copy">
                I like to start with a rough plan and build until the concept sharpens. The problems
                are always new and I wouldn't have it any other way. What I care about most is the
                stuff nobody notices, the details underneath that hold everything together.
            </p>
        </div>
        <div class="about-sidebar">
            <div>
                <p class="side-body">
                    TOUCHDESIGNER // MADMAPPER // ARDUINO // THREE.JS // SVELTE //
                    BLENDER // ADOBE CC // PRO TOOLS
                </p>
            </div>
        </div>
    </div>
</section>

<!-- ── Projects ──────────────────────────────────────────────────────────── -->
<section class="projects">
    {#each projects as p, i}
        <div class="card" class:even={i % 2 !== 0}>
            <span class="card-label">{p.label}</span>
            <h2>{p.title}</h2>
            <p>{p.body}</p>
            <p class="detail">{p.detail}</p>
            <a href={p.href} class="btn">{p.cta}</a>
        </div>
    {/each}
</section>

<!-- ── Pull quote ────────────────────────────────────────────────────────── -->
<section class="pull-quote" bind:this={quoteSection}>
    <blockquote>
        <span class="step-word">a system so precise it forgets itself.</span>
        <br>only the moment remains.
    </blockquote>
</section>

<!-- ── Contact ───────────────────────────────────────────────────────────── -->
<section class="contact">
    <a href="mailto:hello@rainn.ee" class="contact-link">CONTACT.</a>
</section>

<footer>A SILENT ARCHITECTURE LEAVES NO ARTIFACTS.</footer>


<style>
   /* Hero */
.hero {
    min-height: 100vh;
    justify-content: center;
    align-items: flex-start;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

.eyebrow {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 2rem;
    display: block;
}

h1 {
    font-weight: 900;
    font-size: clamp(52px, 9vw, 96px);
    letter-spacing: -0.05em;
    line-height: 0.82;
    margin-bottom: 2rem;
}

.hero p {
    font-weight: 300;
    font-size: 15px;
    opacity: 0.75;
    line-height: 1.65;
    max-width: 520px;
    letter-spacing: 0.01em;
}

/* About */
.about {
    min-height: 100vh;
    padding-top: 25vh;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

.about-header {
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-top: 4rem;
    margin-bottom: 4rem;
}

.about-label {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.2em;
    color: var(--accent);
    opacity: 0.8;
    display: block;
}

.about-grid {
    display: flex;
    flex-direction: column;
    gap: 4rem;
    max-width: 800px;
}

.about-main {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
}

.about-copy {
    font-size: clamp(18px, 2.2vw, 24px);
    line-height: 1.6;
    font-weight: 200;
    color: rgba(255, 255, 255, 0.85);
}

.about-copy span {
    color: var(--accent);
    font-weight: 700;
}

.about-sidebar {
    display: flex;
    flex-direction: column;
    gap: 3rem;
    padding-top: 2rem;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.side-num {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.3em;
    opacity: 0.3;
    display: block;
    margin-bottom: 0.75rem;
}

.side-body {
    font-size: 11px;
    line-height: 2;
    font-family: var(--font-mono);
    font-weight: 300;
    opacity: 0.5;
    letter-spacing: 0.1em;
}

/* Projects */
.projects {
    min-height: 150vh;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    padding-top: 20vh;
    padding-bottom: 10vh;
}

.card {
    width: 45%;
    min-width: 280px;
    border-left: 1px solid rgba(255, 255, 255, 0.1);
    padding-left: 2rem;
    transition: all 0.4s ease;
    margin-bottom: 15vh;
    pointer-events: auto;
    cursor: pointer;
}

.card.even {
    margin-top: 25vh;
}

.card:hover {
    border-left-color: var(--accent);
    background: rgba(255, 255, 255, 0.02);
}

.card-label {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.3em;
    opacity: 0.35;
    margin-bottom: 1.5rem;
    display: block;
}

.card h2 {
    font-weight: 700;
    font-size: 1.75rem;
    letter-spacing: -0.02em;
    margin-bottom: 1.5rem;
}

.card p {
    font-weight: 300;
    font-size: 13px;
    opacity: 0.48;
    line-height: 1.65;
    margin-bottom: 1rem;
}

.detail {
    font-size: 11px !important;
    opacity: 0.25 !important;
    margin-bottom: 2.5rem !important;
}

/* Pull quote */
.pull-quote {
    padding: 24vh 0 20vh;
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

blockquote {
    font-size: clamp(16px, 2.2vw, 24px);
    font-weight: 300;
    line-height: 1.6;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.45);
    max-width: 800px;
    font-family: var(--font-mono);
    text-transform: lowercase;
    margin-top: 40px;
}

:global(.step-word) {
    display: inline-block;
    transition: opacity 0.3s ease-out, filter 0.3s ease-out, transform 0.3s ease-out;
    will-change: opacity, filter, transform;
}

/* Contact */
.contact {
    min-height: 60vh;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding-bottom: 10vh;
}

.contact-link {
    font-weight: 900;
    font-size: clamp(40px, 8vw, 72px);
    text-decoration: none;
    color: var(--text-main);
    transition: color 0.4s ease;
    letter-spacing: -0.05em;
    pointer-events: auto;
}

.contact-link:hover {
    color: var(--accent);
}

footer {
    display: block;
    padding: 12vh 4vw;
    padding-right: calc(4vw + var(--rail-width));
    text-align: center;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.8em;
    opacity: 0.2;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    text-transform: uppercase;
    line-height: 2;
}

@media (max-width: 768px) {
    .projects {
        flex-direction: column;
    }

    .card {
        width: 100%;
        margin-top: 0 !important;
    }
}
</style>
