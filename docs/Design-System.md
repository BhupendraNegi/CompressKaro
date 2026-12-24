# CompressKaro — Design System

The authoritative visual and copy reference. Rewritten 2026-12-24; it replaces the short-lived
"photocopy shop" look (yellow board, stretched lettering), which read as loud and inconsistent.

**The goal:** people hand this site bank statements and ID scans, so it should look calm, plain and
dependable. White and light grey, one blue, one typeface, the same few components everywhere.

**What it is based on:** iLovePDF, Smallpdf, PDF24 and TinyPNG all use one typeface at one width,
a light page, a single action colour, bordered tool cards and a headline that says what the site
does. [NN/g on trustworthy design](https://www.nngroup.com/articles/trustworthy-design/) asks for
organised layout, white space and meaningful labels over clever ones. The
[DWP upload research](https://design-system.dwp.gov.uk/research/file-upload/discoverable) asks for
an always-visible drop zone with a solid "Choose files" button in it.

---

## 1. Brand & voice

- **Wordmark** (`Wordmark.astro`): the blue mark from `public/favicon.svg` + "CompressKaro", bold.
- **Plain English explains; Hinglish responds.** Headlines, descriptions and labels say exactly what
  something is. Hinglish lives in actions and status. Shared strings are in `src/lib/copy.ts`.
  - Headline: *"Free PDF and image tools that keep your files private"*
  - Action button: `{Verb} Karo` ("Merge Karo", "Compress Karo")
  - Processing: *"Ho raha hai…"* · Done: *"Ho gaya!"* · Compressed file no smaller:
    *"Pehle se chhoti hai!"* · Error: *"Arre, kuch gadbad ho gayi."*
- **Honest by default.** Never celebrate a compression that didn't shrink the file. The site uses
  Google Analytics, so never claim "zero tracking"; the promise is about *files*.
- Sentence case. No all-caps labels, no arrows in buttons.

## 2. Typography

One family at one width: **Figtree** (variable, self-hosted via `@fontsource-variable/figtree`).
**Five sizes only.** Don't write one-off sizes (`text-[…]`) in components.

| Class | Size | Weight | Use |
|---|---|---|---|
| `t-h1` | 30–42px | 700 | page title, once per page |
| `t-h2` | 22–26px | 700 | section titles, drop zone title, result title |
| `t-h3` / `text-lg` | 18px | 600 / 400 | group and card titles / the line under a page title |
| body | 16px | 400; 500–600 for labels and names | everything else |
| `text-sm` | 14px | 400 | descriptions, hints, footer |

Two exceptions: the wordmark (20px), and *Instrument Serif italic* inside Sign PDF, where it is the
typed signature itself.

## 3. Color tokens

CSS custom properties in `src/styles/global.css`, switched by `data-theme` on `<html>`
(persisted as `ck-theme`).

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` / `--surface` / `--surface2` | `#f6f8fb` / `#ffffff` / `#edf0f5` | `#10151e` / `#181f2b` / `#232c3b` | page / cards / wells |
| `--text` / `--muted` | `#172033` / `#536075` | `#e9edf4` / `#a6b0c1` | text |
| `--line` / `--line-strong` | `#dde2ea` / `#7f8a9d` | `#2f394a` / `#75829a` | card edges / inputs, drop zones, secondary buttons |
| `--accent` / `--accent-ink` / `--accent-soft` | `#1d4fd7` / `#ffffff` / `#eaf0fe` | `#8cb0ff` / `#0e1a33` / `#212f4d` | anything you press / hover and selected |
| `--success` | `#15734a` | `#6fd3a3` | finished work, size saved |
| `--alert` / `--alert-line` | `#fff4e0` / `#e0b260` | `#3a2f1a` / `#7d6432` | notices |

Blue means "you can press this"; don't use it for decoration. **Category colour appears only on the
40px icon tile** (`data-category` + `.icon-tile`): organize blue, convert green, optimize amber,
annotate violet, image teal.

## 4. Layout & components

- One content width, `.wrap` (1184px including gutters; 20px gutter, 32px from `md`). Page titles
  and drop zones are centred; everything else is left-aligned.
- Shared classes in `global.css`: `.card`, `.btn` + `.btn-primary` / `.btn-secondary`, `.btn-link`,
  `.field`, `.dropzone`, `.icon-tile`, `.step`. Use these before writing new styles.
- Radius: 12px cards (`rounded-card`), 8px controls (`rounded-control`), 4px small parts
  (`rounded-small`). Borders, not shadows.
- One primary button per view.
- Header: wordmark, four popular tools (from `lg`), "All tools", theme toggle. Footer: every tool by
  category.

## 5. Homepage anatomy

1. Headline, one-sentence promise, drop zone. Dropping a file anywhere on the page lists the tools
   that accept it (`src/lib/suggest.ts`); picking one opens it with the file loaded. Below `lg`,
   popular tools are linked here because the header has no room for them.
2. **All tools:** search, then a card per tool grouped by job (`homeGroups` in the registry).
3. How it works (three steps), then FAQs.

## 6. Tool page anatomy (the ToolShell)

Breadcrumb, centred title and description, then the tool. Below it: how-to steps, FAQs, similar
tools. One phase shows at a time:

- **empty** — drop zone with a "Choose a file" button.
- **ready** — files and previews left, options and action right (sticky). Stacks when there are no
  options or there is long-form text. On phones the action sticks to the bottom of the screen.
- **processing** — *Ho raha hai…*, percent and a bar driven by real worker progress.
- **done** — result, before/after bar for compress tools, Download, Change settings (keeps files),
  Start over, and *Do more with this file*, which passes the result to another tool.
- **error** — message, Try again (keeps files), Start over.

**File handoff** (`src/lib/handoff.ts`): files cross pages through IndexedDB on the device and are
deleted as the next page reads them.

There is no ad slot; add one only when there is a real ad to show.

## 7. Motion

Nothing moves by itself. Colour changes on hover (150ms), progress, and the before/after bar are the
only motion, and all of it is disabled under `prefers-reduced-motion`.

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

Semantic landmarks, real buttons and links, labels bound to inputs, 2px focus outlines, a
keyboard-operable drop zone, arrow buttons as the alternative to drag-reorder,
`role="progressbar"`, focus moved to the result heading when work finishes or fails, and WCAG AA
text contrast in both themes.
