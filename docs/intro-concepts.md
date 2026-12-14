# Homepage intro: full-screen scroll story (brainstorm)

**Ask (Kareem, 2026-11-20):** the globe animation should be a full-screen experience that leads into the website, with text over it.

## What it has to do
1. **Hook in the first screen.** The globe plus one short line that makes a remote-team buyer feel seen.
2. **Tell the Gatherly story in 3–4 beats while the animation plays.** The globe, then lights dropping to people, then people linking into a network. The animation already *is* the story ("scattered people → connected team").
3. **Land on the brand hero.** It finishes as the coral "Bringing people together. Making memorable moments." with the CTAs, then hands over to the rest of the site without a jolt.
4. **Never trap a buyer.** The scroll stays short, there's a "Skip intro" control, and the header and "Plan your event" stay reachable throughout.
5. **Degrade gracefully.** With reduced motion it's a static hero, with no WebGL the background and text still work, and it reads fine on phones.

## Concepts

### A: "Night to coral" (sunrise)
Full-screen deep night sky (navy/plum, like the original v1 globe) with the globe glowing. Each beat fades in over it. As the people link up, warmth rises from the bottom and the sky turns into the coral hero gradient, landing on the headline and CTAs. The header is transparent with white text over it.
- ➕ Most cinematic, and closest to the original globe Kareem liked. "Night → warmth" mirrors "alone → together".
- ➕ Ends exactly on the existing brand hero, so the handover to the cream site is seamless.
- ➖ The opening is dark while the brand is warm and light. It needs a careful colour transition, or it looks like two websites.

### B: "Coral all the way"
The same pinned story, but the whole thing happens on the coral gradient (white glow globe).
- ➕ On-brand from the first pixel, and the simplest to build.
- ➖ Less contrast and drama. Five screens of the same coral can feel long.

### C: "Zoom into the site"
The story ends by zooming into one person's laptop, whose screen becomes the website (the game app → the homepage).
- ➕ Memorable.
- ➖ Needs new 3D work inside the globe kit, which is a separate workstream. Heavy on phones and risky for a first version. **Parked for later.**

**Plan:** build A and B as switchable variants, screenshot both at the same scroll points, compare, and keep the stronger one.

## Story beats (shared by A and B)
The text is adapted from the original prototype's own lines ("Every light is a voice", "From anywhere", "Teams that share ideas, not time zones") and turned towards Gatherly and company buyers. Progress is 0 → 1 through the pinned section, and the animation follows the same progress.

| Progress | Animation (kit timeline) | Text |
|---|---|---|
| 0.00–0.18 | Close on the glowing globe | **Your team is everywhere.** Different cities, different time zones, the same video call. *(scroll cue)* |
| 0.20–0.40 | Pull back; lights start dropping | *01 · Every light is a person* **Someone on your team, a laptop away.** |
| 0.42–0.62 | Beams reach the people at their laptops | *02 · From anywhere* **One game code. Everyone's in.** |
| 0.62–0.80 | Platforms link up into a network | *03 · Together* **Teams that share a laugh, not a time zone.** |
| 0.84–1.00 | Wide shot of the whole network (sky has turned coral) | **Bringing people together. Making memorable moments.** + lede + "Plan your team's event" / "See Holiday Showdown" + seasonal chip |

Scroll length: about 3.4 screens of scrolling. After that the section un-pins, its bottom corners round off (36px, as in v1), and the Holiday Showdown feature scrolls up.

## Technical approach
- `components/home/IntroStory.tsx` (client): a tall section holding a **sticky full-screen stage**. The globe kit mounts on the stage in `banner` mode and is driven with `setProgress()` from our own scroll maths, so the text and animation share one progress value (same smoothing as the kit).
- One `requestAnimationFrame` loop writes opacity/transform straight to the panels (no React re-render per frame) and only runs while the section is on screen.
- The stage background is layered (coral base, night layer, rising warm glow), all crossfaded with opacity, which is cheap.
- The header goes transparent with white text while the intro covers it (`html[data-intro]` flag set by the intro).
- `prefers-reduced-motion`: no pinning, just the final hero (CSS only, so it doesn't flash).
- Review aid: `/?intro=0.5` freezes the story at that point (for screenshots and review).

## Decision (2026-11-20): concept A, refined
A and B were built as switchable variants and screenshotted at the same five points. **A wins clearly.** The white globe glow pops on the night sky, while on coral (B) the globe washes out and the text fights the beams. B's code was then removed.

Refinements after reviewing the screenshots:
- **Dusk layer.** Night faded straight into coral looked muddy brown-red, so the sky now goes night → dusk (purple → pink) → coral, which reads as a sunrise.
- **Side-aware globe fade.** The globe layer fades on whichever side the current text is on (left, right or centre), and under the final headline. On phones it softens instead.
- **Soft text scrims.** A faint dark radial behind each beat keeps the words crisp over bright beams.
- **Reduced motion.** It shows only the final hero, with the globe faded behind the text (checked with emulated reduced motion).

Checked at 1440×900 (frozen frames and real scrolling via the DevTools protocol), at a true 390×844 on mobile, and with reduced motion. The header turns transparent over the intro and white again after it, and the stage un-pins with rounded corners into the Holiday Showdown section.

**Next ideas:** concept C (zoom into a laptop that becomes the site) belongs to the globe workstream. Copy tweaks are easy, since the beats are the `BEATS` array at the top of `components/home/IntroStory.tsx`.

## Revision (2026-11-20, after Kareem's feedback): one background, no sky changes
**Feedback:** "the animation switches backgrounds a few times". Night → dusk → coral read as three scene changes on top of the moving globe.

**Change:** the whole story now has **one fixed background**. Five single-background candidates were compared at the opening, middle and final hero:

| Candidate | Verdict |
|---|---|
| Midnight + white glow | Works, but cold, and feels like a different brand |
| Midnight + coral glow | Good glow, still cold |
| **Wine + coral glow** | **Chosen.** Warm and dark in the coral family, so the globe's original coral/gold glow pops (the v1 look Kareem liked), and the final hero sits naturally in it |
| Wine + white glow | Fine, but less on-brand |
| Deep coral + white glow | Low contrast; the final headline gets weak |

Stage background: `radial-gradient(ellipse at 50% 30%, #5b1838, #2c0c22 48%, #12050f)` with the kit's `coral` palette. The final headline's second line is peach ("Making memorable moments."), like the site's other dark sections. **The only background change left is the natural one**: the story un-pins with rounded corners into the cream site.

**Also fixed (found by testing real scrolling):**
- On a fast scroll the text could trail behind and leave a mid-story beat on screen as the stage scrolled away. The text now never trails by more than 0.08 of the story, and it snaps to the final hero once the stage starts to leave.
- The header stays see-through only while the story is pinned. It turns solid as the hero scrolls away, so it no longer overlaps the headline.

## Revision 2 (2026-11-20): Kareem's pick from the globe compare page
**Request:** "clearer people, chat white, coral hero version". On the globe project's compare page (`HEY TEST/compare.html`) that is version **people**, glow **white**, background **coral**, chat **white**.

**Change:**
- Vendored the "people" build (globe working copy `dist/`, built 17:08): bigger, solid, livelier people with light columns, plus heart, sparkle and chat pop-ups.
- Mounted it with `palette: "light"` and `iconColors: { chat: "#ffffff" }` (white bubbles with red typing dots).
- The stage background is the **coral hero gradient** (`bg-hero`) for the whole story. It's still one background with no switches, and it now matches the brand hero exactly.
- The final headline is all white again (peach is too faint on coral). The text scrims are deep red instead of dark, so they read as shade rather than mud on coral.
- The header's four swatch dots get a thin white ring over the intro, so the coral and red dots stay visible.

Checked: 6 story points on desktop, a 390px phone, close-ups of the people and white chat bubbles, the real-scroll hand-off (header turns solid as the story leaves), reduced motion, lint, typecheck and production build.

## Revision 3 (2026-11-20): shorter, a hold at the end, less text
**Request:** "make the scroll intro shorter, and also have an extra tick at the end, I don't think all that text needs to be there".

- **Shorter:** the section went from 440svh to **300svh**, so about 2 screens of scrolling instead of 3.4.
- **Extra tick at the end:** the story plays over the first 80% of the scroll. The last 20% (about 0.4 screens, a few wheel ticks) **holds the final hero still** so it rests before un-pinning. "Skip intro" lands at the start of that hold.
- **Less text:** the three middle lines are gone, because the animation already shows them (people at laptops linking into a network). What's left:
  - the opening hook **"Your team is everywhere."** (no label, no subtitle)
  - the final hero: seasonal chip, headline, a one-line description ("Hosted virtual game shows for remote and hybrid teams. We bring the host, the game and the fun."), and the two CTAs. The duplicate "Welcome to Gatherly" label is removed.
- Timings (story progress) are constants at the top of `IntroStory.tsx`: `STORY_END`, `HOOK_OUT`, `FINAL_IN`, `CUE_OUT`.

Checked: 4 story points on desktop, real scrolling through the hold and the hand-off, a 390px phone, and reduced motion.

## Revision 4 (2026-11-20): one screen
**Request:** "maybe even shorter, somehow?"

- The section went from 300svh to **200svh**, so **one screen of pinned scrolling** (about one long swipe on a phone).
- The story uses the first 75% of it and the hold on the final hero keeps the last 25%, so the "extra tick" survives.
- The hook stays a little longer before fading (`HOOK_OUT` 0.20–0.32), and the text may trail slightly more on fast scrolls (`MAX_LAG` 0.1).
- **The next lever, if it should be shorter still:** autoplay. The story plays by itself over a few seconds on load, and scrolling just moves on into the site. That makes the intro zero scroll, but the visitor waits a few seconds for the hero CTAs instead.

Checked: real scrolling on desktop and on a 390px phone through the hook, the wordless middle, the hero, the hold and the hand-off; lint and build.

## Revision 5 (2026-11-20): a second line, a little longer
**Request:** "maybe longer and have another message after 'Your team is everywhere', saying we gather them together or something like that".

- **Second line: "So we gather them."** It fades in as the light beams reach the people (story 0.36–0.44), sits on the left while they link into a network, and fades out (0.62–0.70) before the hero. Reasons for this wording over "we gather them together":
  - it plays on the name (Gatherly → gather)
  - "So" ties it to "Your team is everywhere." as problem → answer
  - it doesn't repeat the hero's "Bringing people together" a few seconds later
  - easy to swap, it's one line in `IntroStory.tsx`
- **Length:** 250svh, so **1.5 screens** of pinned scrolling (between v7's 2 and v8's 1). The story takes 78% and the final hero holds for the rest.
- The globe fades on the left under the new line (desktop) or softens behind it (phones), like the hero.

## Revision 6 (2026-11-21, V3): North America, "Let's gather.", a new hero, the scene slides right
**Request (Kareem):** start the globe on North America, change the second line to "Let's gather.", make the hero "Creating moments that matter." with new subtext, push the animation right towards the end so the words sit on solid colour with no movement behind them, swap the seasonal chip for a small "Welcome to Gatherly", and keep one button ("Plan your team's event") that goes to the experiences page. Also, in the header: remove the colour dots and make the nav words a little bigger.

- **Globe start:** `globe: { startLongitude: -90 }` is passed to the kit's `mount()`. The kit already merges `options.globe` over its defaults, so the vendored build is unchanged; only its `.d.ts` gained the `globe` option. After that the globe drifts west as before, about 2.6° a second and faster while scrolling.
- **Words:** "Your team is everywhere." → "Let's gather." → eyebrow "Welcome to Gatherly", h1 "Creating moments that matter.", subtext "Interactive virtual team-building experiences for teams everywhere to connect, celebrate, and have fun." The single button is "Plan your team's event" → `/experiences`. The seasonal chip and "See Holiday Showdown" are gone. `site.seasonalBanner` stays in `content/site.ts` but nothing uses it now.
- **Scene slides right under the hero:**
  - **Desktop (≥1024):** while the hero fades in, the canvas slides right by 18% of the width. The layer's mask clears fully up to 54% of the width and is full again by 76%, so the text column (which ends at about 55–57% at every desktop size) sits on plain coral.
  - **Narrower screens:** the canvas slides 25%, the left 35% clears, and the scene fades to 35%.
  - **No seam:** the canvas also fades its own left edge as it moves.
  - The constants are at the top of `IntroStory.tsx` (`HERO_SHIFT`, `HERO_CLEAR`, `HERO_FULL`, `*_NARROW`).
- **Header (all pages):** the four colour dots are gone from the header (they're still in the footer, the About page and the homepage's hosted tile), and the nav links are 15px (were 13px).

Checked:
- The globe start with the text hidden: North America faces front, and the beams drop from the US by "Let's gather.".
- The hero at 1440, 1024 and 390.
- Mid-slide, for seams.
- The hand-off (the header turns solid and the corners round off).
- Reduced motion.
- Typecheck and lint.
- The pre-change state is saved as `versions/v11-2026-11-21/`.

**Follow-up (same day):** Kareem asked for the text "a little more to the left, and less solid, more like fade into it".
- "Let's gather." and the hero block (eyebrow, headline, subtext, button) now sit close to the left edge at every width, not in the centred `wrap`. `STORY_FRAME` is 20px on phones, 4vw on tablets and 3.5vw on desktop, e.g. 45px at 1280 (was 64), 50px at 1440 (was 132) and 67px at 1920 (was 396). A first try that only moved them on screens wider than 1320px wasn't enough. The opening line stays centred and the header is unchanged.
- On desktop the hard clear zone (hidden to 54%, full by 76%) is replaced by a long, eased fade: hidden to 22%, then gradually full by 84% (`HERO_FADE_FROM` / `HERO_FADE_TO`). The scene now shows faintly behind the end of the headline and gets stronger to the right.
- Checked at 1280, 1440 and 1920. Phones are unchanged.

**Follow-up 2 (same day):** Kareem said "instead of solid behind the words, let's still have it a little transparent, with the particles and stuff still; it just feels plain now".
- **Light veil:** the hero mask no longer clears to 0. It holds the scene at `HERO_MIN` = 35% behind the words, then fades up to full between 22% and 84% of the width.
- **Push by enlarging, not sliding:** the scene is now pushed right by enlarging the canvas from its left edge (`HERO_ZOOM` 1.2, or 1.25 on narrow screens) instead of sliding it. Sliding left an empty strip on the left, so the start of the headline would still have been plain. Enlarging moves the globe and people right while particles and grid fill the whole width, and with no slide there's no seam to hide.
- **Phones:** the same veil, at 35% of a layer that fades to 40%.
- Checked at 1440 and 390.
