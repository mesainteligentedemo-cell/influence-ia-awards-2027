# INFLUENCE IA · AWARDS PLAN 2027
**Objetivo:** ganar el mayor número de premios web del año 2027 — Awwwards (SOTD/SOTM/SOTY), FWA, CSS Design Awards, Lovie, Webby, Flairs DDD II.

**Score target:** 9.5+ Awwwards · SOTM contention real · SOTY aspirational pero alcanzable.

---

## Stack tecnológico

```
Framework      Next.js 15 (App Router, RSC, View Transitions)
3D / WebGL     React Three Fiber + Three.js + custom GLSL shaders
Styling        Tailwind CSS 4 + design tokens custom
Motion         GSAP 3.12 + ScrollTrigger + Lenis smooth scroll
Audio          Tone.js (synth pad + reactive drone + click taps)
Type           Migra Italic (display) + Inter (sans) + Geist Mono (mono)
Hosting        Vercel (Free → Pro)
Domain         victor-ia.com.mx/influence-ia → influence-ia.com (post-win)
Analytics      Vercel Analytics + Plausible
Monitoring     Sentry
```

## Architecture

```
app/
├── layout.tsx           Root: fonts, viewport, theme
├── page.tsx             Home (single-page, 6 sections)
├── 404.tsx              Custom 404 (design statement)
├── trabajo/
│   └── page.tsx         Case study index
├── trabajo/[slug]/
│   └── page.tsx         Individual case study
└── api/
    └── ping/route.ts    Health check

components/
├── Hero.tsx             R3F canvas + obsidian shader
├── HeroShader.tsx       GLSL fluid simulator
├── Servicios.tsx        Capabilities grid (8 chips)
├── Marcas.tsx           Brand portfolio
├── Manifiesto.tsx       Pin-scroll cinematic
├── Trabajo.tsx          Case study list with reveals
├── Closing.tsx          CTA section
├── Footer.tsx           Brand mark + info
├── CursorVoid.tsx       Custom cursor with section variants
├── Loader.tsx           Design-statement loader
├── Nav.tsx              Floating nav with sound toggle
├── ProgressIndicator.tsx 01/06 side rail
└── EasterEggs.tsx       Konami + triple-click + console egg

lib/
├── shaders/
│   ├── obsidian.glsl    Fluid orb shader
│   ├── particles.glsl   Particle field shader
│   └── reveal.glsl      Mask reveal shader
├── audio.ts             Tone.js setup (drone + taps)
├── motion.ts            GSAP + Lenis registration
├── transitions.ts       View Transitions API helpers
├── tokens.ts            Design tokens (colors, fonts, ease)
└── analytics.ts         Plausible + Vercel events
```

## 47 Signature Moves · checklist

### Tier S · obligatorios (6 moves)
- [ ] **S1** Custom cursor con section variants (`cursor-void`, `cursor-read`, `cursor-visit`, `cursor-sound`, `cursor-watch`)
- [ ] **S2** Loader como design statement (Influence·IA italic gigante + frame counter + status string cycling)
- [ ] **S3** Hero con WebGL real-time shader (NO frames pre-renderizados — fluid simulator reactivo a mouse + scroll velocity)
- [ ] **S4** Custom typography stack (Migra Italic + Inter + Geist Mono)
- [ ] **S5** Sound design avanzado (drone + click taps + scroll-velocity modulation + spatial audio en closing)
- [ ] **S6** Page transitions sin white flash (View Transitions API + Lenis + GSAP)

### Tier A · 10 moves
- [ ] **A1** Page transitions implementadas en cada ruta
- [ ] **A2** Kinetic typography moment (H1 escala 80px → 220vh con scroll, 'O' se transforma en orbe)
- [ ] **A3** Pin-scroll dramático en manifiesto (200% pin, content choreographs)
- [ ] **A4** Mask reveals en imágenes (clip-path inset wipes con cyan reveal-bar)
- [ ] **A5** 3 easter eggs (Konami → void mode, console egg, triple-click logo)
- [ ] **A6** Custom 404 (puro negro, cursor blink, audio tone)
- [ ] **A7** Awards strip "Submitting · 2027" en footer
- [ ] **A8** Made-with credits (Three.js · GSAP · Tone.js · Lenis · Migra)
- [ ] **A9** Scroll progress indicator side rail (01/06 numérico)
- [ ] **A10** Magnetic buttons (12px deflection, smooth springs)

### Tier B · 10 moves
- [ ] **B1** Estados diseñados (empty, loading, success, error, hover, focus)
- [ ] **B2** Color discipline (cyan + magenta accents 5-8% del ink total)
- [ ] **B3** Italic estructural (Migra Italic en H1/H2 como brand voice)
- [ ] **B4** Asymmetric layouts (12-col grid, no centered everything)
- [ ] **B5** Cursor variants per section
- [ ] **B6** Hover-reveal copy (footnotes, attribution)
- [ ] **B7** Void mode toggle (3rd theme, particle field)
- [ ] **B8** Loading skeletons OR loading typography
- [ ] **B9** Form micro-states (focus border, label scale, success moment)
- [ ] **B10** Cinematic card hovers (rotateX/Y based on mouse position)

### Tier C · ~25 moves cumulative (polish)
- [ ] tabular-nums en números
- [ ] font-optical-sizing: auto
- [ ] prefers-reduced-motion fallback completo
- [ ] focus-visible brand-matched
- [ ] ::selection cyan/magenta
- [ ] theme-color match
- [ ] OG image custom
- [ ] favicon animado SVG
- [ ] manifest.json PWA-ready
- [ ] hreflang ES/EN
- [ ] semantic HTML (article, section, nav)
- [ ] ARIA labels en icon buttons
- [ ] skip-to-content link
- [ ] sitemap.xml + robots.txt
- [ ] vibration API en mobile interactions
- [ ] console egg (brand mark + ASCII)

---

## Performance budget · NON-NEGOTIABLE

```
LCP                 ≤ 1.5s   mobile 4G fast
INP                 ≤ 100ms  durante scroll-scrub
CLS                 ≤ 0.05
Total weight        ≤ 3.5 MB initial (assets lazy after)
First frame paint   ≤ 800ms
Frame rate scroll   ≥ 58 fps
Lighthouse Perf     ≥ 92 mobile, ≥ 96 desktop
```

Estrategia para llegar:
- Inline first frame WebGL como base64 si necesario
- `font-display: optional` en display font, `swap` en sans
- Code splitting agresivo (dynamic import del shader, lazy del case studies)
- Image optimization: WebP/AVIF servidos por Next.js Image
- Edge functions Vercel para SSR
- Preload critical CSS
- No iframes, no third-party scripts en hero

## Asset generation pipeline

Necesitamos generar los siguientes assets nuevos (vs los actuales del HubSpot):

### Videos (Higgsfield Cinema 3.0 + Seedance 2.0)
1. **Hero loop reactive** — 8s loop perfecto del orbe obsidiana (cuando WebGL no esté disponible, fallback)
2. **Manifesto bg** — 12s loop más sutil, partículas flotando
3. **Case study reels** — 3 videos de 6s cada uno para Víctor-IA, Costa Negra, Pipeline (mock)
4. **Closing wormhole** — 10s zoom-in cinematográfico al frame final

### Imágenes (Nano Banana 2 / Higgsfield Image)
1. **OG image** — composición principal con orbe + brand mark
2. **Trabajo case study covers** (3) — hero shots de cada proyecto
3. **404 backdrop** — escena perdida-en-el-vacío
4. **Particle texture maps** (3) — para los shaders

### Tipografía + iconos
1. **Custom logo lockup SVG** — Influence·IA con animación subtle
2. **6 SVG iconos custom** — uno por servicio (no Lucide / Heroicons)
3. **Awards SVG strip** — los logos de los premios (oficiales)

## Timeline 2027

```
ENERO 2027 · Build sprint 1
  Sem 1-2  Scaffold + design system + Hero R3F + Loader
  Sem 3-4  Servicios + Marcas + Manifiesto pin-scroll

FEBRERO 2027 · Build sprint 2
  Sem 5-6  Trabajo + Closing + Footer
  Sem 7    Sound design + cursor variants + easter eggs
  Sem 8    Page transitions + 404

MARZO 2027 · Polish sprint
  Sem 9    Performance optimization (LCP, INP, CLS)
  Sem 10   Accessibility audit (WCAG 2.2 AA + screen reader)
  Sem 11   Browser testing (Chrome, Safari, Firefox, mobile)
  Sem 12   Asset polish (OG, favicon, 404, manifest)

ABRIL 2027 · Soft launch + first submit
  Sem 13   Deploy a Vercel Pro + custom domain
  Sem 14   Submit Awwwards SOTD intento #1
  Sem 15   Submit CSS Design Awards SOTD
  Sem 16   Submit FWA SOTD

MAYO-AGOSTO 2027 · Ramp submissions
  Sem 17-20  Resubmit Awwwards si no SOTD primer intento
  Sem 21-24  Lovie categorías × 4 + Webby categorías × 4
  Sem 25-28  PR + social campaign tras primeros wins

SEPTIEMBRE-DICIEMBRE 2027 · SOTY push
  Sem 29-36  Si tenemos SOTM → push para Awwwards SOTY
  Sem 37-44  Webby honoree campaign
  Sem 45-52  Flairs DDD II nominación + cierre del año
```

## Costos

```
Vercel Pro          $20/mes × 9 meses        = $180
Domain              $20/año                   = $20
Awwwards × 3        $60 × 3                   = $180
CSS DA              free                      = $0
FWA                 free                      = $0
Lovie × 5 cats      $80 × 5                   = $400
Webby × 5 cats      $395 × 5                  = $1,975
PR / press kit      one-time                  = $500
                                              -------
                                              ~$3,255 USD
```

## Riesgos + mitigaciones

1. **Riesgo:** rebuild es largo, HubSpot vive sin actualizar 6 meses.
   **Mitigación:** mantener HubSpot como landing actual hasta abril, redirect 301 cuando deploye nuevo.

2. **Riesgo:** Shader GLSL puede no correr en Safari iOS viejo.
   **Mitigación:** fallback a frame-scrub canvas (el actual) si `WebGL2RenderingContext` no disponible.

3. **Riesgo:** Performance budget puede no cumplirse con todos los moves activados.
   **Mitigación:** A/B mode para benchmarking; recortar Tier B menos críticos si Lighthouse <90.

4. **Riesgo:** No ganar SOTD al primer intento.
   **Mitigación:** post-mortem inmediato (qué dijo la juror feedback), iterar 2-3 semanas, re-submit.

## Definition of Done · sprint by sprint

Sprint = done cuando:
- Lighthouse mobile Performance ≥ 88
- Toda interacción tiene reduced-motion fallback
- Cero console errors
- 3 personas han probado y nadie reportó "se sintió raro"
- Yo (skill-zenzei) firmo que el sprint está SOTM-tier

---

**Next action:** ejecutar el scaffold (`npm install && npm run dev` después de que termine de escribir los archivos).
