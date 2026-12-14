# Gatherly V3: build brief

V3 is a complete improvement of the V2 site (`gatherly-v3/`, dev server **http://localhost:4200**, already running). **The homepage intro (`components/home/IntroStory.tsx`) is final. Don't touch it unless Kareem asks.** (Revision 6, 2026-11-21, at Kareem's request: its hero headline is now "Creating moments that matter.", which overrides BRIEF.md's "keeps its headline" rule. See `docs/intro-concepts.md`.) Everything after it, and every other page, gets rebuilt to V3 quality.

**Read first:** `docs/BRIEF.md`. Its content rules (section 2), Next.js 16 rules (section 4) and checking routine (section 6) all still apply. This file adds the V3 direction and overrides BRIEF.md where they differ.

## 1. What was wrong with V2 (fix all of this)
1. **Black / near-black sections** don't fit (Kareem). V2 had seven: the homepage game-app showcase, the dark "How it works" bar, the dark category tile, the Holiday Showdown demo and app sections, the dark tile in the facts strip, About's "what we've built", and the footer (now fixed). **V3 rule: no dark surfaces at all.** No `bg-stage`, no `bg-ink` panels, bars, tiles or cards. `ink` is only for text, small buttons (`ButtonLink variant="dark"`) and chips.
2. **Repetition.** The full game-app showcase appeared on three pages, Holiday Showdown was pitched three times on the homepage, and the FAQ appeared everywhere. V3: the **full** app showcase lives on `/holiday-showdown`. Other pages get a compact version that links there.
3. **Too long.** The homepage was about 10,700px after the intro. V3 target: **≤ about 6,500px** at 1440 wide.
4. **Inconsistent heroes** (festive red, coral, ivory). V3: **every inner page uses `PageHero`.**
5. **Hard-to-read small text** (12–13px in cards) and too many eyebrow labels. V3: body ≥ 16px, card text ≥ 15px, eyebrows only where they help.
6. **Duplicate components** (three FAQ lists, three CTA bands, three screenshot frames). V3: one shared kit (below).

## 2. The V3 kit (shared, read-only for agents)
See it rendered at **http://localhost:4200/kit**. Everything is in `components/ui/`:

| Component | Use it for |
|---|---|
| `PageHero` | The hero of every inner page: coral gradient, rings, white text, optional `aside` (image, card, form) and `children` (e.g. a facts strip overlapping its bottom edge). `<em>` in `title` renders as a blush accent. |
| `Section` | Every content section. Tones: `ivory` (default), `white`, `cream`, `sand`, and `glow` (cream with soft peach glows, used for showcases). There are no dark tones on purpose. |
| `SectionIntro` (`brand.tsx`) | Eyebrow + headline + lede at the top of a section |
| `Reveal` | Wrap section content or cards so they fade up on scroll. Use `delay` (ms) to stagger a row. |
| `ScreenFrame` | A real game-app screenshot in a light browser frame (handles the recording crops). Always on light backgrounds. |
| `Steps` | Numbered white step cards (3 or 4) |
| `FaqAccordion` | The only FAQ list. `items` from `content/faq.ts`, plus an optional `defaultOpen` id. |
| `CtaBand` | The coral closing call to action. One per page, near the end. |
| `ShowdownCard` (`cards.tsx`) | The Holiday Showdown product card (`layout="feature"` wide, or `"compact"`) |
| `CategoryCard` (`cards.tsx`) | A category card (visual, number, status, title, pitch, link) |
| `CategoryVisual`, `StatusChip` | A category photo or gradient tile, and its status chip |
| `ButtonLink`, `Chip`, `Eyebrow`, `Fact`/`Todo`, `Arrow`, `Wordmark`, `Swatches` | As in V2 |

Header and footer are in the layout (the footer is now light).

## 3. Look and feel
- Palette: ivory page, white cards, cream/sand/glow alternates, **coral gradient only for heroes and the CtaBand**. Coral and red accents on text, chips and buttons.
- Rhythm: alternate tones between sections. Avoid two identical tones back to back unless it's one visual group.
- Cards: `rounded-[28px]`, white, `ring-1 ring-line/70`, gentle hover lift. Big panels: `rounded-[36px]`.
- Typography: `display` headlines via `SectionIntro` / `PageHero`. Lede `text-lg`/`text-xl` `text-muted`. Generous whitespace.
- Motion: `Reveal` on sections and card grids below the fold; hover lifts. Nothing else.
- Photos and screenshots: `next/image` with real alt text from `/content`. Use the game-app screenshots generously but deliberately; they're the proof.
- Mobile first: check 390 wide (true width via DevTools emulation, see section 6).

## 4. File ownership (4 agents in parallel)
**Read-only for everyone:** `components/ui/**`, `components/site/**`, `components/globe/**`, `components/home/IntroStory.tsx`, `content/**`, `app/layout.tsx`, `app/globals.css`, `app/kit/**`, `lib/**` (behaviour), `vendor/**`, `public/**`, `next.config.ts`, `package.json`, `docs/**`. If you need a change there, say so in your report.

**Don't delete any file.** Old V2 components you stop using stay in place. The lead removes unused files at the end.

| Agent | Owns |
|---|---|
| **Home** | `app/page.tsx`, `components/home/**` (except `IntroStory.tsx`) |
| **Showdown** | `app/holiday-showdown/**`, new `components/showdown/**`. Copy anything you need from `components/experiences/` (`PriceCalculator`, `RoundCard`, `Festive`…) into `components/showdown/`, restyle it there, and import from there. |
| **Experiences** | `app/experiences/**`, `app/self-hosted/**`, `components/experiences/**` (except the files Showdown copies; editing in place is fine since Showdown won't import from this folder) |
| **Company** | `app/about/**`, `app/contact/**`, `app/faq/**`, `app/not-found.tsx`, `components/company/**`, `components/forms/**` (**restyle only**: keep the form logic, validation, presets and API calls exactly as they are) |

## 5. Page plans (starting points, so use judgement and keep it tight)
**Home (after the intro):**
1. Holiday Showdown, this season's team party (`ShowdownCard` feature, short intro)
2. How it works + the app (`glow`): 4 `Steps`, then 3 `ScreenFrame`s (lobby, round 1, festive feud). Headline idea: "A real game show, not a slideshow." This replaces V2's How it works + the black showcase.
3. Experiences: hosted (live) vs self-hosted (coming soon) as two compact panels, then the `CategoryCard` grid, then a link to /experiences
4. Why Gatherly: mission line + the 3 values
5. FAQ teaser (`featuredFaq`, link to /faq)
6. `CtaBand` ("Let's make something fun happen.")

**/holiday-showdown:**
- `PageHero`: name, tagline, price, Book + Watch the demo, product photo/screens as `aside`. Festive touches are welcome (subtle snow dots), but it stays the coral hero.
- A light facts strip (price, 6 rounds / 49 questions, hosted, duration, group size, platforms) overlapping the hero's bottom edge.
- Demo video in a light frame on `glow`
- The six rounds (Round 2 unconfirmed → `Todo`)
- What your team sees (screens, compact)
- Pricing calculator (light)
- Booking `Steps`
- FAQ (holiday-showdown + booking topics)
- `CtaBand`

**/experiences:** `PageHero`; hosted vs self-hosted; `ShowdownCard`; the 7 `CategoryCard`s; `CtaBand`.
**/experiences/[slug]:** `PageHero` (category visual as `aside`); the `ShowdownCard` if available; the concept ideas (light cards, names via `Fact`) with Register interest; other categories (compact); `CtaBand`.
**/self-hosted:** `PageHero`; what it will be (no invented details); hosted vs self-hosted comparison (light); `ShowdownCard compact` ("want something now?"); waitlist `CtaBand`.
**/about:** `PageHero`; story; mission; values; what we've built (light, 2 screens, link to /holiday-showdown); `CtaBand`.
**/contact:** `PageHero` with the form card as `aside`; below it, what happens next (`Steps`, 3) and a short FAQ (`FaqAccordion`, featured).
**/faq:** `PageHero`; `FaqAccordion` per topic (General / Holiday Showdown / Booking); `CtaBand`.
**404:** on-brand and light, with links to Home, Holiday Showdown and Contact.

## 6. Checking (in addition to BRIEF.md section 6)
- **Full-page captures (real scrolling, sticky elements correct):**
  `node /private/tmp/claude-501/-Users-kareem-HEY-TEST/7d02b596-1a6e-4964-a8da-f9daf5dbbfc3/scratchpad/cdp-fullpage.mjs "http://localhost:4200/<route>" /private/tmp/claude-501/gatherly-v3-<agent>-<name>.png 1440 900`
  Use width `390` and height `844` for a true phone. The sticky header repeats in every screen of the stitch; that's expected. For the homepage, pass a start Y of `2250` (after the intro) as the 5th argument.
- `npm run typecheck` and `npx eslint <your paths>` must be clean.
- **Don't restart the dev server.** If a change doesn't show up after a few seconds, say so in your report.
- Search your files for dark surfaces before finishing: `grep -nE "bg-(stage|ink)\b|bg-\[#0|#0d0b14|#272421" <your files>` should only match small buttons or text, never a section, tile or bar.

## 7. Final report
As in BRIEF.md section 7, plus: the old V2 components your pages no longer use, and the page height at 1440 wide.
