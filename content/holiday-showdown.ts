import { confirmed, toConfirm, type Fact } from "./fact";

/**
 * Holiday Showdown: the only bookable product (as of 2026-11-20).
 * Confirmed sources: v1 live site (name, pitch, price, "expertly hosted"),
 * the demo video (game app, rounds, join-with-code flow), Kareem (official
 * name = "Holiday Showdown"; the six round names, from his draft of 2026-11-21).
 *
 * The site describes the NEW Holiday Showdown (supervisor's decision D1,
 * 2026-11-21): the show in
 * gatherly-context/02-product/games/holiday-showdown/design.md, the single
 * source of truth. Whether December's shows run on the old app or the new
 * build is still Kareem's call (sales kit F1), so every claim that depends on
 * the new show is `toConfirm` (everyone on their own phone, the team answer by
 * backing, the countdown finale, about 30 questions, names on screen…), and
 * so are the booking rules (D2 payment, D3 December window). They're listed in
 * README.md under "Still to confirm".
 */
/** D2's payment rule, in business days before the show (content/booking.ts works its dates out from these). */
const TERMS = { headcountDueBusinessDays: 5, invoiceDueBusinessDays: 3 } as const;
const PRICE = 25;

export const holidayShowdown = {
  slug: "holiday-showdown",
  name: "Holiday Showdown",
  label: "Expertly hosted",
  tagline: "The festive game show your team will actually look forward to.",
  pitch:
    "A festive virtual competition filled with holiday trivia, challenges, laughter, and seasonal surprises.",
  terms: TERMS,
  price: {
    amount: PRICE,
    currency: "CAD",
    unit: "per person",
    display: "$25 CAD per person",
    taxNote: toConfirm("Plus applicable taxes", "Are taxes added on top of $25 CAD? Which ones?"),
  },
  image: {
    src: "/images/photos/holiday-showdown.jpg",
    alt: "An office team in Santa hats cheering at a screen during a virtual holiday game show",
  },
  /** The old app's demo said "Question N of 49". The new design fits about 30 into 60 minutes (49 in the 90-minute show). */
  questionCount: toConfirm(
    "about 30 questions",
    "D1 (new show): design.md §1 and DT-30, 33 scored items in the 60-minute show ('about 30 questions'); 49 only in the 90-minute edition. The old app's demo said 49.",
  ),
  rounds: [
    {
      number: 1,
      name: "Holiday Brain Freeze",
      format: "Multiple choice",
      description: "Festive trivia on traditions, history and fun facts.",
      // Fact-checked item R1-11 (spec 03; 90-minute show only). The demo's Christmas-tree question has two defensible answers.
      example: "Eating 12 grapes at midnight on New Year's Eve is a tradition from which country?",
      confirmed: true,
    },
    {
      number: 2,
      name: "Decode the Decor",
      format: "Picture puzzles",
      description: "Two pictures add up to one holiday word or phrase. Say what you see, then add it up.",
      example: "Snow + ball = ?",
      confirmed: true,
    },
    {
      number: 3,
      name: "Guess That Tune",
      format: "Name the song",
      description: "Your host plays a holiday song clip and teams type the title. Spelling doesn't count.",
      example: "Name that holiday tune: clip 3",
      confirmed: true,
    },
    {
      number: 4,
      name: "Picture Perfect",
      format: "Full-screen pictures",
      description: "A picture fills the screen. Name what you see before the timer runs out.",
      example: "Identify the winter sport.",
      confirmed: true,
      /** The new show's Round 4 (design.md §1, K2): five quick pictures, then a spot-the-difference hunt on each phone. */
      newFormat: "Five quick pictures, then a spot-the-difference hunt on your own phone.",
    },
    {
      number: 5,
      name: "The Festive Feud",
      format: "Survey board",
      description: "Guess the most popular answers to holiday survey questions.",
      example: "Name a food people look forward to during the holidays.",
      confirmed: true,
    },
    {
      number: 6,
      name: "The Final Countdown",
      format: "Countdown finale",
      description: "A picture or phrase reveals itself in three steps. Lock in early for 30 points, or wait and play it safe for 10.",
      example: "What is it? (a close-up that pulls back: 3, 2, 1)",
      confirmed: true,
      pending:
        "D1 (new show): design.md §1 and §3 #12, zoom-out pictures and phrase reveals, 30/20/10. Replaces the old app's true or false. Depends on F1.",
    },
  ],
  /** Buyer questions we can't answer for sure yet. Always render with <Fact>. Values: the design's proposals (spec 07 §1.1). */
  facts: {
    duration: toConfirm(
      "60 minutes",
      "Design (spec 07 §1.1): 60 minutes standard (the show ends at about 0:55, the rest is buffer); 45 or 90 on request.",
    ),
    durationDetail: toConfirm(
      "Wraps at about 55. 45 or 90 on request.",
      "Design (spec 01 §3.2–3.3, spec 07 §1.1). Is 45/90 offered, and at what price (spec 07 suggests $35 pp for 90)?",
    ),
    groupSize: toConfirm(
      "Best for 8 to 60 players",
      "Design (spec 07 §1.1): best for 8–60, works from 4 to 150; 61–150 needs a Gatherly co-host, so bookings cap at 100 until one is trained.",
    ),
    groupSizeDetail: toConfirm(
      "Works from 4 players up to 100",
      "Design (spec 01 §1; spec 07 §1.1 and Q9; design.md §1): 4 to play, cap of 100 until a co-host exists. Minimum charge (design.md DT-28: CAD 300) not stated on the site.",
    ),
    teams: toConfirm(
      "Teams of about five are made for you, mixed across the company, and a meeting room can play as its own team.",
      "D1 (new show): design.md §5.1 (Mix for me, teams of 5, 3–6; room teams up to 8). Depends on F1.",
    ),
    platforms: toConfirm(
      "Zoom, Microsoft Teams or Google Meet",
      "Design (spec 07 E1, §1.1, §4): runs on the client's own call, standard meetings; Webex after a tech check; not Teams town halls or Meet livestreams.",
    ),
    platformsDetail: toConfirm(
      "Your host joins your own meeting as a guest. Not webinars or livestreams.",
      "Design (spec 07 E1, E6, §4): the host joins the client's own meeting; not webinars, Teams town halls or Meet livestreams.",
    ),
    devices: toConfirm(
      "Everyone plays on their own phone or laptop, in the browser. No app, account or download.",
      "D1 (new show): design.md §1, §3 #1; one device per player, nothing to install, no camera or mic needed. Depends on F1 (which app runs December).",
    ),
    /** Short form of `devices`, for inside a sentence. */
    ownPhone: toConfirm(
      "everyone plays on their own phone",
      "D1 (new show): design.md §1, §3 #1 (one phone per player). Depends on F1 (which app runs December).",
    ),
    teamAnswer: toConfirm(
      "Your team's answer is the one most of you back.",
      "D1 (new show): design.md §3 #1, §5.2 (each player picks, the team answer is the most-backed). Depends on F1.",
    ),
    /** The new Round 6 format, for inside a sentence ("…a survey board and {finale}"). */
    finale: toConfirm(
      "a countdown finale",
      "D1 (new show): design.md §1, §3 #12 (Round 6 zoom-outs and phrase reveals, lock for 30/20/10). The old app's Round 6 was true or false. Depends on F1.",
    ),
    names: toConfirm(
      "The only names on the shared screen are the champions' first names, and your organizer can opt out.",
      "D4 / design.md §2, §3 #20 and DT-19 (champions' first names on, organizer opt-out on the event sheet). Depends on F1.",
    ),
    techCheck: toConfirm(
      "A 15-minute tech check on your setup, a few days before",
      "Design (spec 07 E2, §2.5): every company booking gets a 15-minute tech check 2–5 business days before.",
    ),
    booking: toConfirm(
      "We reply within one business day with a quote, and hold your date while you decide.",
      "Design (spec 07 §2.1–2.2, Q11): reply within 1 business day; date held 3 business days.",
    ),
    /** D2: the one payment rule (site, confirmation, saved note, sell sheet and kit all say this). */
    payment: toConfirm(
      `Confirm your final headcount ${TERMS.headcountDueBusinessDays} business days before. We invoice that number, due ${TERMS.invoiceDueBusinessDays} business days before. Anyone extra on the day is added afterwards at $${PRICE} each.`,
      "D2 (supervisor, 2026-11-21): one payment rule everywhere, plus applicable taxes. Replaces 'invoice on confirmation, due 5 business days before; billed on the headcount 3 days before'. Kit F8.",
    ),
    /** D2: said wherever the rule is. */
    payLater: toConfirm("Nobody pays before the number is final.", "D2 (supervisor, 2026-11-21). Kit F8."),
    paymentMethods: toConfirm("Pay by Interac e-Transfer or card.", "Spec 07 Q6 and kit F8. How does Kareem take payment today?"),
    recap: toConfirm(
      "A recap and a champions certificate arrive the next business day",
      "D4 / design.md §2 and §10 (recap email by noon the next business day; champions certificate). Depends on F1 and F9.",
    ),
  } satisfies Record<string, Fact>,
  /**
   * What $25 per person includes (design, spec 07 §1.2). The first is confirmed
   * (v1 site: "Expertly hosted"); the rest are the design's proposals.
   */
  included: [
    confirmed("A live Gatherly host, from welcome to winners"),
    confirmed("The full show: all six rounds"),
    toConfirm("Teams made for you, mixed across the company", "Design (spec 07 §1.2): the app makes teams; set teams or players choosing on request."),
    toConfirm("A 15-minute tech check on your video platform", "Design (spec 07 E2)."),
    toConfirm("An invite kit: calendar text, reminders and an IT note", "Design (spec 07 §2.6, §2.11)."),
    toConfirm("Accessibility options, like relaxed timers and written music clues", "Design (spec 07 §1.2, spec 01 §4)."),
    toConfirm("A recap and champions certificate the next business day", "D4 / design.md §10 (recap by noon the next business day). Depends on F1 and F9."),
  ] satisfies Fact[],
  bookingWindow: confirmed("Now booking December 2026"),
} as const;

export type HolidayShowdown = typeof holidayShowdown;
