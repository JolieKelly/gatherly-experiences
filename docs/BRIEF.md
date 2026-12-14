# Gatherly V2: build brief

Gatherly V2 is a ground-up rebuild of https://gatherlyexperiences.com as a **local** Next.js site. A backend (real bookings, payments, database) comes later; for now forms save to a local file. V2 is **separate from the globe animation project** in the parent folder: never import from, edit or serve anything outside `gatherly-v2/`.

## 1. Read first (business context)
All in the parent folder `/Users/kareem/HEY TEST/`:
- `CLAUDE.md`: core facts
- `gatherly-context/01-business/overview.md`: what Gatherly is and who it's for
- `gatherly-context/02-product/holiday-showdown.md`: the live product and the game app
- `gatherly-context/03-brand/voice-and-messaging.md` and `visual-identity.md`
- `gatherly-context/04-website/known-issues.md`: what V1 got wrong (V2 must fix these)
- Reference V1 (frozen, don't edit): `versions/v1-2026-11-20/live-site/` and `versions/v1-2026-11-20/screenshots/live-site-home.png`

**Decisions that shape V2:**
- **Companies first.** The buyer is an HR lead, office manager, team lead or EA booking for a remote/hybrid team. Lead with teams; friends and family are a secondary mention.
- **Holiday Showdown is the hero product** ($25 CAD per person, the only bookable experience, and it's December booking season). It should be one click from anywhere.
- **The game app is the differentiator.** Gatherly built its own browser game-show app (join with a code, themed stages, host-controlled reveals, points). Show the real screenshots (`content/app-screens.ts`).
- **The homepage hero keeps its headline:** "Bringing people together. Making memorable moments." with the 3D globe animation on the coral gradient.
- Every call to action goes to the **enquiry form** at `/contact` (not `mailto:`), with context in the query string:
  - `/contact?experience=holiday-showdown`
  - `/contact?interest=<category-slug>` (register interest in an in-development category)
  - `/contact?type=waitlist` (self-hosted waitlist)

## 2. Content rules (strict)
- **All facts come from `/content`** (`site.ts`, `holiday-showdown.ts`, `categories.ts`, `faq.ts`, `app-screens.ts`). Don't hard-code prices, round names, emails or product facts in pages. You may write new marketing copy (headlines, ledes, section text) in the brand voice.
- **Unconfirmed facts:** anything with `confirmed: false` MUST be rendered with `<Fact fact={...} />` from `@/components/ui/Todo`. If you write new copy that states something we don't know for sure (duration, group size, platforms, process, team, guarantees), wrap it in `<Todo note="what to confirm">…</Todo>`. Review mode (`?review`) highlights these for Kareem.
- **Never invent proof.** No testimonials, client names or logos, ratings, "X events hosted", awards, team bios, or partner names. If a layout needs proof, use real things: the game-app screenshots, the demo video, the six rounds, the price.
- Don't claim a location or country (not confirmed). Prices are "$25 CAD per person".
- Brand voice: warm, upbeat, plain-spoken, short sentences. Two-line headlines. UPPERCASE eyebrow labels. Arrow on every CTA. Canadian spelling where it matters ("honour", "colour").
- No em-dash "fake drama" phrasing, no exclamation-mark spam, no clichés like "unleash" or "elevate".

## 3. Design system (use it, don't reinvent it)
Tokens (Tailwind classes) from `app/globals.css`:
- Colours: `ink` #272421, `ivory` #f7f0e7 (page background), `cream`, `sand`, `blush`, `peach`, `coral`, `red` #f04f47 (primary accent), `rose`, `flame`, `muted` (secondary text), `line` (borders), `stage` (near-black, for game-app sections).
- Fonts: `font-display` (Manrope, headlines) and `font-sans` (DM Sans, body; default).
- Utilities: `wrap` (page width + side padding; use on every section's inner container), `bg-hero` (coral→red gradient), `eyebrow`, `display` (big tight Manrope headline: add a size like `text-[clamp(40px,5.2vw,72px)]`).

Components (import, don't copy):
- `@/components/ui/Button`: `ButtonLink` (href, variant `dark|coral|light|outline|outline-light`, size `md|lg`, arrow by default) and `Button` (for forms).
- `@/components/ui/brand`: `Wordmark`, `Swatches`, `Eyebrow`, `SectionIntro` (eyebrow + headline + lede; put `<em>` in the title for the italic accent line), `Chip` (`live|neutral|light`).
- `@/components/ui/Todo`: `Todo`, `Fact`.
- `@/components/ui/Arrow`.
- `@/components/globe/GlobeSection`: a `<section>` with the globe animation behind its content. Give it `bg-hero relative overflow-hidden`, and keep content in a `relative z-10` container. Options: `globe={{ shiftX: 0.24, range: [0.55, 1] }}`. **Homepage hero only.**
- Header and footer are already in `app/layout.tsx`. Don't add your own.

Look and feel (match V1 and push it further):
- Sections: generous vertical rhythm (`py-24 md:py-32`). Alternate `bg-ivory` (default), `bg-white` and `bg-cream`. Use a coral `bg-hero` band for big CTAs, and the dark `bg-stage` for game-app showcases.
- Big rounded panels: `rounded-[36px]`. Cards: `rounded-[28px]`, white, with a hairline `ring-1 ring-line` or soft shadow, and a gentle hover lift.
- Numbered items "01", "02" in small bold text, as V1 did.
- Headlines are huge and tight (`display`). Body text is `text-muted`, `text-lg leading-relaxed`.
- Photos: `next/image`, rounded, `object-cover`, with real `alt` text from `/content`. The Wellness category has `image: null`, so render a branded gradient tile (e.g. `bg-gradient-to-br from-blush to-peach` plus the category number) instead of a photo.
- Game-app screenshots: show inside a rounded "device"/browser frame on a dark stage. They're cropped screen recordings, so use `object-cover`.
- Motion: subtle (hover lifts, fades). Respect `prefers-reduced-motion` (globals.css already shortens transitions). No scroll-jacking, and no animation libraries.
- Responsive: must look right at 375px, 768px and 1440px. Accessible: semantic HTML, one `h1` per page, alt text, labelled form fields, visible focus.

## 4. Next.js 16.4 rules (this version differs from what you may know)
Docs are bundled at `node_modules/next/dist/docs/01-app/`. Read the relevant file when unsure.
- **Cache Components is ON** (`cacheComponents: true`). Consequences:
  - Don't read `searchParams` in server pages. Read the query in a small client component with `useSearchParams()`, and wrap that component in `<Suspense fallback={…}>`.
  - No `new Date()`, `Date.now()` or `Math.random()` in server components (prerender error). Use them only in client components or route handlers.
  - Don't export `runtime`, `dynamic` or `revalidate` route segment configs.
- `params` is a **Promise**. Type pages with the global helper `PageProps<'/experiences/[slug]'>` and `const { slug } = await props.params`.
- Dynamic routes need `generateStaticParams` returning **at least one** param, plus `notFound()` for unknown slugs. Use `generateMetadata` for per-page titles.
- Every page exports `metadata` (or `generateMetadata`) with a specific `title` (the layout template adds " | Gatherly") and `description`.
- Use `next/link` for internal links and `next/image` for images (with `width`/`height`, or `fill` + `sizes`).
- Server components by default. Add `"use client"` only to small interactive leaves (forms, calculators, accordions that need state).
- No new npm dependencies.

## 5. File ownership (agents work in parallel)
**Shared and read-only for agents:** `app/layout.tsx`, `app/globals.css`, `content/**`, `components/ui/**`, `components/site/**`, `components/globe/**`, `vendor/**`, `next.config.ts`, `package.json`, `public/**`, `docs/**`. If you need a change in one of these, **don't make it**: describe it in your final report.

| Agent | Owns (create/edit only these) |
|---|---|
| **Home** | `app/page.tsx`, `components/home/**` |
| **Experiences** | `app/holiday-showdown/**`, `app/experiences/**`, `app/self-hosted/**`, `components/experiences/**` |
| **Company** | `app/about/**`, `app/contact/**`, `app/faq/**`, `app/api/**`, `app/not-found.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.svg`, `app/opengraph-image.tsx`, `components/company/**`, `components/forms/**`, `lib/**` |

You may link to pages other agents own. Routes that will exist: `/`, `/holiday-showdown`, `/experiences`, `/experiences/[slug]` (7 slugs in `content/categories.ts`), `/self-hosted`, `/about`, `/contact`, `/faq`.

## 6. Checking your work
- A dev server is **already running at http://localhost:4100** with hot reload. **Don't start another one, and don't run `next build`.**
- Type check: `npm run typecheck`. Lint your files: `npx eslint <your paths>`. Both must be clean for your files.
- Fetch a page: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4100/your-route`
- Screenshot (WebGL on, review mode on), using **your own** profile dir and output path:
  ```
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/private/tmp/claude-501/gatherly-v2-<agent>-chrome --hide-scrollbars --window-size=1440,900 --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=15000 --screenshot=/private/tmp/claude-501/gatherly-v2-<agent>-<name>.png "http://localhost:4100/<route>?review"
  ```
  Use `--window-size=390,844` for mobile. A tall size like `1440,4000` captures the full page. Look at your screenshots and fix what looks off.

## 7. Final report (your last message)
1. Files created or changed
2. What each page contains (section by section, one line each)
3. Anything you wrapped in `<Todo>` (what needs confirming)
4. Requested changes to shared files, if any
5. Known issues or anything unfinished
