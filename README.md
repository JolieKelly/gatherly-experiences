# Gatherly V3 (local)

V3 of the rebuild of [gatherlyexperiences.com](https://gatherlyexperiences.com), built for companies booking virtual team events. It's a copy of V2 final (`../gatherly-v2`, port 4100) with everything after the intro rebuilt. It runs locally for now. A real backend (bookings, payments, database) comes later.

This project is **separate from the globe animation project** in the parent folder. It has its own dependencies, its own dev server (port **4200**; V2 runs on 4100, the globe project on 5173), and its own copy of the globe animation in `vendor/globe-scroll/`.

## What's new in V3 (vs V2)
- **Same intro.** The full-screen globe story is unchanged from V2 final.
- **No dark sections anywhere.** V2 had seven near-black blocks, including the footer. The game-app screenshots now sit in light frames on warm backgrounds.
- **One shared kit** (`components/ui/`, rendered at `/kit`): `PageHero`, `Section`, `ScreenFrame`, `Steps`, `FaqAccordion`, `CtaBand`, `ShowdownCard`, `CategoryCard`, `Reveal`. Every page is built from it.
- **Every inner page uses the same hero**: coral gradient with the globe's orbit rings, and every page ends with the coral `CtaBand`.
- **Tighter pages:** the homepage after the intro went from about 10,700px to about 6,400px, and /holiday-showdown from 9,200px to 7,200px. The full app showcase lives only on /holiday-showdown.
- **Readability:** body text ≥ 16px and form inputs 16px (so iPhones don't zoom), with fewer eyebrow labels.
- **Gentle fade-up** as sections scroll in (off with reduced motion).
- The brief is `docs/BRIEF-V3.md`; the V2 brief is `docs/BRIEF.md`.

## Review fixes (2026-11-21, night)

An independent review of E1–E4 and the sales kit found the site describing the old app in places and contradicting itself on payment, the December window and names on screen. The supervisor's decisions **D1–D4** (logged in `gatherly-context/06-growth/decisions-log.md`) apply everywhere:

- **D1: the site describes the new Holiday Showdown** (`gatherly-context/02-product/games/holiday-showdown/design.md`). Which app runs December is still open (kit F1), so every claim that depends on the new show is a `toConfirm` and highlights under `?review`: own phone, team answer by backing, countdown finale, about 30 questions, names on screen. FAQ JSON-LD stays confirmed-only (checked on every page).
- **D2: one payment rule** (`hs.facts.payment`, `hs.terms`): confirm the final headcount 5 business days before; we invoice that number, due 3 business days before; anyone extra on the day is added afterwards at $25 each; plus applicable taxes. Nobody pays before the number is final.
- **D3: one December window** (`booking.season`): standard dates until Fri Dec 18; book by Fri Dec 11; Dec 21–Jan 4 by request.
- **D4:** only the champions' first names on screen (organizer can opt out); recap the next business day.

**What changed on the site**
- **No old-app pictures left on public pages.** `components/showdown/ShowViews.tsx` draws five moments of the new show (join, pick and back your team, the reveal, the Final Countdown, the champions) with the sample round's own `Stage` and a light phone. They're on /holiday-showdown (hero and "What your team sees"), /about, the homepage's "How it works", the product card and the two holiday occasion heroes. The question is R1-11 (90-minute show only, already on the page). The demo video and `content/app-screens.ts` are now used only by `/kit`.
- **Each fact once per page.** The facts strip carries length, size and call (with their details); the quote card carries the booking rules. /holiday-showdown is now hero → strip + sample round → what your team sees (five moments, six rounds) → questions → what's included + quote. The two holiday occasion pages are hero → strip + ideas → **quote** → on the day → questions. Their closing CtaBand is gone (the quote is the close).
- **Phone heights (390px):** /holiday-showdown 16,858 → 8,056; /virtual-holiday-party 17,095 → 7,684; /virtual-end-of-year-party 16,927 → 8,012. Laptop (1440) and the other pages are in `docs/fix-screens/README.md`.
- **Quote card:** exact team split for every headcount; "needs at least 4 players" once; optional video call and notes folded away; a one-line time zone ("Time zone: Ontario and Quebec (ET) · Change") when the browser's zone is known; a curated list by place (Canada, US, 17 world zones) plus a searchable "Other time zone…".
- **Sample round:** on a phone, "Start the show" is in view when "Play a round" lands (rules now follow the button there).
- **Enquiries record their page** (`source`), and the onboarding page registers "Onboarding socials" (`interest:onboarding`, `occasionInterests` in `lib/enquiries.ts`).
- **Footer** is two columns on phones; the CtaBand is a little tighter on phones.
- Screenshots: `docs/fix-screens/`. Rollback: `versions/v16-2026-11-21/`.

## Playable sample round (added 2026-11-21, overnight E1)

**http://localhost:4200/holiday-showdown#sample-round**

A solo, in-browser slice of Holiday Showdown, styled like the real show: the marquee frame of bulbs and a different room for each round (spec 02). Visitors play 4 real questions, about 2 minutes:

| # | Round | Item | Format | Why this item |
|---|---|---|---|---|
| 1 | 1 · Holiday Brain Freeze | R1-10 Santa's postal code (H0H 0H0) | Multiple choice; in-house envelope picture at the reveal | 90-minute show only |
| 2 | 1 · Holiday Brain Freeze | R1-08 Five golden rings | Multiple choice; picture from Kareem's draft (`image22`) | December spare |
| 3 | 2 · Decode the Decor | R2-07 Wish list | Picture puzzle, typed; blanks, first letters at 20 s, a host nudge at 15 s | December spare |
| 4 | 6 · The Final Countdown | R6-Z05 Evergreen branch | Zoom-out picture (Kareem's `image5`), typed, 3 → 2 → 1 for 30/20/10 | 90-minute show only |

None of these is in the December 60-minute show, so the sample can't spoil a booked show. Wording, answers, aliases and facts come from specs 03 and 04.

**How it behaves**
- **States:** intro → round card → question (countdown) → "Locked in" or "Time's up!" → reveal (answer marked, then the picture and the answer card with the fact and a host line) → … → final score. The final score has a breakdown and three buttons:
  - **Book Holiday Showdown**, which scrolls to the instant quote below (`#book`, added by E3; it was `/contact?experience=holiday-showdown`)
  - **Share your score**: the share sheet on phones, the clipboard on laptops, or a copy field if neither works
  - **Play again**
- **Typed answers forgive spelling but not meaning.** `lib/answer-match.ts` is a port of the games engine's matcher plus the Holiday Showdown rules (spec 01 §6, spec 03 M1–M5):
  - typos by word length, spacing and plurals all count ("wintr wonderland", "wishlsit", "pine neddles")
  - "xmas" counts as "christmas"
  - extra words around a right answer count
  - each item's reject list always wins ("snow", "star list")
  - two answers in one box never count
  - kind near-miss lines explain a wrong answer
- **Round 6** locks at the step you choose. If time runs out with an answer typed in, it locks at step 1 for 10 points (spec 01).
- **The clock pauses** when the stage is scrolled off screen or the tab is hidden. "Relaxed timers" gives 50% more time.
- **Pictures** are preloaded when the stage first scrolls into view.
  - A slow picture shows a loading state.
  - A failed reveal picture still shows the answer card.
  - If the countdown picture fails, the round card offers "Try again" or "Skip to my score", and the score is then counted out of the remaining maximum.
- **Accessibility:**
  - focus moves to each new screen's heading (or to the answer box on laptops)
  - a polite live region announces steps, hints, "Locked in" and results
  - options are real radio buttons; on laptops, press A–D, then Enter
  - answer states never rely on colour alone (check, cross and lock icons, plus "Answer" and "Your pick" labels)
  - reduced motion stills every animation
  - no horizontal overflow at 320px
- **Best score** is remembered on the device (`localStorage`; nothing breaks without it).
- The stage keeps the show's dark rooms as product media. It's the one exception to V3's "no dark surfaces" rule, and it's logged in the decisions log. The closing screen is light.

**Tested** (headless Chrome, 2026-11-21):
- **Phone, 390×844:** a right answer, a wrong answer, "wishlsit" accepted, "pine neddles" locked at step 2 for +20, final score 40/60, share, replay.
- **Laptop, 1440×900:** A then Enter on the keyboard, a time-out with no answer, "wish lst" accepted, "evergren" auto-locked at step 1 for +10, final score 30/60.
- **Edge cases:**
  - relaxed timers
  - pause while scrolled away
  - empty lock
  - a hedged answer
  - blocked pictures
  - reduced motion
  - 320px and 820px widths
- **Production build:** played on a copy of the build. No page errors anywhere.

Screenshots: `docs/sample-round-screens/`.

**Where it lives:**
- `components/showdown/sample-round/` (`SampleRound.tsx` is the state machine and screens, `stage.tsx` the marquee, rooms and timers, `art.tsx` the in-house art)
- `content/sample-round.ts` (questions)
- `lib/answer-match.ts`
- `public/images/sample-round/`
- animation classes `sr-*` in `app/globals.css`

**To change a question:** edit `content/sample-round.ts`. Keep to spares or 90-minute items, and check that `components/showdown/sample-round/art.tsx` has the art if it's drawn in-house.

## Instant quote and booking request (added 2026-11-21, overnight E3)

**http://localhost:4200/holiday-showdown#book** (on the product page) and **http://localhost:4200/contact** (the header's "Plan your event"; opens on the quote by default).

Replaces "email us and wait" for Holiday Showdown with one card that works out the price as you go:

1. **When.** A month calendar (keyboard and screen-reader friendly), a start time (8:00 am to 8:00 pm, every 30 minutes, on the organizer's own clock) and a time zone (detected from the browser; Canada and the US listed separately, plus every other zone). A strip then shows the same hour in 7 Canadian and 4 US cities, marking anyone outside 9 to 5. There's also a "We're flexible" box.
2. **How many people.** Typed or with − / +.
3. **The price, live.** `$25 CAD × people`, "plus applicable taxes", the final-headcount rule and roughly how many teams. Small, big and "let's talk" groups each get their own note.
4. **Send your request.** Name, company or team, work email; optional video call and notes. "Nothing to pay now."
5. **Confirmation.** A reference (e.g. `GX-3F9A2C`), a summary, and **what happens next with real dates**: quote by…, invoice due…, tech-check window…, final headcount by…, showtime. Plus "Copy a summary for your manager" and "Pencil it into your calendar" (a tentative `.ics` built in the browser).

**Where buyers reach it**
- On /holiday-showdown, every Book button scrolls to `#book` and moves keyboard focus to the card: the hero, "For the organizer", the closing band and **the sample round's final "Book Holiday Showdown"**. A request sent after playing the round is saved with `via: "sample-round"`.
- The old slider calculator in the Pricing section is replaced by the card. `components/showdown/PriceCalculator.tsx` is no longer used.
- **/contact** has a switch at the top: "Holiday Showdown, instant quote" or "Something else". Links elsewhere (`/contact?experience=holiday-showdown`) open the quote, and `?teamSize=` still pre-fills the headcount.
  - The general enquiry form is unchanged behind "Something else" (`?type=enquiry`, `?interest=<category>`).
  - Picking Holiday Showdown in that form offers "Get an instant quote instead".
  - The waitlist (`?type=waitlist`) has no switch.
  - To make /contact open on the general form again, set `booking.contactDefault` to `"enquiry"` in `content/booking.ts`.

**The rules** (all in `content/booking.ts`, all unconfirmed; see "Still to confirm")
| Situation | What happens |
|---|---|
| Past, or fewer than 2 business days away | Can't be picked; the calendar says why |
| 2–4 business days away | Allowed as **short notice** ("we'll tell you if we can still fit in your tech check") |
| 5+ business days away | Standard, up to **Fri Dec 18** (D3: book by Fri Dec 11) |
| Weekends, Christmas Day, Boxing Day (and Dec 28, observed), New Year's Day | **By request** |
| **Dec 21 – Jan 4** (D3) | **By request** ("holiday-break": not standard, not blocked) |
| January (Jan 5 – Jan 29, 2027) | By request; the calendar stops there |
| December | D3's window as a note above the calendar |
| 1–3 players | Can't be sent: "needs at least 4 players" (said once), with info@ for smaller groups |
| 4–7 | Allowed: "works from 4, best from about 8"; the split is exact ("2 teams of 2") |
| 8–60 | The sweet spot |
| 61–100 | Allowed: "up to 100 can play in one show" |
| 101+ | **"Let's talk"**: two shows back to back, with the per-person estimate; the request still goes through |
| Minimum charge | None (`booking.minimumCharge: null`). Set it to e.g. `300` and the quote, confirmation and reply draft all apply it |

**What Kareem gets for each request**
- **A record** in `data/enquiries.json` (`type: "booking"`). It includes the server's own price, the show's times, and the deadlines worked out from the date: reply by, hold until, invoice due, tech-check window, final headcount. It also lists **"check before you reply" flags**: short notice, weekend/holiday/January, big or small group, December peak, flexible, an earlier request from the same email, and time zone rules.
- **A readable note**: `data/booking-requests/<date>-<reference>.md`. It has the same facts plus **a quote email ready to edit** (spec 07's EM1), with anything to check in [square brackets]. Example with D2's payment rule: `docs/fix-screens/sample-saved-request.md` (the older `docs/quote-screens/sample-saved-request.md` predates D2).

**When things go wrong**
- **Duplicate submits.** The button is guarded, and each request carries an id the API saves once. A double click sends one request. A retry after a lost reply shows "Already received" and saves nothing new. Changing the details after an error makes it a new request.
- **Save fails or is slow** (server error, offline, or no answer in 15 s): the details stay in the form, and there's "Try again", "Email it instead" (a pre-filled email to info@) and "Copy the details" (with a copy-by-hand box if the browser won't copy). When the network fails we can't know if it saved, so it says "We couldn't confirm your request went through" and that trying again is safe.
- **Server-side checks.** The API re-checks everything (dates against "today" in the organizer's zone) and prices it itself.

**Time zones: BC, Alberta and Manitoba changed in 2026.** This Mac's time zone database (tzdata 2026f, Oct 29) and Chrome both have them staying on daylight time after November 1, 2026:
- This winter Vancouver is UTC−7 (2 hours behind Toronto, not 3).
- Calgary is UTC−6.
- Winnipeg matches Toronto.

Node's built-in data (2026a) still has the old rules. So:
- The site lists Canadian provinces and US zones separately and labels times by place ("BC time").
- The browser sends the start instant it showed the organizer, and the API keeps it when it's a plausible reading of the same wall-clock time.
- Kareem's note flags any disagreement.

**The sales kit's "Pacific is ET −3" (`02-objections-and-pricing.md`) needs checking against this.**

**Tested** (headless Chrome, 2026-11-21; screenshots in `docs/quote-screens/`):
- **1440:** every validation error (empty form; past, too-soon, short-notice, weekend and holiday dates; 3, "abc", 6, 75 and 150 players; a bad email), the zone strip outside 9 to 5, and a valid request saved and shown.
- **390:** the same flow on /contact as an organizer in Vancouver (detection, BC time, the clock-rules flag).
- **Failures, at both sizes:** server error, offline, timeout, the copy fallback, a lost reply followed by a retry (saved once), and a triple submit (one request).
- **Keyboard and other paths:** keyboard-only calendar; the sample round played on a phone, then Book (focus lands on the card, `via` saved); the /contact switch and the general enquiry form; waitlist and interest presets.
- **Layout and settings:** no overflow at 320, 390 and 820; reduced motion; review mode.
- **Production build** (in a copy, port 4213): the phone and failure flows again.

All test requests were removed from `data/enquiries.json` afterwards; one is kept as `docs/quote-screens/sample-saved-request.{md,json}`.

## Occasion landing pages (added 2026-11-21, overnight E4)

Five pages written for what buyers search for, each pointing at what Gatherly can actually deliver. They share one template (`components/occasions/OccasionPage.tsx`); every word and fact is in `content/occasions.ts`.

| URL | Search intent | What it offers | The one action |
|---|---|---|---|
| **http://localhost:4200/virtual-holiday-party** | "virtual holiday party (ideas) for remote teams" | Holiday Showdown, **bookable** | Instant quote on the page (`#book`), sample round one click away |
| **http://localhost:4200/virtual-end-of-year-party** | "virtual end-of-year / year-end celebration" | Holiday Showdown as the year-end party (thank-you slot, awards, January by request), **bookable** | Instant quote on the page (`#book`) |
| **http://localhost:4200/virtual-team-building** | "virtual team building games/activities" | The two new games, **in development** (no price); Holiday Showdown for December | Register interest on the page (`#register`, Team Building) |
| **http://localhost:4200/virtual-onboarding-social** | "virtual onboarding activities / icebreakers for new hires" | Crowd Pleaser first, Wish You Were Then second, **in development** | Register interest (`#register`, Team Building) |
| **http://localhost:4200/virtual-farewell-party** | "virtual retirement / farewell party ideas" | Planning tips usable now; Wish You Were Then for retirements, **in development** | "Tell us about the send-off" (`#register`, Celebrations & Special Occasions) |

**Why these five.** The holiday party is the urgent one (it sells the only bookable product, in peak season). End-of-year catches teams that avoid "holiday" or celebrate in January, with a distinct angle (say thanks, give everyone a part, end with a winner). Team building is the biggest year-round search and the natural home for the Q1 games. Onboarding and farewells are the two occasions companies run all year (opportunities #3 and #8). Fewer, fuller pages beat ten thin ones.

**Every page, top to bottom:** a hero whose H1 contains the search phrase → a facts strip (Holiday Showdown's own `FactsStrip` on bookable pages, so the numbers are always the product page's) → the search intent answered ("Virtual holiday party ideas, honestly compared", "How to plan a virtual farewell or retirement party"…) → **what the day looks like** (a timeline, plus the host, the phones and the call) → **which experience fits and why** → **planning details** (length, size, platform, price, timing) → **the one action** → occasion-specific FAQs → links to the other occasions → the closing band.

**Honesty rules the pages follow**
- **Nothing unbookable is sold.** The new games appear as "In development", with "Price: Not set yet" and the existing register-interest form. No prices are invented for them.
- **Holiday Showdown numbers are never restated.** The pages reuse the same `Fact`s as /holiday-showdown, `content/booking.ts` and `content/faq.ts` (length, group size, platforms, tech check, recap, lead time, peak, time zones, taxes, headcount).
- **Everything new and unconfirmed is a `toConfirm`** (listed below under "Still to confirm"), so `?review` highlights it. Meta descriptions use confirmed facts only, because they can't be highlighted.
- The new games' names are flagged as working names.

**SEO**
- Readable URLs, a unique title (49–55 characters) and description (146–159) per page, a canonical URL, and `og:url`.
- **Each page has its own share image** (`app/<page>/opengraph-image.tsx` → `lib/share-image.tsx`): the page's eyebrow and headline on the coral gradient. Examples: `docs/occasion-screens/og-*.png`.
- H1s and H2s use the search phrasing ("The virtual holiday party, hosted for you.", "How to host a virtual holiday party without hosting it yourself.", "Virtual icebreakers for new hires, without the spotlight.").
- **FAQ structured data, confirmed answers only** (`lib/structured-data.ts`): a question is included only if every paragraph of its answer is confirmed, so unconfirmed numbers never reach search results. As Kareem confirms facts, more questions qualify automatically. /faq now follows the same rule (it had none). Plus a `BreadcrumbList` per page. Google currently shows FAQ rich results mainly for government and health sites, so the value is for other search engines and AI answers.
- In the sitemap (bookable 0.8 weekly, others 0.6 monthly; `LAST_UPDATED` is now 2026-11-21).
- **Linked from:** a new **"Plan by occasion" footer column** (every page), a "Plan by occasion" section on /experiences, "Planning guides by occasion" on /faq, "Planning guides" links on /holiday-showdown (holiday party, end-of-year) and on the matching category pages (holiday-celebrations, team-building, special-occasions), and each occasion page links to the other four.

**What Kareem gets**
- A quote request sent from a holiday page is saved like any other, with `source: "/virtual-holiday-party"` (or end-of-year), shown as "Sent from" in its note (`content/booking.ts` `sources` now includes both pages).
- A register-interest request is a normal enquiry (`interest:team-building`, `interest:onboarding` or `interest:special-occasions`), saved with `source: "/virtual-…"`, the page it came from.

**Tested** (headless Chrome, 2026-11-21; screenshots in `docs/occasion-screens/`):
- All five pages at **1440** and **390** (full-page captures), no horizontal overflow.
- **Phone, /virtual-holiday-party:** the hero's "Get your instant quote" scrolls to the quote and moves focus to it; December 10, 12:00 ET, 24 people → $600 CAD; request sent (reference shown), saved with `source: /virtual-holiday-party`.
- **Laptop, /virtual-farewell-party:** "Tell us about the send-off" → the form with "Register interest: Celebrations & Special Occasions" preselected → sent → saved as `interest:special-occasions`.
- No page errors. Both test requests were removed from `data/enquiries.json` afterwards.
- Every link out of the five pages returns 200 and every `#anchor` exists. All 19 sitemap pages have unique titles and descriptions.
- Typecheck, lint and a production build (in a copy) pass.

**To edit a page:** change its entry in `content/occasions.ts`. **To add one:** add an entry there, then copy any `app/virtual-*/` folder (two small files) and change the slug. The footer, /experiences, /faq and the sitemap pick it up automatically.

## Run it

```bash
cd "/Users/kareem/HEY TEST/gatherly-v3"
npm install        # first time only
npm run dev        # http://localhost:4200
```

Other commands: `npm run build` (production build), `npm run typecheck`, `npm run lint`.

> **While the shared preview (`npm run preview:start`, port 4300) is running, don't run `npm run build` or `npm run preview:build` here.** Both write `.next/`, which is the folder the preview server is serving. To check a build without touching it, build an APFS copy:
> `cp -cR gatherly-v3 /tmp/v3-build && rm -rf /tmp/v3-build/.next && (cd /tmp/v3-build && npx next build)`

## Share a temporary link (someone else can open the site)

This needs no account. A free Cloudflare quick tunnel gives your Mac's preview build a public `https://….trycloudflare.com` address.

```bash
cd "/Users/kareem/HEY TEST/gatherly-v3"
npm run preview:build      # only after changes; builds a fast production version
npm run preview:start      # serves it on port 4300 (leave this terminal open)
# in a second terminal:
npm run preview:tunnel     # prints the public link: https://<random-words>.trycloudflare.com
```

- The link works **only while your Mac is awake and both commands are running**, and it **changes every time** you start the tunnel. Running `caffeinate -di` in another terminal stops the Mac sleeping.
- Preview builds (`GATHERLY_PREVIEW=1`) are **hidden from search engines**: every page sends `X-Robots-Tag: noindex`, and `robots.txt` disallows everything.
- Anyone with the link can see the site. Enquiries they send are saved to `data/enquiries.json` on this Mac.
- Placeholder facts are visible. Reviewers can add `?review` to any address to see what's still unconfirmed.
- For a permanent link that works with the Mac off, deploy to Vercel (needs a free account login) once the backend can store enquiries.

## Previewing the intro

`/?intro=0.5` freezes the homepage scroll story at any point (0 = start, 1 = final hero). Useful for reviewing each beat without scrolling. The text of each beat is in the `BEATS` array in `components/home/IntroStory.tsx`.

## Review mode

Add `?review` to any URL (e.g. http://localhost:4200/holiday-showdown?review). Every fact that hasn't been confirmed yet gets a dashed yellow highlight; hover it to see what needs confirming. A counter in the bottom-right shows how many are on the page. Use `?review=off` to turn it off.

## Pages

| URL | Page |
|---|---|
| `/` | Home: **full-screen scroll intro** (globe story with the clearer "people" build, white glow and white chat bubbles, on the coral hero gradient throughout, about 1.5 screens long: the globe opens on North America, then "Your team is everywhere." → "Let's gather." → the brand hero "Creating moments that matter." with one button, "Plan your team's event", which goes to /experiences. As the hero arrives the scene is pushed right, and a light veil of it (particles, grid, faint people) stays behind the words. The hero holds briefly before scrolling on; see `docs/intro-concepts.md`), Holiday Showdown feature, how it works, game-app showcase, hosted vs self-hosted, categories, values, FAQ teaser |
| `/holiday-showdown` | The flagship product. In order:<br>• hero (the new show: stage and phone)<br>• facts strip (length, size, call: said once)<br>• **playable sample round** (`#sample-round`)<br>• **what your team sees** (`#how-it-works`: five moments of the show, then the six rounds)<br>• questions<br>• **pricing and booking** (`#pricing`): what's included, and the **instant quote and booking request** (`#book`), which closes the page |
| `/experiences` | All experiences: hosted vs self-hosted, Holiday Showdown, **plan by occasion** (the five occasion pages), the 7 categories |
| `/experiences/[slug]` | One page per category (7), with game ideas and "register interest" |
| `/self-hosted` | Coming soon + waitlist |
| `/about` | Story, mission, values, what we've built |
| `/contact` | Holiday Showdown instant quote by default, with a switch to the general enquiry form. Presets: `?experience=holiday-showdown` (quote), `?type=enquiry` and `?interest=<category>` (general form), `?type=waitlist`, `&teamSize=<n>` |
| `/faq` | All questions, grouped, then "Planning guides by occasion" |
| `/virtual-holiday-party`, `/virtual-end-of-year-party` | Occasion pages that sell Holiday Showdown: hero → strip + ideas → **instant quote** → on the day → questions (see "Occasion landing pages" and "Review fixes") |
| `/virtual-team-building`, `/virtual-onboarding-social`, `/virtual-farewell-party` | Occasion pages for the two new games (in development), with register interest on the page |
| `/api/enquiries` | POST: validates and saves to `data/enquiries.json`. Booking requests (`type: "booking"`) are priced on the server, saved once per request id, and also written as a note to `data/booking-requests/` |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` | SEO, share image, favicon |

## Still to confirm (shown highlighted with `?review`)

Edit the values in `content/`, then switch `toConfirm(…)` to `confirmed(…)`.

**Holiday Showdown** (`content/holiday-showdown.ts`). The site describes the **new** show (D1, design.md); everything below is unconfirmed until Kareem confirms it, and **all of it depends on F1: which app runs December**:
- **Length:** "60 minutes"; the show wraps at about 55 minutes; 45- or 90-minute versions on request. Is 45/90 offered, and at what price (spec 07 suggests $35 per person for 90)?
- **Questions:** "about 30 questions" (was 49, the old app's count; 49 is now the 90-minute show)
- **Group size:** "Best for 8 to 60 players"; works from 4 up to 100 (the cap until a co-host exists); teams of about five made for you; meeting rooms play as their own team. Minimum charge (spec 07 suggests CAD 300) isn't stated.
- **Video calls:** Zoom, Microsoft Teams or Google Meet. The host joins the client's own meeting as a guest. Standard meetings only, not webinars, town halls or livestreams.
- **Devices (D1):** everyone plays on their own phone or laptop, in the browser. No app, account or download.
- **Team answer (D1):** each player picks on their own phone; the team's answer is the one most of them back; picks show as counts, never names
- **Names on screen (D4):** only the champions' first names; the organizer can opt out
- **Round 4 (D1):** five quick pictures, then a spot-the-difference hunt on each phone (design.md K2)
- **Tech check:** 15 minutes on the client's setup, a few days before
- **Booking:** a reply within one business day with a quote, and the date held while they decide
- **Payment (D2):** confirm the final headcount 5 business days before; we invoice that number, due 3 business days before; anyone extra on the day is added afterwards at $25 each; plus applicable taxes. Nobody pays before the number is final. Interac e-Transfer or card. (design.md §10 still says "invoice due 5 business days before": D2 wins on the site)
- **Recap (D4):** a recap and champions certificate arrive the next business day
- **What's included** (pricing list): teams made for you, the tech check, the invite kit (calendar text, reminders, IT note), accessibility options (relaxed timers, written music clues), recap and certificate. "A live Gatherly host" and "the full show: all six rounds" are confirmed.
- **"What your team sees" captions** (D1): misses stay private on each phone; scores go dark for the finale and the final standings add up one team at a time
- **Round 6 "The Final Countdown":** the countdown format (zoom-outs and phrase reveals, 30/20/10) replaces the demo's true or false. Kareem didn't object; confirm. (Spot the difference is coming back somewhere; Kareem, 7:58pm.)
- **"How does it work?" FAQ:** teams of about five, one phone each, the team's answer is the one most of them back
- Whether taxes are added on top of $25 CAD
- **Sample round, closing line:** "six rounds and about 30 questions in 60 minutes, with a live host and your whole team playing on their phones"
- **Sample round, host line:** Canada Post's December 9 deadline for letters to Santa. It's shown only until 9 December 2026 (spec 03, R1-10).
- **Who hosts?** The FAQ says "a Gatherly host"

**Instant quote and booking request** (`content/booking.ts`; E3's proposals unless a source is given)
- **Lead time:** 5 business days standard (spec 07 Q10, kit F10); **2 business days minimum** (E3's floor), with 2–4 as "short notice"
- **Weekends and statutory holidays: by request.** Are weekend shows offered at all (friends and family)?
- **December window (D3):** standard dates until Fri Dec 18, book by Fri Dec 11, Dec 21–Jan 4 by request
- **January:** bookable by request, up to January 29, 2027. Is Holiday Showdown offered in January (kit F16)?
- **Start times:** 8:00 am to 8:00 pm on the organizer's clock, every 30 minutes. Do you want a narrower window (your own hours in ET)?
- **Hold:** "We hold your date for 3 business days after your quote arrives" (spec 07 Q11, kit F8)
- **Minimum to book:** 4 players; nothing below that can be sent from the form. **Minimum charge: none, matching the site and the sales kit (F12). The Holiday Showdown design's default is CAD 300 (design.md DT-28, 12 players' worth), so the two disagree: decide one.** `booking.minimumCharge = 300` applies it to the quote, the confirmation and the reply draft at once
- **Over 100:** "let's talk", quoted as two shows back to back at the same per-person price (kit F20)
- **Team count line:** "That's 5 teams of 5, made for you on the day" uses design.md §5.1's formula (depends on kit F1, which app runs December)
- **"Nothing to pay now."** and the confirmation's dated next steps (tech check 5 to 2 business days before; final headcount 5 business days before, then the invoice, due 3 business days before; open the meeting 20 minutes early): all follow D2 and the tech-check fact above
- **Time zones offered:** the 17 world zones and their labels (`bookingTimeZones`, group "world") are a builder's pick
- **Reply time on the confirmation:** "We'll email your quote by <date>" (one business day, as above)
- **Time zones:** this Mac's tzdata 2026f says BC, Alberta and Manitoba stopped changing clocks on November 1, 2026 (see the E3 section). Worth a quick check before quoting a western client

**Occasion landing pages** (`content/occasions.ts`, `content/new-games.ts`; E4's wording from the designs and the sales kit)
- **Holiday pages:** "It's a holiday party, not a Christmas quiz… nothing in it is religious" (design §8, kit F11; check against the December question set)
- "Cameras are optional… nobody is called on or named next to a wrong answer" and the champions' first names (D4) (design §2, kit F5)
- A meeting room can play as its own team (as in `groupSizeDetail`)
- "Your host makes room for a few words or your prizes at the awards, or at the welcome" (design DT-22) and "your host will build up your prizes" (kit)
- "Forward the invite we write for you" (the invite kit)
- The show ends with "a couple of awards, like the biggest comeback" (design §6)
- Custom questions: "Not this season" (kit F15)
- **The two new games:** "We're aiming to open bookings in early 2027" (the likely Q1 offer, kit F16: no date set)
- Their names (working names until a trademark search)
- Designed for 60 minutes (30, 45 and 90 planned), 8 to 60 players (works from 4, teams of about five), Zoom, Teams or Meet; 30–60 minutes suggested for onboarding and send-offs
- "Hosted, with a self-hosted version to follow… it runs itself while your organizer plays" (no launch date or price)
- Pick the game, length and categories at booking; switching included; no repeated questions for the same team (games README; no booking flow yet)
- A welcome for new starters on the big screen (decades design's welcome line); teams mixed across the company; the onboarding finale built from the team's own answers (Crowd Pleaser, needs 8+ players); an optional 1960s stop for retirements; the host keeps time for speeches (not in either design)
- A room screen can join as its own team (both designs)
- Promises to people who register: "We'll email you as soon as it's bookable, with the price and the first dates" and, for send-offs, "We'll reply with what's possible for your date" (nothing sends these automatically)

**General**
- Who the hosts are (`content/faq.ts`)
- Six renamed games that had trademarked names (`content/categories.ts`): The Festive Feud, Guess That Holiday Tune, The Popular Vote, Guess That Tune, Sketch & Guess, The Sixty-Second Showdown
- Whether Halloween, Valentine's or Easter editions are actually planned (Holiday Celebrations page)
- Contact form: the reply-time promise and the privacy line; a privacy policy page may be needed

**Known limitations**
- Unknown category URLs (e.g. `/experiences/nope`) show the 404 page but return HTTP 200 (with `noindex`). This is how Next.js 16 streams these pages with Partial Prefetching on. Revisit with the backend.
- The Holiday Showdown photo is AI-generated, and the TV in it reads "HOLIDAY VIRTUAL SHOWDOWN". Replace it with a real photo or screenshot when possible.
- The game app's join screen says "Holiday Game Show" (app workstream).
- **The show's pictures are drawn mock-ups** (`components/showdown/ShowViews.tsx`), not screenshots: the new build wasn't finished. Swap in real screenshots once the December app is settled (F1) and played. The old demo video (`public/video/`) and app screenshots (`public/images/app/`) are kept but only `/kit` uses them.
- The sample round uses two pictures from Kareem's draft. Kareem said to ignore licensing, but their sources are unknown (spec 04 flags them).
- The sample round has no sound. That matches the design (phones are silent; sound plays only on the shared screen).
- **Booking requests send no email.** Nothing leaves this Mac: Kareem reads `data/booking-requests/` (or `data/enquiries.json`) and replies by hand. The real backend should email him (and the organizer) when one arrives.
- **Node's time zone data is older than this Mac's** (2026a vs 2026f), so the server alone would put a Vancouver 1:00 pm at 4:00 pm ET instead of 3:00. The API keeps the browser's instant and flags the gap; a deployed backend should run with current tz data.
- The 4300 preview server still serves the build from before E3 (it wasn't rebuilt, as agreed). Its `/contact` shows the old form, and it writes to the same `data/enquiries.json`.
- `components/showdown/PriceCalculator.tsx` is no longer used (kept, not deleted).
- **Occasion pages:** the two game screenshots (`public/images/games/`) are copies from the games build in development (a walkthrough with pretend teams). Replace them when the games launch. Every enquiry now records its page (`source`). The 4300 preview doesn't have these pages until it's rebuilt.

## Where things live

| Path | What it is |
|---|---|
| `content/occasions.ts`, `content/new-games.ts` | The occasion pages' copy, facts and FAQs; what can honestly be said about the two new games |
| `components/occasions/` | `OccasionPage.tsx` (the template), `OccasionCards.tsx` (the "Plan by occasion" cards and guide links), `CopyText.tsx`, `icons.tsx` |
| `app/virtual-*/` | One folder per occasion page: `page.tsx` and its share image `opengraph-image.tsx` |
| `lib/structured-data.ts`, `components/site/JsonLd.tsx` | FAQ (confirmed answers only) and breadcrumb JSON-LD |
| `lib/share-image.tsx` | Share-image renderer and the Manrope loader (shared with `app/opengraph-image.tsx`) |
| `docs/occasion-screens/` | Screenshots of the occasion pages, phone and laptop, the quote and interest flows, and share images (2026-11-21) |
| `components/booking/` | The instant quote and booking request: `BookingRequest.tsx` (form, states, submit), `DatePicker.tsx` (calendar grid), `QuotePanel.tsx` (live price), `BookingSuccess.tsx` (confirmation), `client.ts` (browser-only helpers) |
| `content/booking.ts` | Booking rules (lead times, holidays, group sizes, minimum charge, time zones) and their to-confirm sentences |
| `lib/booking.ts`, `lib/booking-record.ts` | Dates, time zones, the quote and validation (shared by form and API); the saved record, Kareem's flags and his reply draft (server) |
| `data/booking-requests/` | One readable note per booking request, with a reply ready to edit (local; gitignored) |
| `docs/quote-screens/` | Screenshots of the quote flow, phone and laptop, and a sample saved request (2026-11-21) |
| `components/showdown/sample-round/` | The playable sample round (state machine, stage, in-house art) |
| `content/sample-round.ts`, `lib/answer-match.ts` | Sample-round questions, and typed-answer matching that forgives spelling |
| `docs/sample-round-screens/` | Screenshots of the sample round, phone and laptop (2026-11-21) |
| `content/` | **All the words and facts**: products, prices, categories, FAQ, screenshots. Edit here, not in pages. Unconfirmed facts use `toConfirm(…)`, and you mark one confirmed by changing it to `confirmed(…)`. |
| `app/` | Pages (one folder per route) and the enquiry API (`app/api/enquiries`) |
| `components/ui/`, `components/site/` | Shared design system: buttons, wordmark, headings, header, footer |
| `components/globe/GlobeSection.tsx` | Puts the 3D globe behind a section (homepage hero) |
| `vendor/globe-scroll/` | Vendored copy of the globe animation kit, with its source and checksum |
| `public/images/photos/` | Site photos (optimized, correctly mapped, watermark removed) |
| `public/images/app/` | Real screenshots of the Gatherly game app, from the demo video |
| `public/video/` | Holiday Showdown demo, compressed from 39 MB to 2.8 MB |
| `data/enquiries.json` | Enquiry-form submissions (local stand-in for the backend; gitignored) |
| `docs/BRIEF-V3.md`, `docs/BRIEF.md` | Build briefs: V3 direction and kit, plus content rules and Next.js 16 notes |
| `/kit` | Live reference page for the V3 component kit (noindex, not linked) |

## Stack

Next.js 16.4 (App Router, Turbopack, Cache Components), React 19, Tailwind CSS 4, TypeScript. No other dependencies.
