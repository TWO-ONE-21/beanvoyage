# BeanVoyage Design System (Warm Editorial Craft)

> Direction selected by owner: **Warm Editorial Craft** (*Krem Gading + Cokelat Espresso + Terracotta / Hijau Daun*) — replacing the prior dark-obsidian + stage-spotlight theme while preserving 100% of RESTful API logic, database integration, Midtrans/QRIS Dinamis, Biteship shipping, and E-CRM workflows.

---

## 1. Phase 0: Brief
- **Subject:** **BeanVoyage**, an Indonesian single-origin specialty coffee discovery, editorial catalog, and subscription e-commerce application powered by integrated RESTful APIs (Palate Quiz Manhattan Distance matching, E-CRM Smart Merge, Biteship logistics, and EMVCo Dynamic QRIS + Midtrans Sandbox).
- **Audience:** Specialty coffee drinkers in Indonesia exploring origin stories and matching flavor preferences, plus evaluators reviewing live web UI, RESTful API workflows, and print/screenshot documentation for the Mini Skripsi & Booklet.
- **Core Job:** Guide visitors seamlessly from origin story discovery (`/`, `/catalog`, `/story/[id]`) into flavor calibration (`/quiz`), personalized recommendations & retention (`/dashboard`), and verified checkout (`/checkout`), while remaining crystal-clear in sunlight, on mobile screens (`390px`), and in print screenshots.
- **Language & Copy Contract:** Consistent Indonesian (`<html lang="id">`) using polite *"Anda"* register across all public & authenticated pages. Strictly **no em dashes or en dashes** in visible UI copy; use commas, colons, periods, or parentheses.

---

## 2. Phase 1: Concept & Concept Card

### Concepts Explored (3 Territories)
1. **A. Material & Process — *"Buku Lapangan Kurator Kopi (Origin & Roast Herbarium)"***
   - *Anchor:* BeanVoyage stores real agronomic coffee coordinates (`MDPL` elevation, post-harvest method *Giling Basah / Full Washed / Honey / Natural*, farmer names, harvest months, and `1-5` *Acidity* / *Body* vectors for Manhattan Distance scoring).
   - *Rule:* The UI behaves like a living roastery field ledger: crisp hairline `1px` botanical ledger rules, tabular numeric coordinates (`Azeret Mono`), archival stamped origin tags, warm paper/cardstock tonal shifts, and an interactive *Kalibrasi Cita Rasa* preview strip directly connected to origin flavor vectors.
   - *Scores (O/F/Fe/P):* Originality `4`, Fit `5`, Feasibility `5`, Portability `2` (low portability = deeply bound to coffee agronomy).
2. **B. Place & Culture — *"Peta Kontur Vulkanik Kepulauan"***
   - *Anchor:* Indonesian highland volcanic terroir (Gayo, Kintamani, Toraja, Latimojong, Manggarai, Papandayan, Sumbing-Sindoro).
   - *Borrowed detail:* Topographic contour hairline motif (`svg` pattern, zero third-party requests) + elevation elevation meter markers on `/` and `/story/[id]`.
3. **C. Name / Identity — *"Voyage Dispatch (Kartu Pengiriman & Segel Sangrai)"***
   - *Anchor:* The word *Voyage* + live Biteship waybill tracking and EMVCo QRIS checkout.
   - *Borrowed detail:* Custom `/404` stamp copy (*"Koordinat Kebun Tidak Tercatat"*) and checkout/shipment timeline card language.

### Winning Concept Card
```
Idea:        BeanVoyage is an Indonesian roastery field ledger where every single-origin coffee is documented with agronomic coordinates, farmer heritage, and interactive palate calibration.
Metaphor:    Botanical & roast curator's field ledger (linen/parchment sheets, espresso ink, terracotta harvest stamps, pandan-leaf inventory badges).
Signature:   Live interactive "Kalibrasi Rasa Nusantara" tasting ledger strip on `/` (paired with an editorial multi-section showcase and live Manhattan match preview from `DEFAULT_COFFEE_SEED` / DB products), plus seamless curtain transition and framed archival photography on `/catalog` and `/story/[id]`.
Emotion:     Warm, grounded, authoritative craft roastery — inviting and legible on first glance, like opening a numbered specialty coffee tasting booklet.
Motion verb: "Press and settle" (crisp mechanical register like lowering a brass roast-lot stamp onto textured paper: ease.soft / expo.out, zero gratuitous wobble).
Screenshot:  The asymmetrical Ivory Parchment hero of `/` with `Zodiak` display headline "Merangkai Rasa Kopi Nusantara", `beanvoyage-logo-light.svg` mark, volcanic altitude coordinate rail, and live featured origin preview card.
```

---

## 3. Phase 2: Art Direction & Tokens

### Palette (`<= 6` core semantic roles, WCAG AA `>= 4.5:1` verified)
Matches [beanvoyage-logo-light.svg](file:///mnt/shared/project/SIT_2/beanvoyage/public/beanvoyage-logo-light.svg) (`#FAF7F0`, `#16120E`, `#B38520`):
- `--ground`: `#FAF7F0` — Krem Gading (*Warm Parchment Ground*)
- `--surface`: `#F2ECE0` — Kertas Arsip (*Elevated Paper Card / Table Header*)
- `--surface-card`: `#FFFDF8` — Putih Gading (*Clean Form / Modal / QRIS Standee Surface*)
- `--ink`: `#1A1410` — Tinta Espresso (*Primary Text & Outlines — ~16.5:1 contrast on ground*)
- `--ink-soft`: `#463A31` — Cokelat Sangrai (*Body Copy — ~9.2:1 contrast on ground*)
- `--muted`: `#63554A` — Biji Sedang (*Meta, labels, captions — ~6.3:1 on ground, ~5.7:1 on surface; strictly AA compliant everywhere*)
- `--line`: `#D9CEBC` — Garis Ledger (*1px hairlines & grid rules*)
- `--accent`: `#A64B2A` — Terracotta Vulkanik (*Primary Terracotta CTA & active highlight — ~5.4:1 contrast with white ink, ~5.2:1 on ground*)
- `--botanical`: `#2E5238` — Hijau Daun Kopi (*Active status, stock availability, high Match Score badge — ~8.5:1 contrast*)
- `--brass`: `#8C6414` — Perunggu Sangrai (*Logo bronze accent — ~5.0:1 on ground*)
- `--curtain`: `#1A1410` — Tirai Espresso (*Route transition curtain with cream/brass monogram*)

### Typography (Self-Hosted via `next/font/local` in `app/fonts/`)
- **Display (`--f-display`):** `Zodiak` (`400`, `400 italic`, `700`, `700 italic`) — sharp contemporary editorial serif (replaces AI-default Playfair Display). Display tracking `-0.03em` to `-0.04em`, line-height `0.92`–`1.0`.
- **Body & UI (`--f-sans`):** `Switzer` (`400`, `500`, `600`, `700`) — neutral precision grotesk (replaces Inter). Body `16px–18px` (`1.55` leading, measure max `62ch`).
- **Coordinates / Numeric Data (`--f-mono`):** `Azeret Mono` (`400`, `500`) with `font-variant-numeric: tabular-nums` — exclusively for `MDPL`, `Rp`, stock kg, lot IDs (`COFFEE-001`), HTTP methods, and QRIS timers.

### Grid, Shape & Motion Rules
- **Grid:** Container `max-w-7xl` (`1280px`), 12-column desktop ledger (`gap-x-6`), 4-column mobile stack at `390px`. Shared sticky top bar (`Header.tsx`) with active route underline (`aria-current="page"`), skip link `"Lewati ke konten utama"` as the very first focusable element, and accessible mobile menu drawer (`Escape` closes, focus returns).
- **Shape:** Crisp archival corner radius `rounded-[2px]` / `4px` (`--radius: 4px`) for cards/inputs, `rounded-full` strictly reserved for small pills/badges and QRIS channel pills.
- **Hover Vocabulary (`@media (hover: hover)` + `:focus-visible`):**
  1. *Primary CTAs (`bv-btn`):* Horizontal edge-to-edge ink/terracotta sweep + crisp text invert + subtle `-1px` lift on desktop; `:active` scale `0.98` on touch. Never color-only on primary CTAs.
  2. *Nav Links (`bv-nav-link`):* Expanding `1.5px` baseline underline draw from left (`aria-current="page"` holds underline steady).
  3. *Inline Copy Links (`bv-inline-link`):* Underlined at rest (`WCAG 1.4.1`), rises into soft terracotta underline band on hover/focus.
  4. *Origin Photo Frames (`bv-card`):* Inner image zooms smoothly `scale(1) -> scale(1.05)` inside `overflow-hidden` paper frame while ledger badge shifts border/arrow nudges `+4px`.
- **Page Transitions:** Persistent `<Motion />` adapter (`gsap`) intercepts same-origin route links and sweeps `#curtain` (`scaleY: 0 -> 1` from bottom, swap route, `scaleY: 1 -> 0` top reveal), bypassed automatically under `prefers-reduced-motion: reduce`.
- **Idle Motion Decision (`desktop.idleMotion`):** BeanVoyage is a **functional specialty coffee e-commerce + E-CRM dashboard** rather than a WebGL portfolio. On `/`, an ambient subtle slow contour/roast indicator bar stays quiet by default under reduced motion (`prefers-reduced-motion: reduce` -> `moving: false`), while interactive hover/click state changes and the live interactive *Kalibrasi Rasa* ledger carry the life without fighting forms, inputs, or print screenshots.

### Genericness Test Notes
- *Why this avoids the generic "cream + terracotta template":* Every cream/terracotta card trope was replaced with authentic **coffee curator ledger conventions**: monospace `MDPL` coordinates, farmer names, acidity/body visual ledger bars, an interactive home palate-matching drawer powered directly by `DEFAULT_COFFEE_SEED`, full consistency with the existing `beanvoyage-logo-light.svg` brass/espresso mark, and a structured dual-purpose footer & RESTful API explorer integrated into the same archival ledger grammar.
- *Explicit Jury Audit Fixes Baked In:*
  1. `<html lang="id">`, shared `<main id="main" tabIndex={-1}>`, single `<h1>` per route in SSR HTML (`/`, `/catalog`, `/story/[id]`, `/quiz`, `/api-docs`, `/auth/login`, `/auth/register`, `404`).
  2. Server-rendered `/catalog` and `/story/[id]` fetching Supabase / fallback on the server (`supabaseServer.ts`) — zero `"MEMUAT CERITA..."` / `"Dataran Tinggi Aceh"` client flash, mobile LCP `< 2.5s`.
  3. `next/image` with accurate `sizes` & clamped image widths (`&w=1000&q=75`) cutting `/catalog` payload well under `1.5 MB`.
  4. Remove failing `https://grainy-gradients.vercel.app/noise.svg` (HTTP `402`), replace with inline CSS SVG data-URI or subtle CSS dot ledger grain (`0` external requests).
  5. Branded editorial `app/not-found.tsx`, `"Kembali ke Beranda"` exit links (`>= 44px` tap targets) on `/quiz` & `/auth/*`, `min-h-[44px]` accessible back/footer links (`>= 24px` everywhere).
  6. Accessible `<label htmlFor>` on `/quiz` sliders and `/api-docs` URL bar; zero `AuthSessionMissingError` console noise on guest visits (`getSession()` before `getUser()`); zero CLS on `/api-docs`.
  7. Unique per-route `metadata` / `generateMetadata`, valid `1200x630` `opengraph-image.tsx` / `og.png`, `app/icon.svg`, `app/robots.ts`, `app/sitemap.ts`.
