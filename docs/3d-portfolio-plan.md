# 3D Portfolio Plan

Dec 25, 2026 · @Pravartak Ambhore

## Overview

A dark, glossy 3D portfolio where every section is a rounded block in a deck. On load, a green drop falls onto the first block, fills the engraved name, and the name’s radioactive glow lights up the page. Scrolling flips the front block away and brings the next one forward, while one knob beside the deck spins along like a watch crown.

| Item | Decision |
| --- | --- |
| Mockup | [3D Portfolio Mockup](https://claude.ai/artifact/RV7EFRCq4u7swRhv9VroJV): plain three.js reference for the look, intro timing and deck motion |
| Framework | Next.js (App Router) + TypeScript + Tailwind CSS |
| 3D | React Three Fiber, drei, @react-three/postprocessing |
| Motion | GSAP for the intro timeline; a small custom deck controller |
| State | zustand (deck position, intro progress) |
| Fonts | Google Fonts via `next/font`: Space Grotesk, Inter, JetBrains Mono |
| Accent | Lime `#B8F25C`, used as the radioactive glow |
| Hosting | Vercel |

The earlier 2D mockup is kept only as the low-end fallback (see Performance).

## Making the 3D elements

Build every element in code. Nothing in this design needs a modelled asset, and code lets the block resize per screen, animate freely and load with zero model files.

| Element | How to build it | Why code |
| --- | --- | --- |
| Glossy block | A `custom slab geometry (flat front and back caps from a rounded-rectangle Shape, a side wall with smooth normals, and a 0.035 rounded fillet where the faces meet the sides)` + `MeshPhysicalMaterial` with clearcoat | iPhone-style: rounded corners, flat front and back, edges softened by a 0.035 fillet; changes size for phones |
| Engraved name | Name drawn to a canvas texture in Space Grotesk, on a plane on the front face; custom shader for engraved → liquid fill → glow | Fill and glow are shader uniforms GSAP can animate |
| Green drop | Sphere deformed into a teardrop in code + drei `MeshTransmissionMaterial` | Glassy refraction; stretch animated with scale |
| Splash | GPU points with a custom shader, \~250 particles (120 on phones) | Motion computed on the GPU, no per-frame JS |
| Ripple | Two ring meshes on the face, additive blending | Cheap and crisp |
| Scroll wheel | One knob beside the deck, not attached to any block: knurled cylinder + bump map, lime accent ring, short stem pointing at the deck | Spins with deck progress |
| Reflections | drei `Environment` (studio preset or RoomEnvironment) | Gives the gloss something to reflect |

**Blender is optional.** Use it only later, for props code can’t do well, such as a detailed hardware scroll wheel or a logo mark. If you do:

1. Model in Blender, export as `.glb`.
2. Compress with gltf-transform (Draco or Meshopt).
3. Convert to a typed React component with gltfjsx.

Claude Code can drive Blender through a community Blender MCP server, but iterating in code is faster for this design, so start without it.

## Look and materials

One dark, glossy block shape is reused for every section; it switches to a tall card on phones.

| Setting | Desktop (landscape) | Phone (portrait, aspect < 0.85) |
| --- | --- | --- |
| Block size (w × h × depth, scene units) | 3.6 × 2.2 × 0.56 | 2.3 × 3.3 × 0.5 |
| Corner radius (outline; front and back edges get a small 0.035 fillet so they aren’t knife-sharp) | 0.28 | 0.26 |
| Fit on screen | width ≤ 80% of viewport, height ≤ 64% | width ≤ 74%, height ≤ 60% |
| Name layout | one line, 84% of block width | two lines, 82% of block width |
| Scroll wheel | one shared knob 0.22 beyond the block’s right side, at the block’s vertical centre, radius 0.22; stays still while blocks flip | radius 0.17; the block fills 74% of the width to leave room for it |

**Block material** (`MeshPhysicalMaterial`): colour `#0D1014`, metalness 0.3, roughness 0.26, clearcoat 1, clearcoatRoughness 0.18, envMapIntensity 0.12 at the start of the intro, rising to about 0.85. Blur the environment map (PMREM sigma about 0.12) so the shine is broad and soft, with no sharp flares.

**Lighting**

- Rim light: directional, behind and above, always on, so the block’s edges read in the dark.
- Key light: directional, front-right, fades in with the light flood.
- Glow light: lime point light just in front of the name; its intensity follows the glow.

**Post-processing:** Bloom (threshold 1.05 so only the name blooms, radius 0.85 for a wide soft spread, strength 0.2 rising to about 0.75; the name’s liquid colour is lime × (0.2 + glow × 0.95)) and ACES Filmic tone mapping.

**Background:** near-black `#040506` with a soft radial lime haze that fades in during the light flood, plus two layers that fill the space:

- **Grid floor:** a horizontal plane 0.95 units below the block, with thin lime grid lines every 0.7 units that fade out with distance (additive, about 4.5% strength, rising with the flood). A soft lime pool of light sits on the floor under the hero and brightens with the name’s glow.
- **Drifting dust:** about 520 tiny particles (260 on phones), white and lime, rising slowly, swaying and twinkling. They sit behind the front block so they never cross its text, brighten with the flood, and shift slightly with the mouse for parallax.

**Colour tokens:** heading text `#F2F3F5`, body `#C9CDD3`, muted `#9AA0AB`, subtle `#8C929D`, accent `#B8F25C`. Rest pose of each block: rotated −0.06 rad on X and −0.14 rad on Y, so the right side shows.

## Intro

The intro runs 4.7 seconds as one GSAP timeline that drives every value below; skipping jumps the timeline to its end.

| Time | What happens | Values to animate |
| --- | --- | --- |
| 0.0–0.9s | Black screen. The hero block rises from below into the centre, tilted back −0.62 rad so its face points up; only the rim light shows its edges. | block y −4.6 → 0 (ease-out cubic); camera distance ×1.14 → ×1 over 4.4s |
| 0.8–1.4s | A glassy green drop falls from above the screen onto the face, stretching as it speeds up. | drop y +5.5 → impact point (ease-in, like gravity); scale-y 1 → 1.7 |
| 1.4s | Impact: about 250 lime particles burst out, and two ripple rings spread across the face 0.18s apart. | particle age 0 → 1.1s; ring scale 0.05 → 1.55, opacity 0.85 → 0 |
| 1.5–2.6s | Liquid spreads outward from the impact point with a wobbly edge and fills the engraved letters, a dim lime at first. | shader `fill` radius 0 → 2.6 |
| 2.3–2.85s | The name ignites: a fast, uneven flicker, then a steady radioactive glow. | shader `glow` 0 → 1.6 with flicker; bloom strength 0.2 → 0.75; glow light up |
| 2.7–3.8s | Light flood: reflections appear on the block, the key light comes up, the lime haze fills the background. | envMapIntensity 0.12 → 0.85; key light 0 → 1.3; background haze 0 → 1 |
| 2.85–3.85s | The block stands up to face the viewer and turns slightly to show its right side. | rotation x −0.62 → −0.06, y 0 → −0.14 |
| 3.4–4.2s | The badge, role, tagline, brand mark, side dots and scroll hint fade in, as if the light just reached them. | UI opacity 0 → 1 |
| 3.5–4.6s | The other blocks slide forward into the deck behind the hero, already showing their printed content, and the knob grows in beside the deck, spinning. | their depth offset +2.2 → 0 |
| After | The glow pulses gently (±7% at 1.7 rad/s) and the block follows the mouse (±0.06 rad). |  |

**Rules**

- Clicking, tapping, scrolling or pressing any key during the intro skips to the end.
- Returning visitors (flag in `localStorage`) get a 1.5-second version: no drop, the name ignites straight away.
- With `prefers-reduced-motion`, the hero shows fully lit with no intro.
- The name is also a visually hidden `<h1>`, so it is readable before the intro ends.

## Deck navigation

One gesture moves exactly one block, in 0.95 seconds with ease-in-out cubic; input is locked during a move and for 0.3 seconds after it, so trackpad momentum can’t skip blocks.

**Block positions.** Each block k sits at offset `r = k − current`, where `current` animates between whole numbers.

| Offset | Position | Rotation and look |
| --- | --- | --- |
| r = 0 (front) | centre | rest pose, full brightness, follows the mouse |
| r > 0 (behind) | y −0.30·r, z −1.25·r, scale 1 − 0.05·r | x tilt +0.03·r; darker (brightness 1 − 0.3·r); hidden past r = 3.6 |
| −1 ≤ r < 0 (flipping out) | rises 3.4·t and comes 1.8·t toward the camera (t = −r) | tilts back −1.15·t rad, Y turn eases to 0; hidden past t = 1.25 |

**Inputs**

- Mouse wheel or trackpad: accumulate delta, move one block past 40px.
- Touch: swipe up or down more than 40px.
- Keys: ↓, PageDown, Space go forward; ↑, PageUp go back; Home and End jump to the ends.
- Side dots: jump to a section (the move takes 0.25s longer for each extra block).
- The knob: drag it up or down to move (raycast on pointerdown).

**Knob.** One knob sits beside the deck like a watch crown. It belongs to no block, so it stays still while blocks flip. It rotates −2.4 rad per block of progress plus a small extra spin from raw wheel input. Dragging it up moves forward and down moves back (70px per block), with a grab cursor on hover.

**URL.** Each block has a hash (`#about`, `#experience`, `#projects`, `#contact`). Moving updates the hash with `history.replaceState`; loading a URL with a hash skips the intro and opens that block.

## Blocks and content

The deck starts with the hero and ends with Contact; every project gets its own block, so no block ever scrolls inside.

| Block | Hash | What it shows |
| --- | --- | --- |
| Hero | (none) | “Available for work” badge, the engraved glowing name, role “Web Developer · APT Solution”, one-line tagline |
| About | `#about` | Label “01 / About”, a short heading, 2 paragraphs (70 words at most) |
| Experience | `#experience` | Rows of date range, role · company, one line of impact, tech tags; starts with Web Developer at APT Solution, Aug 2026 to now |
| Projects | `#projects` | Three blocks, one per project (hashes #projects, #project-2, #project-3), each with a “1 / 3” counter beside the label. Sample order: IdeaMatcher, URJA Fest website, Haliemas Flowers. Each shows: screenshot, name, year, summary, stack, Live and GitHub links |
| Contact | `#contact` | “Let’s build something.”, lime email button, GitHub, LinkedIn, X and Résumé links |

All text and links live in one file, `src/content/site.ts`, so content changes never touch the 3D code. If a block’s text overflows on a small phone, split it into two blocks rather than shrinking the font below 12px.

## Text on the blocks

All block content is vector text drawn inside the 3D scene with drei `<Text>` (troika-three-text signed-distance fonts), never images. A visually hidden HTML copy handles keyboard, screen readers and search engines.

**Printing the text**

- Each face is a group of drei `<Text>` elements, children of its block at z = depth / 2 + 0.002, laid out in scene units from `site.ts`. Load the page’s fonts (Space Grotesk, Inter) as .woff files through the `font` prop.
- Size text so body copy is at least 12 CSS px on a 360px-wide phone. Use `maxWidth` for wrapping, `anchorX` and `anchorY` for alignment, and `sdfGlyphSize={64}` so edges stay crisp on large screens and mid-flip.
- Pills, the email button and the screenshot frame are flat rounded planes behind the text, not images. Project screenshots are the only real images, loaded as textures.
- Text colour is multiplied by the block’s brightness (0.3 + 0.7 × block brightness) and kept at or below white, so the bloom never halos it. Depth testing stays on, so a block in front hides the text of the blocks behind it.
- Every block’s text is always visible, like a print on its surface; nothing fades during a flip.

**Links**

- Each link is a `<group>` holding its `<Text>` plus an invisible hit plane sized to the text bounds (from `onSync` → `textRenderInfo.blockBounds`), padded to at least a 44px tap target.
- `onPointerOver`: hand cursor and lime colour; `onPointerOut`: restore; `onClick`: open the URL in a new tab with `noopener` (or set `location.href` for `mailto:`). A short press-in (scale 0.97) gives feedback.
- Links respond only on the front block, once it has settled (not mid-flip, intro finished).

**Hidden HTML layer (accessibility and SEO)**

- Render every block as a real `<section>` with its heading, text and `<a>` links inside a visually hidden (sr-only) container, in deck order.
- When a link there gets keyboard focus, move the deck to its block and draw a lime focus ring around the matching 3D link; Enter activates it.
- Screen readers and search engines read this layer; the 3D text is what people see.

The mockup still prints content into textures with an invisible HTML layer for links; the real build replaces those textures with drei `<Text>`.

## Tech stack and project structure

Packages: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `gsap`, `zustand`, `detect-gpu`; dev only: `leva` (tuning sliders) and `r3f-perf`.

```
src/
  app/
    layout.tsx            fonts via next/font, metadata
    page.tsx              loads <Experience /> with dynamic(..., { ssr: false })
  components/
    Experience.tsx        picks 3D or the 2D fallback
    scene/
      Scene.tsx           Canvas, camera fit, lights, Environment, EffectComposer
      Deck.tsx            places blocks from the current offset (useFrame)
      Block.tsx           slab geometry + material + face (drei <Text> + link hit planes)
      Knob.tsx            shared crown beside the deck, drag to move
      NameEngraving.tsx   canvas texture + fill/glow shader
      Drop.tsx            teardrop + MeshTransmissionMaterial
      Splash.tsx          GPU points
      Ripple.tsx          ring meshes
    faces/
      HeroFace.tsx  AboutFace.tsx  ExperienceFace.tsx  ProjectFace.tsx  ContactFace.tsx
    ui/
      SideDots.tsx  ScrollHint.tsx  SkipButton.tsx
    fallback/
      FlatSite.tsx        2D version with the same content
  lib/
    store.ts              zustand: current, target, introProgress, introDone
    intro.ts              the GSAP timeline writing into the store
    input.ts              wheel, touch, keys, hash routing
  content/
    site.ts               all text, links and project data
```

Animate inside `useFrame` by reading the store with `getState()`, so 60fps updates never re-render React components.

## Performance, mobile and accessibility

The site must stay usable on a mid-range Android phone and for people who can’t or don’t want to use the 3D.

**Performance**

- Canvas `dpr={[1, 2]}`; drop to 1.5 when drei `PerformanceMonitor` reports low fps.
- Render the scene at the full device pixel ratio (capped at 2) with 4× multisampling on the composer’s render target, so text and edges stay sharp; bloom at half resolution; `MeshTransmissionMaterial` with 4–6 samples, mounted only while the drop is falling.
- Splash: 250 particles on desktop, 120 on phones.
- Show the hero as plain HTML (name, role, tagline) until WebGL is ready, then start the intro.
- Target: Lighthouse mobile performance 85 or higher; content visible within 2.5 seconds.

**Fallback**

- No WebGL, or `detect-gpu` tier 0–1: render `FlatSite`, the earlier 2D design with the same content.

**Accessibility**

- Every block is a real `<section>` with a heading, in DOM order, so screen readers and keyboard users get a normal page.
- After a move, focus goes to the new block’s heading; side dots are `<button>`s with `aria-label` and `aria-current`.
- `prefers-reduced-motion`: no intro, and moves become 0.35-second crossfades.
- Text contrast at least 4.5:1 against the block surface, including during the light flood.

## Build phases for Claude Code

Build in this order and stop after each phase for review; each phase ends with a check the user can see.

1. **Scene skeleton.** Next.js app, client-only Canvas, camera fit for both block sizes, one glossy block, Environment, bloom, tone mapping.
   - Check: the block looks glossy with visible reflections at 1440px wide and on a 390px phone.
2. **Engraved name.** Canvas texture in Space Grotesk, fill and glow shader, leva sliders for `fill` and `glow`.
   - Check: dragging the sliders shows engraved → liquid → radioactive glow.
3. **Intro.** Rise, drop, splash, ripple, fill, ignite, light flood, block stand-up, UI fade-in, deck slide-in as one GSAP timeline; skip, short repeat-visit version, reduced motion.
   - Check: matches the mockup’s timing; any input skips cleanly to the final state.
4. **Deck.** Block placement from the offset, wheel/touch/keys/dots/knob drag, input lock, hash routing.
   - Check: one gesture moves exactly one block, also with trackpad momentum; back button works.
5. **Faces.** drei \<Text> faces, link hit planes and the hidden HTML layer for every block from `site.ts`, printed content on every block, focus handling.
   - Check: text stays sharp mid-flip; 3D links open on click; tabbing through the hidden layer moves the deck; Tab reaches every link; nothing overflows on a 360px phone.
6. **Fallback and performance.** detect-gpu tiers, FlatSite, PerformanceMonitor, particle counts, half-resolution bloom.
   - Check: Lighthouse mobile performance 85+; FlatSite shows with WebGL disabled.
7. **Deploy** to Vercel and test on a real phone.

## Open questions

These need answers or real content before phase 5.

- [ ] Tagline for the hero (one line)
- [ ] Experience details: stack and impact at APT Solution, plus any freelance or earlier roles
- [ ] Project list in order, with screenshots, years, stacks and links
- [ ] Contact email, social links and résumé PDF
- [ ] Should the drop impact have a sound (muted by default, with a toggle)?
- [ ] Should the 2D fallback reuse the earlier mockup’s design as is?
