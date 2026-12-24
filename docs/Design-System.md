# CompressKaro — Design System

The authoritative visual and copy reference. Redesigned 2026-12-24; it replaces the original
prototype's warm-paper, serif and terracotta look.

**The world:** a neighbourhood photocopy shop. A yellow shop board, carbon-ink indigo, and the
coloured sheets of a triplicate form. **The one bold idea:** lettering that physically squeezes,
because that is what the product does. Everything around it stays plain.

---

## 1. Brand & voice

- **Wordmark** (`Wordmark.astro`): `Compress` squeezed (75% width) + `Karo` wide (125%), both 800.
- **Voice: Hinglish, warm, confident.** Shared strings live in `src/lib/copy.ts`.
  - Headline: *"Badi file? Chhoti karo."*
  - Action button: `{Verb} Karo` ("Merge Karo", "Compress Karo")
  - Processing: *"Ho raha hai…"* · Done: *"Ho gaya!"* · Compressed file no smaller:
    *"Pehle se chhoti hai!"* · Error: *"Arre, kuch gadbad ho gayi."*
- **Honest by default.** Never celebrate a compression that didn't shrink the file. The site uses
  Google Analytics, so never claim "zero tracking"; the promise is about *files*.
- Sentence case. No all-caps labels, no arrows in buttons (the font has no `→` glyph).

## 2. Typography

One family: **Anek Latin** (variable, by Indian foundry Ek Type), self-hosted via
`@fontsource-variable/anek-latin/wdth.css`. Weight 100–800, **width 75–125%**.

| Use | Setting |
|---|---|
| Big / before / start | `.wide` (125%), weight 800 |
| Small / after / finished | `.tight` (75%), weight 800 |
| Headings | normal width, 800, line-height 0.9–1.05 |
| Body | 17px/1.5, weight 400; labels 600 |

Width carries meaning, so only use it for size: the headline, the wordmark, *Ho raha hai…*
(narrows from 125% to 75% with real progress), before/after sizes, and the drop title on
drag-over. Step numbers may use `.wide`. *Instrument Serif italic* survives only inside Sign PDF,
where it is the typed signature.

## 3. Color tokens

CSS custom properties in `src/styles/global.css`, switched by `data-theme` on `<html>`
(persisted as `ck-theme`).

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` / `--surface` / `--surface2` | `#f5f5fb` / `#ffffff` / `#ebebf6` | `#100e36` / `#1a184a` / `#25235d` | page / paper / wells |
| `--text` / `--muted` / `--line` | `#17154d` / `#57557f` / `#d3d2e6` | `#f1f0ff` / `#b1afdb` / `#3a3778` | carbon ink |
| `--accent` / `--accent-ink` | `#2b27a8` / `#ffffff` | `#ffd21f` / `#17154d` | anything you press |
| `--board` / `--board-ink` | `#ffd21f` / `#17154d` | `#24216b` / `#ffd21f` | header + hero |
| `--alert` | `#ffe1dc` | `#5c1f2b` | notices |

**Category sheets** — set `data-sheet="<category>"`, then use `bg-(--sheet)`. A tool keeps its
colour everywhere: homepage list, page band, suggestions, similar tools.

| organize | convert | optimize | annotate | image |
|---|---|---|---|---|
| `#c3e0ff` | `#bdeccb` | `#ffe88a` | `#ffc9dc` | `#ffd3ad` |

## 4. Layout & chrome

- One content width: **1240px**, gutter 20px (32px from `md`). Left-aligned; only drop zones centre.
- **Paper is square** (`rounded-sheet`, 3px). **Things you press are rounded** (`rounded-press`, 10px).
  No shadows; borders and colour do the work.
- Header: board colour, wordmark, "All tools", theme toggle. Footer: indigo, every tool by category.
- Hover on tool links inverts to ink. Text links are underlined.

## 5. Homepage anatomy

1. **Board:** headline left, drop sheet right. Dropping a file anywhere on the page lists the tools
   that accept it (`src/lib/suggest.ts`); picking one opens it with the file loaded.
2. **Every tool** on its category sheet, with live search above.
3. How it works (three steps), then FAQs.

## 6. Tool page anatomy (the ToolShell)

Title on the category band; the tool overlaps the band's lower edge. Below it: how-to steps, FAQs,
similar tools. One phase shows at a time:

- **empty** — drop sheet with a "Choose a file" button.
- **ready** — files and previews left, options and action right (sticky). Stacks when there are no
  options or there is long-form text. On phones the action sticks to the bottom of the screen.
- **processing** — *Ho raha hai…* squeezing with real worker progress, bar and percent.
- **done** — result, before/after bar for compress tools, Download, Change settings (keeps files),
  Start over, and *Do more with this file*, which passes the result to another tool.
- **error** — message, Try again (keeps files), Start over.

**File handoff** (`src/lib/handoff.ts`): files cross pages through IndexedDB on the device and are
deleted as the next page reads them.

There is no ad slot; add one only when there is a real ad to show.

## 7. Motion

Only the squeeze runs by itself, once, on the headline. Everything else answers an action or shows
real progress. All of it is disabled under `prefers-reduced-motion`.

## 8. Iconography

Inline SVG, 24px viewBox, `stroke="currentColor"`, stroke-width 1.8 (2 for chrome icons), round
caps/joins, no fills. The prototype defines a ~22-glyph set (merge, split, compress, rotate, crop,
pages, extract, del, img, doc, text, create, annotate, watermark, hash, hf, lock, unlock, sign,
resize, convert, exif, flip) — port as a typed `Icon` component keyed by the same names.

## 9. Output naming (from prototype logic)

`merged.pdf` · `{base}-split.zip` · `{base}-compressed.pdf` · `images.pdf` · `{base}-pages.zip` ·
`{base}.txt` · `{base}.webp` · `{base}-compressed.jpg` · `{base}-resized.png` · `{base}.{fmt}` ·
`{base}-clean.jpg` · `{title}.pdf` · fallback `{base}-{verb}d.pdf`. Done-state size shows real
before/after where compression is involved.

## 10. Accessibility

Semantic landmarks, real buttons and links, labels bound to inputs, 3px focus outlines, a
keyboard-operable drop zone, arrow buttons as the alternative to drag-reorder,
`role="progressbar"`, focus moved to the result heading when work finishes or fails, and WCAG AA
text contrast in both themes.
