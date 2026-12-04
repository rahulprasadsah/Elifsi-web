# Elifsi Technologies Design Direction

Light-first architectural modernism for a contemporary software engineering company. The site reads as the digital headquarters of **Elifsi Technologies Private Limited**—engineering custom digital products, AI systems, and automation for startups, founders, SMBs, and enterprise brands—without inventing clients, history, or vanity metrics.

---

## 1. Principles

1. **Light, authoritative clarity.** Bright `#FFFFFF` and `#F4F5F7` architectural grounds paired with crisp `#0B0E14` ink and `#F51F3D` / `#C8102E` crimson accents.
2. **Architectural structure.** A 12-column grid inside a `1440px` frame (`20 / 32 / 48px` gutters), ruled index rows, and numbered section markers (`01` to `07`).
3. **Every section has its own composition.** Seven distinct compositions on the homepage; zero generic card-grid repetition.
4. **Claims stay true.** All counts come directly from the site's own data. No fabricated logos, fake testimonials, or unverified stats.
5. **Motion explains, never decorates.** Only `transform` and `opacity` are animated, with progressive scroll reveals and `prefers-reduced-motion` support.

---

## 2. Palette (Light-First System)

| Role | Token | Value | Notes |
| --- | --- | --- | --- |
| Primary Ground | `base` | `#FFFFFF` | Hero, Position, Sectors, Closing Enquiry |
| Secondary Ground | `base-soft` | `#F4F5F7` | Capabilities, Method, Footer |
| Deep Light Band | `base-tint` | `#EBEEF3` | Engineering notes & contrast bands |
| Surface | `surface` | `#FAFAFC` | Schematic sheet, matrix cells |
| Ink | `contrast` | `#0B0E14` | Primary typography, rules, primary buttons |
| Muted Ink | `neutral` | `#525866` | Secondary copy, captions, mono labels |
| Accessible Accent | `accent` | `#C8102E` | Small accent text & markers (>= 5.7:1 on white) |
| Brand Fill | `accent-fill` | `#F51F3D` | Elifsi Crimson focal fills, underlines, schematic nodes |

Avoided: heavy dark full-screen backgrounds, decorative gradients, neon glows, pill badges.

---

## 3. Typography

| Voice | Face | Used for |
| --- | --- | --- |
| Display | `Barlow Condensed` (500–700) | Monumental uppercase headlines; row names in indexes |
| Editorial | `Newsreader` (400–500) | Position statement, hero sub-line, engineering note titles |
| Body | `IBM Plex Sans` (400–600) | Running text, UI labels, form inputs |
| Technical | `IBM Plex Mono` (400–500) | Section markers (`01`–`07`), annotations, schematic labels |

---

## 4. Hero Graphic & Navigation

* **Navigation:** Floating translucent light header (`rgba(255,255,255,0.88)` + `backdrop-filter: blur(12px)`) with the Elifsi logo on the left and grouped nav links + primary CTA cleanly aligned on the right.
* **Hero Schematic:** A **code-drawn SVG Software System Architecture Schematic** illustrating Elifsi's 4-tier software stack (*01 Client Interface*, *02 API & Auth Bus*, *03 AI & Automation Engine*, *04 Data & Cloud Persistence*) with animated `hero-draw` signal paths.
