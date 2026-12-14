# Gatherly website (new version): start here

This is the new Gatherly Experiences website. Kareem built it in November 2026 and handed it over on 13 Dec 2026. **It isn't online yet.** gatherlyexperiences.com still shows the older site, which is a separate project.

## What's in it
- A Next.js website. The pages are in `app/`, the shared building blocks in `components/`, and **all the wording, prices, dates and FAQs in `content/`**.
- The animated globe at the top of the homepage is in `vendor/globe-scroll/`.
- `README.md` is the detailed developer notes. It's written for the person building it, but section by section it explains every page and decision.

## See it on your computer
You need Node.js 24.
```bash
npm install
npm run dev        # then open http://localhost:4200
```
Add `?review` to the end of any page's address (e.g. `http://localhost:4200/holiday-showdown?review`) to **highlight every sentence that still needs checking**: prices, dates, the booking rules, game names. All of these are listed in `README.md` under "Still to confirm". To change one, edit its value in `content/`, then switch `toConfirm(…)` to `confirmed(…)`.

## Before it goes live
1. **Check the highlighted text** (with `?review`). Several dates refer to the 2026 holiday season, so update them.
2. **The booking/enquiry form** saves requests into files in `data/` during local development. In production, it forwards enquiries, waitlist sign-ups and full booking records to Formspree (`xzegrjrg`). Confirm the notification email in Formspree and send a test after deployment. A retry after a network failure can create a second Formspree submission with the same booking reference.
3. **Host it.** Vercel is the simplest choice and has a free tier: make an account, choose **Add New → Project**, then pick this code from GitHub or upload it. Netlify works too.
4. **Point the domain.** Where gatherlyexperiences.com is registered, change its DNS records to the ones Vercel shows you. The old site, on GitHub Pages, then stops showing.

## Things to know
- The pictures are in `public/`. The Holiday Showdown "screens" on the site are drawn from a November design of the new game, not taken from the final game, so swap in real screenshots from the final game when you can.
- The name "Gatherly" is also used by gatherly.io, a virtual-events company in Toronto. Worth knowing for search ads and trademarks.
