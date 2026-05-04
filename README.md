# INFLUENCE IA · AWARDS 2027

Rebuild de la web `victor-ia.com.mx/influence-ia-mobil` para campaña de premios 2027.

**Target:** Awwwards SOTM/SOTY · FWA · CSS Design Awards · Lovie · Webby · Flairs DDD II.

Plan completo: [`AWARDS-PLAN-2027.md`](./AWARDS-PLAN-2027.md)

---

## Stack

```
Framework      Next.js 15 (App Router)
3D / WebGL     React Three Fiber + Three.js + custom GLSL shaders
Styling        Tailwind CSS 4 + design tokens
Motion         GSAP 3.12 + ScrollTrigger + Lenis
Audio          Tone.js
Type           Migra Italic + Inter + Geist Mono
Hosting        Vercel
```

## Quickstart

```bash
cd "c:/Users/inbou/INFLUENCE-IA-AWARDS-2027"
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Lo que ya está implementado (sprint 1 · primer día)

- ✅ Scaffold Next.js 15 + TS + Tailwind 4
- ✅ Hero con shader GLSL real-time (orbe obsidiana fluida con simplex 4D)
- ✅ Loader como design statement (2.4s ease-out + status string cycling)
- ✅ Custom cursor void (mix-blend-difference + section labels)
- ✅ Smooth scroll Lenis (lerp 0.1 = Apple-tier)
- ✅ GSAP + ScrollTrigger registrados
- ✅ Tone.js drone + tap synth
- ✅ Nav floating con sound toggle
- ✅ Console egg
- ✅ Reduced-motion fallback completo
- ✅ Skip-to-content para accesibilidad
- ✅ Theme color, OG metadata, hreflang ES-MX

## Lo que falta (sprints 2-4)

- [ ] Servicios section (8 chips con corner reveals)
- [ ] Marcas section (cards con door reveal)
- [ ] Manifiesto pin-scroll cinematográfico
- [ ] Trabajo case studies (3 rows con typewriter + digit shuffle)
- [ ] Closing section (CTA + cyan wipe)
- [ ] Footer separado con transición ciega
- [ ] Page transitions (View Transitions API)
- [ ] Custom 404
- [ ] Easter eggs (Konami, triple-click)
- [ ] Magnetic buttons
- [ ] Asset generation (Higgsfield videos + Nano Banana images)

## Pendiente: instalar Migra

Migra es una display font luxury. Versión free está en GitHub: https://github.com/Hofjon/Migra

Descargar `Migra-Italic.woff2` y guardarlo en `/public/fonts/migra-italic.woff2`. El layout ya está cargándolo via @font-face.

## Comandos

```bash
npm run dev         # development
npm run build       # production build
npm run start       # production server
npm run lint        # eslint
npm run lighthouse  # Lighthouse CI (configurar después)
```

## Deploy a Vercel

```bash
npm i -g vercel
vercel
```

Cuando estemos listos para submit awards: `vercel --prod` y conectar custom domain.

---

**Coach:** `skill-zenzei` activo · audit semanal mientras buildeamos.
