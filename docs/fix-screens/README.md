# Review fixes: screenshots and measurements (2026-11-21, night)

Headless Chrome (`/Applications/Google Chrome.app`) against the dev server on port 4200. Phone = 390×844 (touch, mobile), laptop = 1440×900. What changed and why: `../../README.md` ("Review fixes") and `gatherly-context/06-growth/decisions-log.md` (D1–D4).

## Page heights (px, whole page including header and footer)

| Page | Phone 390 before | Phone 390 after | Change | Laptop 1440 before | Laptop 1440 after |
|---|---|---|---|---|---|
| /holiday-showdown | 16,858 | **7,866** | −53% | 10,689 | H_hs |
| /virtual-holiday-party | 17,095 | **7,849** | −54% | 9,707 | H_vhp |
| /virtual-end-of-year-party | 16,927 | **7,987** | −53% | 9,484 | H_eoy |
| /about | 6,734 | 6,321 | −6% | 4,817 | H_about |
| /contact | 7,677 | 6,656 | −13% | 5,379 | H_contact |
| / (home) | 11,053 | 9,160 | −17% | 8,752 | H_home |
| /faq | 6,397 | 6,642 | +4% (6 more questions) | 3,916 | H_faq |
| /virtual-team-building | 15,145 | 12,576 | −17% | 8,575 | H_vtb |
| /virtual-onboarding-social | 15,405 | 12,905 | −16% | 8,690 | H_onb |
| /virtual-farewell-party | 15,305 | 12,707 | −17% | 8,549 | H_fw |
| /experiences | 8,982 | 8,444 | −6% | 6,315 | H_exp |

"After" was measured on a production build of the final source (fully loaded, reduced motion). The dev server gave the same numbers within about ±150px (the quote card's time-zone line and calendar settle a moment after load). The other pages got shorter mainly from the two-column footer on phones and the tighter closing band.

"Before" was measured on the same dev server right before the first change (v16 = the frozen copy). `before/` has full-page captures of the key pages before the fixes.

## Walkthroughs

| File prefix | Flow | Size |
|---|---|---|
| `A-390-*`, `A-1440-*` | Search page (`/virtual-holiday-party`) → "Play a 2-minute sample round" → the whole sample round (60/60) → "Book Holiday Showdown" → the quote: 3 players (one "needs at least 4" message), 4 players ("2 teams of 2"), 24 players → request → confirmation with D2's dated steps | phone, laptop |
| `B-390-*`, `B-1440-*` | Homepage → header "Holiday Showdown" → hero "Book Holiday Showdown" → the quote: time zone shown as one line, "Change" → curated list → "Other time zone…" → America/Bogota; Dec 22 (D3: by request); 12 players → request → confirmation | phone, laptop |
| `X-390-three-players-after-submit.png` | 3 players after a submit attempt: the field error shows, the quote panel doesn't repeat it | phone |

- **A-390 ran on the dev server** and its "Book" click hit the hero's button (the first match on the page), so `A-390-04` arrives from the hero. **A-1440 ran on the production build** and clicks the sample round's own "Book Holiday Showdown": it lands on the quote (top at 80px, focus on its title) and the saved request has `via: "sample-round"`.
- **"Play a round" on a phone:** after the client-side navigation from `/virtual-holiday-party`, "Start the show" sits at y≈630 of 844 (`A-390-02`); it was y=877 before. A direct load of `/holiday-showdown#sample-round` puts its bottom at 686.
- **Team split:** 4 players "That's 2 teams of 2, made for you on the day"; 12 "2 teams of 6"; 24 "5 teams of 4–5".
- **D2 dates on the confirmation:** a Thu Dec 10 show gives "final headcount by Thu Dec 3, invoice due Mon Dec 7"; a Tue Dec 22 show gives "by Tue Dec 15, due Thu Dec 17", plus the D3 by-request callout.
- **Time zones (B):** "Time zone: Ontario and Quebec (ET) · Change" when detected; the list is Canada (8), United States (7), Around the world (17), then "Other time zone…" with a searchable box (Bogotá picked: "Using Bogota (America)").
- No page errors in any run. All test requests were removed from `data/enquiries.json` and `data/booking-requests/` afterwards (the production runs wrote to a scratch copy). `sample-saved-request.md` is one of them, kept as the example of Kareem's note with D2.
- The machine was under very heavy load during these runs (load average 450–700 from other work), so timings in the logs are slow; nothing here depends on speed.

## Pages

`page-<page>-<part>-<width>.png`, from the production build:
- `/holiday-showdown`: `top`, `what-your-team-sees` (five moments, then the six rounds), `quote`
- `/virtual-holiday-party`: `top`, `quote` (now the third section), `on-the-day`
- `/about`: `what-we-built`; homepage: `product-card`, `how-it-works`; `/virtual-onboarding-social`: `register-interest` ("Register interest: Onboarding socials")
- `consistency-grep.txt` (made by `consistency-grep.sh`): every contradicted fact grepped across the site source and the sales kit; the "gone" patterns have no hits except comments and review notes.

## Sell sheet

`sell-sheet.png` and `sell-sheet-review.png`: the re-rendered PDFs (one page each), from `gatherly-context/06-growth/sales-kit/`.
