import { booking } from "./booking";
import { confirmed, toConfirm, type Fact } from "./fact";
import { showdownClaims } from "./faq";
import { holidayShowdown as hs } from "./holiday-showdown";
import { newGamesFacts as ng, type NewGameId } from "./new-games";
import type { SceneId } from "@/components/showdown/ShowViews";

/**
 * Occasion landing pages (overnight E4, 2026-11-21): one page per thing a
 * buyer actually searches for, each pointing at what Gatherly can deliver.
 *
 *  - "bookable" pages sell Holiday Showdown now: the instant quote is on the
 *    page (#book) and the sample round is one click away.
 *  - "interest" pages are honest about the two new games: in development, no
 *    price, no booking. Their one action is the existing enquiry form with
 *    "Register interest" preselected (#register).
 *
 * Copy is plain text or `Fact`s. Anything not confirmed is `toConfirm(…)`, so
 * review mode (?review) highlights it, FAQ structured data leaves it out, and
 * README.md lists it under "Still to confirm". Holiday Showdown numbers are
 * never restated here: they're the same `Fact`s the product page uses.
 */

/** Inline copy: text, a fact, or a run of both (rendered side by side). */
export type Copy = string | Fact | Copy[];

export type Cta = { label: string; href: string };

export type OccasionFaq = { id: string; question: string; answer: Fact[] };

export type DetailIcon = "clock" | "people" | "video" | "price" | "calendar" | "globe" | "status" | "spark";

export type OccasionDetail = { icon: DetailIcon; label: string; value: Copy; detail?: Copy };

export type OccasionVisual =
  | { kind: "showdown"; scene: SceneId }
  | {
      kind: "games";
      main: { type: "game"; id: NewGameId } | { type: "photo"; src: string; alt: string };
      overlay: NewGameId;
      badge: string;
    };

export type Occasion = {
  /** The URL: /<slug>. */
  slug: string;
  /** Link text everywhere else (footer, cards). */
  name: string;
  /** One line for the occasion cards on other pages. */
  cardLine: string;
  status: "bookable" | "interest";
  /** Category this occasion belongs to (interest pages register interest in it). */
  category: string;
  /** Interest pages whose occasion isn't a category of its own: the `interest:<slug>` they register (lib/enquiries occasionInterests). */
  interest?: string;
  seo: {
    /** <title> before " | Gatherly". Unique, and phrased like the search. */
    title: string;
    /** Meta and Open Graph description. Confirmed facts only (it can't be highlighted). */
    description: string;
    /** Headline on the share image. */
    shareTitle: string;
  };
  hero: {
    eyebrow: string;
    /** H1, two lines; the second is the accent. Contains the search phrase. */
    title: [string, string];
    lede: Copy;
    primary: Cta;
    secondary: Cta;
    /** Small print under the buttons. */
    note?: Copy;
    visual: OccasionVisual;
  };
  /** Only for interest pages (bookable pages show Holiday Showdown's own facts strip). */
  glance?: OccasionDetail[];
  ideas: {
    id: string;
    eyebrow: string;
    title: [string, string];
    lede: Copy;
    items: { title: string; body: Copy; highlight?: boolean }[];
    footnote?: Copy;
  };
  day: {
    eyebrow: string;
    title: [string, string];
    lede: Copy;
    steps: { when: string; title: string; body: Copy }[];
    /** Interest pages only (on bookable pages the strip and the steps already say this). */
    roles?: { title: string; body: Copy }[];
  };
  /** Interest pages only (bookable pages go hero → strip + ideas → quote → the day → FAQ). */
  fit?: {
    eyebrow: string;
    title: [string, string];
    lede: Copy;
    /** Holiday Showdown pages: why it fits. Interest pages: one line per game on why it fits this occasion. */
    points?: { title: string; body: Copy }[];
    games?: { id: NewGameId; fit: Copy }[];
    /** Interest pages: what you can book today instead, if anything. */
    meanwhile?: { title: string; body: Copy; cta: Cta };
  };
  /** Interest pages only: bookable pages state length, size and call once, in the facts strip. */
  details?: {
    eyebrow: string;
    title: [string, string];
    lede: Copy;
    items: OccasionDetail[];
  };
  action: {
    eyebrow: string;
    title: [string, string];
    lede: Copy;
    points: Copy[];
  };
  faqTitle: [string, string];
  faq: OccasionFaq[];
  closing: {
    eyebrow: Copy;
    title: [string, string];
    lede: Copy;
    primary: Cta;
    secondary?: Cta;
  };
};

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */

const f = hs.facts;
const b = booking.facts;

const SAMPLE_ROUND = `/${hs.slug}#sample-round`;
const SHOWDOWN_QUOTE = `/${hs.slug}#book`;

/** New claims used by more than one page. Each is listed in README.md "Still to confirm". */
const claims = {
  invite: toConfirm(
    "Forward the invite we write for you (the time, the link and a reminder to bring a phone), and join a quick tech check on your own meeting link.",
    "The invite kit in hs.included (spec 07 §2.6, §2.11). Is it ready for December?",
  ),
  awards: toConfirm(
    "Your host crowns the champions and hands out a couple of awards, like the biggest comeback.",
    "Holiday Showdown design §6: awards are Biggest comeback, Boldest countdown and Host's pick.",
  ),
  hostTime: toConfirm(
    "Your host keeps time and hands over smoothly.",
    "Assumes the new games' hosts will run a client's speeches segment. Not in either design yet.",
  ),
  selfHosted: toConfirm(
    "A self-hosted version is on the way: your organizer starts it from their phone and it runs itself while they play along. Join the self-hosted waitlist to hear when it launches.",
    "Both new games are built with a self-hosted mode (autopilot, organizer's phone drawer; games README). Launch date and price not set.",
  ),
  welcomeLine: toConfirm(
    "Tell us who's new and we can put a welcome on the big screen. There's nothing else to prepare.",
    "Decades design §3: a 60-character welcome line on the presenter. Not yet part of any booking flow, and not checked for Crowd Pleaser.",
  ),
  mixedTeams: toConfirm(
    "Yes. Teams are mixed for you, so new starters end up playing alongside people from across the company.",
    "Both designs auto-mix teams; the decades design can also mix by department. A 'spread the new starters' option isn't built (inferred).",
  ),
  roomFinale: toConfirm(
    "The final board is built from what your own team answered at the start, so new hires see how the team really thinks.",
    "Crowd Pleaser design §2: Round 3 'Home Crowd' and The Big Gather are built from the room's Quick Takes. Needs 8+ players; smaller groups get survey boards.",
  ),
  decadesSixties: toConfirm(
    "For a retirement, the trip back through the decades can start as far back as the 1960s.",
    "Decades design §1: the 1960s are an optional seventh stop (research 01 suggests it for retirements). Confirm it's offered.",
  ),
  interestReply: toConfirm(
    "We'll email you as soon as it's bookable, with the price and the first dates.",
    "Promise to everyone who registers interest. Nothing sends it automatically: Kareem replies from data/enquiries.json.",
  ),
  sendoffReply: toConfirm(
    "We'll reply with what's possible for your date.",
    "Reply time for general enquiries isn't set (the contact page's 'We confirm the details' step is also unconfirmed).",
  ),
};

/** D1: how people join and play, said once on each bookable page (in "On the day"). */
const joinOnPhones: Copy = [
  confirmed("Your Gatherly host joins your meeting and shares the game on screen. "),
  toConfirm(
    "Everyone joins with the code on screen and plays in their phone's browser. Nothing to install.",
    "D1 (new show): design.md §2 and §3 #1 (scan the code, one phone per player, nothing to install). Depends on F1 (which app runs December).",
  ),
];

/**
 * The quote section's "What's included". The facts strip already says six
 * rounds and the steps below say teams are made for you, so those two lines
 * are left out here (each fact once per page).
 */
const showdownAction: Occasion["action"] = {
  eyebrow: "Instant quote",
  title: ["See your price.", "Request your date."],
  lede: confirmed(`Pick a date and your headcount for an instant ${hs.name} quote, then send one short request.`),
  points: hs.included.filter((line) => !/^The full show|^Teams made for you/.test(line.text)),
};

/** Shared by the interest pages: what we can honestly say about the new games. */
const gameDetails = (first: OccasionDetail, lengthValue: Copy = ng.length, lengthDetail: Copy = ng.lengthDetail): OccasionDetail[] => [
  first,
  { icon: "clock", label: "How long", value: lengthValue, detail: lengthDetail },
  { icon: "people", label: "How many", value: ng.groupSize, detail: ng.groupSizeDetail },
  { icon: "video", label: "Which video call", value: ng.platforms, detail: ng.platformsDetail },
  { icon: "price", label: "What it costs", value: ng.price, detail: ng.priceDetail },
  { icon: "spark", label: "Hosted or not", value: ng.modes, detail: claims.selfHosted },
];

const gameRoles: Occasion["day"]["roles"] = [
  { title: "The host", body: confirmed("A Gatherly host runs the show from the first question to the winners, so nobody on your team has to.") },
  {
    title: "The phones",
    body: confirmed("Everyone plays on their own phone or laptop, in the browser. They answer privately first, then pick together as a team."),
  },
  { title: "The call", body: [ng.platforms, ". ", ng.platformsDetail] },
];

const noPriceYet = confirmed(
  "Prices aren't set yet, so we won't guess here. Register interest and you'll get them as soon as booking opens.",
);

const quietGames = confirmed(
  "Yes. Nothing needs a camera, everyone answers privately on their own phone, and the team's answer is the one most of them back. No individual scores ever appear on the shared screen.",
);

/* ------------------------------------------------------------------ */
/* The pages                                                            */
/* ------------------------------------------------------------------ */

export const occasions: Occasion[] = [
  /* ---------------- Virtual holiday party (bookable) ---------------- */
  {
    slug: "virtual-holiday-party",
    name: "Virtual holiday party",
    cardLine: "A live-hosted holiday game show for your remote team's party. Bookable now.",
    status: "bookable",
    category: "holiday-celebrations",
    seo: {
      title: "Virtual holiday party for remote teams",
      description: `A live-hosted holiday game show for your remote team's party: ${hs.rounds.length} rounds on your usual video call, with a Gatherly host. ${hs.price.display}.`,
      shareTitle: "The virtual holiday party, hosted for you.",
    },
    hero: {
      eyebrow: "For remote and hybrid teams",
      title: ["The virtual holiday party,", "hosted for you."],
      lede: [
        confirmed("Skip the awkward video-call mingle. A Gatherly host runs a live holiday game show on your team's usual call, "),
        hs.facts.ownPhone,
        confirmed(", and you get to enjoy the party too."),
      ],
      primary: { label: "Get your instant quote", href: "#book" },
      secondary: { label: "Play a 2-minute sample round", href: SAMPLE_ROUND },
      note: hs.bookingWindow,
      visual: { kind: "showdown", scene: "answer" },
    },
    ideas: {
      id: "ideas",
      eyebrow: "Virtual holiday party ideas",
      title: ["The usual ideas,", "honestly compared."],
      lede: confirmed("Most remote teams try one of these. Each has its place, and each has a catch."),
      items: [
        {
          title: "DIY trivia on slides",
          body: confirmed(
            "Cheap and familiar. But someone on your team writes it, runs it and reads out every answer, so they never really get to play.",
          ),
        },
        {
          title: "A virtual happy hour",
          body: confirmed("Easy to set up, hard to enjoy. Thirty people on one call means one conversation at a time."),
        },
        {
          title: "Ugly sweaters and gift swaps",
          body: confirmed("Great for ten minutes of laughs. Keep them as the opener, in the minutes before the show."),
        },
        {
          title: "A hosted game show",
          highlight: true,
          body: [
            confirmed("A host runs the whole thing, "),
            toConfirm(
              "everyone plays in teams from their own phone",
              "D1 (new show): design.md §3 #1 (one phone per player, teams of about 5). Depends on F1.",
            ),
            confirmed(`, and there's a winner at the end. You get to play too. That's ${hs.name}.`),
          ],
        },
      ],
    },
    day: {
      eyebrow: "On the day",
      title: ["How to host a virtual holiday party", "without hosting it yourself."],
      lede: confirmed("You forward one calendar invite. We bring the host, the game and the energy."),
      steps: [
        { when: "Showtime", title: "Everyone joins your usual call", body: [joinOnPhones, " ", f.teams] },
        {
          when: "The show",
          title: `${hs.rounds.length} rounds, one winning team`,
          body: [
            confirmed("Trivia, picture puzzles, a music round, full-screen pictures, a survey board and "),
            f.finale,
            confirmed(". "),
            f.teamAnswer,
          ],
        },
        { when: "The finish", title: "Champions, crowned", body: [claims.awards, " ", f.names] },
      ],
    },
    action: showdownAction,
    faqTitle: ["Virtual holiday party", "questions, answered."],
    faq: [
      {
        id: "vhp-how-to-host",
        question: "How do you host a virtual holiday party for a remote team?",
        answer: [
          confirmed(
            `Pick a time in the workday, get everyone on your usual video call, and give them something to do together. With ${hs.name}, a Gatherly host runs the whole thing: ${hs.rounds.length} rounds of holiday games, from the welcome to the winners. You send the invite and play along.`,
          ),
        ],
      },
      {
        id: "vhp-how-long",
        question: "How long should a virtual holiday party be?",
        answer: [
          confirmed(
            "An hour is plenty on a video call: long enough to get properly into it, short enough that nobody drifts off. Holding it in work time helps too.",
          ),
        ],
      },
      { id: "vhp-not-christmas", question: "What if not everyone on our team celebrates Christmas?", answer: [showdownClaims.inclusive] },
      { id: "vhp-quiet", question: "Our team is quiet and cameras are usually off. Will it work?", answer: [showdownClaims.quiet] },
      { id: "vhp-hybrid", question: "Some of us are in the office and some are at home. Can we all play?", answer: [showdownClaims.hybrid] },
      {
        id: "vhp-own-traditions",
        question: "Can we add our own traditions, like a sweater contest or a few words from our CEO?",
        answer: [confirmed("Of course. Run the sweater contest or gift swap in the minutes before the show."), showdownClaims.ownMoment],
      },
    ],
    closing: {
      eyebrow: hs.bookingWindow,
      title: ["Your team's holiday party,", "sorted."],
      lede: confirmed("Your price and your date are one short request away."),
      primary: { label: "Get your instant quote", href: "#book" },
      secondary: { label: "Play a sample round", href: SAMPLE_ROUND },
    },
  },

  /* ---------------- Virtual end-of-year party (bookable) ---------------- */
  {
    slug: "virtual-end-of-year-party",
    name: "Virtual end-of-year party",
    cardLine: "Say thanks for the year and give the whole team something to play. Bookable now.",
    status: "bookable",
    category: "holiday-celebrations",
    seo: {
      title: "Virtual end-of-year party for remote teams",
      description: `Celebrate the year with your remote or hybrid team: a live-hosted game show on your usual video call, with a Gatherly host. ${hs.price.display}.`,
      shareTitle: "A virtual end-of-year party worth logging on for.",
    },
    hero: {
      eyebrow: "Year-end celebration for remote teams",
      title: ["A virtual end-of-year party", "worth logging on for."],
      lede: [
        confirmed("Say thanks for the year and give your team something to play together. A Gatherly host runs a live game show on your usual call, and "),
        hs.facts.ownPhone,
        confirmed("."),
      ],
      primary: { label: "Get your instant quote", href: "#book" },
      secondary: { label: "Play a 2-minute sample round", href: SAMPLE_ROUND },
      note: hs.bookingWindow,
      visual: { kind: "showdown", scene: "champions" },
    },
    ideas: {
      id: "ideas",
      eyebrow: "Planning the year-end",
      title: ["How to plan a virtual", "end-of-year celebration."],
      lede: confirmed("Four things make the difference on a video call, and none of them is a long speech."),
      items: [
        {
          title: "Say thanks, briefly",
          body: confirmed("A couple of minutes from a leader, at the start or the end, lands better than a slideshow of the year."),
        },
        {
          title: "Give everyone something to do",
          body: confirmed("Watching a recap isn't celebrating. A game gives everyone a part to play, including the people who never unmute."),
        },
        {
          title: "Hold it in work time",
          body: confirmed("An hour in the workday says “this is our thank-you”. An evening call says “one more meeting”."),
        },
        {
          title: "End with a winner",
          highlight: true,
          body: [
            confirmed("A clear finish gives people something to talk about in January. "),
            toConfirm(
              `${hs.name} ends on its champions, a couple of awards and a recap you can share.`,
              "Holiday Showdown design §3 #20 and §4 (champions and awards) and hs.facts.recap.",
            ),
          ],
        },
      ],
    },
    day: {
      eyebrow: "On the day",
      title: ["Your year-end hour,", "from start to finish."],
      lede: confirmed("Here's how the hour runs, with room for your own thank-you."),
      steps: [
        { when: "The welcome", title: "Everyone joins your usual call", body: [joinOnPhones, " ", f.teams] },
        {
          when: "The show",
          title: `${hs.rounds.length} rounds, played in teams`,
          body: [confirmed("Trivia, picture puzzles, music, a survey board and "), f.finale, confirmed(". "), f.teamAnswer],
        },
        {
          when: "The finish",
          title: "Champions, awards and your thank-you",
          body: [claims.awards, " ", f.names, " ", confirmed("It's the natural moment for a leader's thank-you or your own prizes.")],
        },
      ],
    },
    action: showdownAction,
    faqTitle: ["End-of-year party", "questions, answered."],
    faq: [
      {
        id: "eoy-how-to",
        question: "How do you celebrate the end of the year with a remote team?",
        answer: [
          confirmed(
            "Keep it to about an hour in the workday, say thanks briefly, and give everyone something to do together. A hosted game show does the heavy lifting: a Gatherly host runs it on your usual video call while everyone plays.",
          ),
        ],
      },
      { id: "eoy-not-christmas", question: "We don't all celebrate Christmas. Is this still a good fit?", answer: [showdownClaims.inclusive] },
      { id: "eoy-leader", question: "Can our CEO or team lead say a few words?", answer: [showdownClaims.ownMoment] },
      {
        id: "eoy-prizes",
        question: "Can we give out our own prizes or awards?",
        answer: [
          toConfirm(
            "Yes. Tell us what you're giving and your host will build it up at the end, alongside the show's own awards.",
            "Kit 'Can we make it about our company?' (prizes built up at the end) and Holiday Showdown design §4 (awards).",
          ),
        ],
      },
      { id: "eoy-january", question: "Can we hold it in January instead?", answer: [b.holidayBreak, b.lateSeason] },
      { id: "eoy-custom", question: "Can the questions be about our year?", answer: [showdownClaims.customQuestions] },
      {
        id: "eoy-time-zones",
        question: "Our team is spread across time zones. When should we hold it?",
        answer: [b.nationalWindow, confirmed("Elsewhere too? Tell us where everyone is in your request and we'll work it out with you.")],
      },
    ],
    closing: {
      eyebrow: hs.bookingWindow,
      title: ["Celebrate the year,", "together."],
      lede: confirmed("Your price and your date are one short request away."),
      primary: { label: "Get your instant quote", href: "#book" },
      secondary: { label: "Play a sample round", href: SAMPLE_ROUND },
    },
  },

  /* ---------------- Virtual team building (interest) ---------------- */
  {
    slug: "virtual-team-building",
    name: "Virtual team building",
    cardLine: "Hosted game shows your team won't dread. Two new games in development.",
    status: "interest",
    category: "team-building",
    seo: {
      title: "Virtual team building games for remote teams",
      description: `Hosted virtual team building games for remote and hybrid teams. Book ${hs.name} for December, or register interest in our two new games for the new year.`,
      shareTitle: "Virtual team building your team won't dread.",
    },
    hero: {
      eyebrow: "Virtual team building",
      title: ["Virtual team building", "your team won't dread."],
      lede: confirmed(
        "Hosted game shows made for video calls: everyone plays from their own phone, in small teams, and nobody is put on the spot. Two new games are on the way for the new year.",
      ),
      primary: { label: "Register interest", href: "#register" },
      secondary: { label: "Book a December show", href: SHOWDOWN_QUOTE },
      note: [ng.timing, " ", confirmed(`${hs.name} is bookable now.`)],
      visual: {
        kind: "games",
        main: { type: "game", id: "decades" },
        overlay: "survey",
        badge: "2 new games in development",
      },
    },
    glance: [
      { icon: "status", label: "Status", value: ng.status, detail: ng.timing },
      { icon: "clock", label: "Length", value: ng.length },
      { icon: "people", label: "Group size", value: ng.groupSize },
      { icon: "video", label: "Video call", value: ng.platforms },
      { icon: "calendar", label: "Bookable now", value: hs.name, detail: confirmed(`${hs.price.display}, for December`) },
    ],
    ideas: {
      id: "ideas",
      eyebrow: "What works on a video call",
      title: ["What good virtual team building", "actually does."],
      lede: confirmed("The best team events feel like a break, not an exercise. Our games are designed around four rules."),
      items: [
        {
          title: "Gets everyone talking in minutes",
          body: confirmed("Small teams, not one forty-person call where the same four people talk."),
        },
        {
          title: "Never puts anyone on the spot",
          body: confirmed("Everyone answers privately first. Cameras are optional, and nobody is called on or named next to a wrong answer."),
        },
        {
          title: "Lets every person be the one who knew",
          body: confirmed("Decades, pictures, surveys and puzzles. Different rounds suit different people, so everyone gets a moment."),
        },
        {
          title: "Ends on time, with a winner",
          highlight: true,
          body: confirmed("No points for speed, no dead air, and a recap at the end that's worth sharing."),
        },
      ],
    },
    day: {
      eyebrow: "How it runs",
      title: ["A hosted game show", "on your own call."],
      lede: confirmed("Here's how our new games are designed to run. The format is the same whichever you pick."),
      steps: [
        {
          when: "When you book",
          title: "Pick the game and the topics",
          body: toConfirm(
            "Choose the game, the length and the categories. Switching categories is included, and we never repeat questions for the same team.",
            "Games README (decided): categories are switched at setup, included in the price, with a no-repeat ledger per client. No booking flow exists for the new games yet.",
          ),
        },
        {
          when: "Doors open",
          title: "Everyone joins on their phone",
          body: confirmed("The host shares the game on your call. People scan the code on screen and they're in, with nothing to install."),
        },
        {
          when: "The game",
          title: "Think alone, then pick together",
          body: confirmed(
            "Everyone answers privately first. Then the app turns the team's picks into one answer, so the loudest voice doesn't decide everything.",
          ),
        },
        {
          when: "The finish",
          title: "A winner and a recap",
          body: confirmed("The champions are crowned on the shared screen, and a recap of the game is ready to share afterwards."),
        },
      ],
      roles: gameRoles,
    },
    fit: {
      eyebrow: "Which game fits",
      title: ["Two new games", "for the new year."],
      lede: [
        confirmed("We're building two new hosted games for team socials all year round. They aren't bookable yet."),
        " ",
        ng.timing,
      ],
      games: [
        {
          id: "decades",
          fit: confirmed("Best for mixed-age teams: every generation gets a decade to lead, and close answers still score."),
        },
        {
          id: "survey",
          fit: confirmed("Best for teams who don't know each other well yet: the finale shows what your own team really thinks."),
        },
      ],
      meanwhile: {
        title: `Need something for December? ${hs.name} is bookable now.`,
        body: confirmed(`Our live-hosted holiday game show, at ${hs.price.display}. Play a two-minute sample round first if you like.`),
        cta: { label: "Plan a virtual holiday party", href: "/virtual-holiday-party" },
      },
    },
    details: {
      eyebrow: "What we can tell you",
      title: ["The details", "so far."],
      lede: confirmed("Here's what's designed and what's still being decided. We'd rather tell you straight than guess."),
      items: gameDetails({ icon: "status", label: "Status", value: ng.status, detail: ng.timing }),
    },
    action: {
      eyebrow: "Register interest",
      title: ["Hear the moment", "they're bookable."],
      lede: confirmed("Tell us your team size and roughly when you're thinking. It takes about a minute."),
      points: [claims.interestReply, confirmed("No commitment and nothing to pay."), confirmed("Planning for December instead? Holiday Showdown is bookable now.")],
    },
    faqTitle: ["Virtual team building", "questions, answered."],
    faq: [
      {
        id: "vtb-good-activities",
        question: "What are good virtual team building activities for remote teams?",
        answer: [
          confirmed(
            "The ones that feel like a break: short, in work time, played in small teams, with nobody put on the spot. Hosted game shows tick all of those boxes, because someone else runs them and everyone gets a part to play.",
          ),
        ],
      },
      {
        id: "vtb-book-now",
        question: "Can we book a team building game right now?",
        answer: [
          confirmed(`${hs.name} is bookable now for December, at ${hs.price.display}.`),
          toConfirm(
            "Our two new games, Wish You Were Then and Crowd Pleaser, aren't bookable yet. Register interest and we'll let you know as soon as they are.",
            "Working names until a trademark search (games README).",
          ),
        ],
      },
      { id: "vtb-when", question: "When will the new games be ready?", answer: [ng.timing, confirmed("Register interest and you'll hear as soon as dates open.")] },
      { id: "vtb-cost", question: "How much will they cost?", answer: [noPriceYet] },
      { id: "vtb-quiet", question: "Our team is quiet and cameras-off. Will it work?", answer: [quietGames] },
      {
        id: "vtb-size",
        question: "How many people can play?",
        answer: [
          toConfirm(
            "They're designed for 8 to 60 players and work from 4. Bigger group? Tell us when you register.",
            "Both designs: built for 8–60, work for 4–200. No booking cap set.",
          ),
        ],
      },
      {
        id: "vtb-hybrid",
        question: "Some of us share a meeting room. Does that work?",
        answer: [
          toConfirm(
            "Yes. Everyone in the room can play on their own phone, or the room's screen can join as its own team.",
            "Both designs: a room screen joins as its own team and states its headcount; the invite asks people in a room to use their own phones.",
          ),
        ],
      },
      { id: "vtb-self-hosted", question: "Can we run it ourselves?", answer: [claims.selfHosted] },
    ],
    closing: {
      eyebrow: "Register interest",
      title: ["Make the next team social", "the good kind."],
      lede: confirmed("Tell us your team size and roughly when. We'll let you know the moment the new games are bookable."),
      primary: { label: "Register interest", href: "#register" },
      secondary: { label: `Book ${hs.name} for December`, href: SHOWDOWN_QUOTE },
    },
  },

  /* ---------------- Virtual onboarding social (interest) ---------------- */
  {
    slug: "virtual-onboarding-social",
    name: "Virtual onboarding social",
    cardLine: "Welcome new hires with a game, not a round of awkward icebreakers. In development.",
    status: "interest",
    category: "team-building",
    interest: "onboarding",
    seo: {
      title: "Virtual onboarding social: welcome new hires",
      description:
        "Welcome new hires to your remote team with a hosted game, not an awkward round of icebreakers. In development at Gatherly: register your interest.",
      shareTitle: "Welcome new hires, without the awkward icebreakers.",
    },
    hero: {
      eyebrow: "Onboarding social for remote teams",
      title: ["A virtual onboarding social,", "minus the awkward icebreakers."],
      lede: confirmed(
        "Meeting a whole team through a grid of faces is hard. A hosted game puts new hires on a small team, gives everyone something to do together, and never puts the new person on the spot.",
      ),
      primary: { label: "Register interest", href: "#register" },
      secondary: { label: "See how it runs", href: "#on-the-day" },
      note: [ng.timing],
      visual: {
        kind: "games",
        main: { type: "game", id: "survey" },
        overlay: "decades",
        badge: "In development",
      },
    },
    glance: [
      { icon: "status", label: "Status", value: ng.status, detail: ng.timing },
      { icon: "people", label: "Made for", value: confirmed("New hires and their team"), detail: confirmed("One new starter or a whole cohort") },
      {
        icon: "clock",
        label: "Length",
        value: toConfirm("30 or 60 minutes", "Both designs offer 30 and 60 minutes (and 45, 90). 30 suits a busy first week (inferred)."),
      },
      { icon: "video", label: "Video call", value: ng.platforms },
    ],
    ideas: {
      id: "ideas",
      eyebrow: "Welcoming new hires remotely",
      title: ["Virtual icebreakers for new hires,", "without the spotlight."],
      lede: confirmed(
        "The classic “two truths and a lie” round puts the newest person in the spotlight on day one. A game flips it: the whole team plays, and new hires get to know people by playing alongside them.",
      ),
      items: [
        {
          title: "Small teams, mixed for you",
          body: toConfirm(
            "New hires land on a team of about five with people from across the company, not just their own desk.",
            "Both designs: teams of 3–6 (target 5), auto-mixed; the decades design can mix by department.",
          ),
        },
        {
          title: "Learn the team, no spotlight",
          body: confirmed("Answers are anonymous and private. New hires find out what the team thinks and laughs at, without having to perform."),
        },
        {
          title: "Nobody asked for a fun fact",
          body: confirmed("Cameras are optional and no one is called on. Joining in is as easy as tapping an answer."),
        },
        {
          title: "Something to talk about on Monday",
          highlight: true,
          body: confirmed("A shared win, a few team names that stuck, and an easy way into the next conversation."),
        },
      ],
    },
    day: {
      eyebrow: "How it runs",
      title: ["How a welcome game", "runs on the day."],
      lede: confirmed("Designed for a slot in the first week or two, in work time."),
      steps: [
        { when: "Before", title: "Tell us who's new", body: claims.welcomeLine },
        {
          when: "Doors open",
          title: "Everyone joins on their phone",
          body: confirmed("People scan the code on your shared screen. While everyone arrives, they answer a few quick, anonymous questions."),
        },
        {
          when: "The game",
          title: "Think alone, then pick together",
          body: confirmed("Everyone answers privately first, then the team picks one answer together in the app. New voices count as much as old ones."),
        },
        { when: "The finale", title: "The team's own answers", body: claims.roomFinale },
        {
          when: "After",
          title: "A recap to share",
          body: confirmed("Team names, winners and highlights, ready to drop into your team channel."),
        },
      ],
      roles: gameRoles,
    },
    fit: {
      eyebrow: "Which game fits",
      title: ["The game we're building", "for exactly this."],
      lede: [confirmed("Two new hosted games are in development. Neither is bookable yet."), " ", ng.timing],
      games: [
        {
          id: "survey",
          fit: confirmed(
            "The best fit for onboarding: the finale is built from the room's own anonymous answers, so new hires learn how the team thinks without being put on the spot.",
          ),
        },
        {
          id: "decades",
          fit: confirmed("A close second for mixed-age teams: every generation gets a decade to lead, so new and long-time colleagues each get their moment."),
        },
      ],
      meanwhile: {
        title: `Welcoming someone in December? ${hs.name} is bookable now.`,
        body: confirmed("A holiday party makes a good first team event, and it's ready to book today."),
        cta: { label: "Plan a virtual holiday party", href: "/virtual-holiday-party" },
      },
    },
    details: {
      eyebrow: "What we can tell you",
      title: ["The details", "so far."],
      lede: confirmed("Here's what's designed and what's still being decided. We'd rather tell you straight than guess."),
      items: gameDetails(
        { icon: "status", label: "Status", value: ng.status, detail: ng.timing },
        toConfirm("30 or 60 minutes", "Both designs offer 30 and 60 minutes (and 45, 90). 30 suits a busy first week (inferred)."),
        confirmed("Thirty minutes fits a busy first week. Sixty gives everyone more time together."),
      ),
    },
    action: {
      eyebrow: "Register interest",
      title: ["Hear the moment", "it's bookable."],
      lede: confirmed("Tell us roughly how many people and when your next new starters join. It takes about a minute."),
      points: [
        claims.interestReply,
        confirmed("It's saved as interest in onboarding socials, so we'll plan around new starters."),
        confirmed("No commitment and nothing to pay."),
      ],
    },
    faqTitle: ["Onboarding social", "questions, answered."],
    faq: [
      {
        id: "vos-activities",
        question: "What are good virtual onboarding activities for new hires?",
        answer: [
          confirmed(
            "Ones that let new people meet the team without performing for it: small groups, something to do together, and no spotlight. A hosted game does all three, and gives everyone something to talk about afterwards.",
          ),
        ],
      },
      {
        id: "vos-when",
        question: "When should we hold an onboarding social?",
        answer: [
          confirmed(
            "In the first week or two, during work hours. Late enough that new hires have their logins sorted, early enough that faces still need names.",
          ),
        ],
      },
      {
        id: "vos-know-team",
        question: "Do new hires need to know the team to play?",
        answer: [
          confirmed(
            "No. The questions are general knowledge, so new hires start on an equal footing. The team's own answers come in at the end, and that's how they learn about everyone.",
          ),
        ],
      },
      { id: "vos-cohort", question: "We're welcoming a whole cohort. Does that work?", answer: [claims.mixedTeams] },
      {
        id: "vos-shy",
        question: "What about new hires who are shy or keep their camera off?",
        answer: [confirmed("That's who it's designed for. Cameras are optional, answers are private, and nobody is called on or named next to a wrong answer.")],
      },
      {
        id: "vos-book-now",
        question: "Can we book one now?",
        answer: [
          confirmed("Not yet: the games are still in development. Register interest and we'll let you know when they're bookable."),
          confirmed(`Welcoming someone in December? ${hs.name} is bookable now and makes a good first team event.`),
        ],
      },
      { id: "vos-cost", question: "How much will it cost?", answer: [noPriceYet] },
      { id: "vos-repeat", question: "Can we run it ourselves for every new cohort?", answer: [claims.selfHosted] },
    ],
    closing: {
      eyebrow: "Register interest",
      title: ["Give new hires", "a proper welcome."],
      lede: confirmed("Register interest and we'll let you know as soon as our new games are bookable."),
      primary: { label: "Register interest", href: "#register" },
      secondary: { label: "See team building", href: "/virtual-team-building" },
    },
  },

  /* ---------------- Virtual farewell and retirement party (interest) ---------------- */
  {
    slug: "virtual-farewell-party",
    name: "Virtual farewell or retirement",
    cardLine: "A send-off the whole team can join in, with room for the toasts. In development.",
    status: "interest",
    category: "special-occasions",
    seo: {
      title: "Virtual farewell and retirement parties",
      description:
        "Plan a virtual farewell or retirement party for your remote team: a hosted game everyone can join, with room for the toasts. In development: tell us your date.",
      shareTitle: "A virtual farewell party that does them justice.",
    },
    hero: {
      eyebrow: "Farewells and retirements",
      title: ["A virtual farewell party", "that does them justice."],
      lede: confirmed(
        "Whether it's a retirement after thirty years or a teammate moving on, the send-off should be about them and fun for everyone else. We're building hosted games for exactly this, with room left for the toasts.",
      ),
      primary: { label: "Tell us about the send-off", href: "#register" },
      secondary: { label: "Ideas you can use now", href: "#ideas" },
      note: [ng.timing],
      visual: {
        kind: "games",
        main: {
          type: "photo",
          src: "/images/photos/special-occasions.jpg",
          alt: "A video call celebration with balloons and party hats",
        },
        overlay: "decades",
        badge: "Hosted send-offs, in development",
      },
    },
    glance: [
      { icon: "status", label: "Status", value: ng.status, detail: ng.timing },
      {
        icon: "people",
        label: "Made for",
        value: confirmed("Farewells and retirements"),
        detail: confirmed("A teammate moving on, or a career well done"),
      },
      {
        icon: "clock",
        label: "Length",
        value: toConfirm("30 to 60 minutes", "Both designs offer 30, 45, 60 and 90 minutes; a send-off needs room for speeches (inferred)."),
        detail: confirmed("Plus time for the speeches"),
      },
      { icon: "video", label: "Video call", value: ng.platforms },
    ],
    ideas: {
      id: "ideas",
      eyebrow: "Virtual retirement party ideas",
      title: ["How to plan a virtual", "farewell or retirement party."],
      lede: confirmed("A few things make a remote send-off feel personal. You can do all of them, with or without us."),
      items: [
        {
          title: "Collect messages in advance",
          body: confirmed(
            "Ask everyone for a line or a photo the week before and gather them in one card or slideshow. Quiet colleagues get their say without an open mic.",
          ),
        },
        {
          title: "Keep the speeches short and early",
          body: confirmed("Two or three speakers, a couple of minutes each, while everyone is fresh. Then move on to something everyone can join."),
        },
        {
          title: "Play something together",
          body: confirmed(
            "A game gives the whole team a part to play, not just the people making speeches. A trip through the decades they worked through suits a retirement.",
          ),
        },
        {
          title: "Give them the last word",
          highlight: true,
          body: confirmed("End with the guest of honour. Hand them the floor, then let people stay on to chat."),
        },
      ],
    },
    day: {
      eyebrow: "How it runs",
      title: ["How a hosted send-off", "is designed to run."],
      lede: confirmed("Speeches first, a game the whole team plays, then the floor goes back to the guest of honour."),
      steps: [
        {
          when: "Before",
          title: "Tell us about them",
          body: toConfirm(
            "Their first name for a welcome on the big screen, and roughly which decades they'd know best.",
            "Decades design §3: a welcome line on the presenter, and the span of decades is a setup option (1960s optional).",
          ),
        },
        {
          when: "The welcome",
          title: "Speeches while everyone's fresh",
          body: [confirmed("Open with your speakers. "), claims.hostTime],
        },
        {
          when: "The game",
          title: "The whole team plays",
          body: [confirmed("Small teams play from their phones. "), claims.decadesSixties],
        },
        {
          when: "The finish",
          title: "The last word",
          body: confirmed("The champions are crowned, then the floor goes back to the guest of honour."),
        },
        { when: "After", title: "A recap to keep", body: confirmed("The team names, the winners and the highlights, to share or to send them.") },
      ],
      roles: gameRoles,
    },
    fit: {
      eyebrow: "Which game fits",
      title: ["The games we're building", "for send-offs."],
      lede: [confirmed("Neither is bookable yet. Here's why each one suits a farewell."), " ", ng.timing],
      games: [
        {
          id: "decades",
          fit: [
            confirmed("For a retirement: a trip back through the decades of their career, where close answers score and every generation can play. "),
            claims.decadesSixties,
          ],
        },
        {
          id: "survey",
          fit: confirmed("For a farewell: guess the top answers, then what your own team said. The finale is built from the room's anonymous answers."),
        },
      ],
      meanwhile: {
        title: "Saying goodbye in December?",
        body: confirmed(`${hs.name}, our live-hosted holiday game show, is bookable now and can double as the send-off.`),
        cta: { label: "Plan a virtual holiday party", href: "/virtual-holiday-party" },
      },
    },
    details: {
      eyebrow: "What we can tell you",
      title: ["The details", "so far."],
      lede: confirmed("Here's what's designed and what's still being decided. We'd rather tell you straight than guess."),
      items: gameDetails(
        {
          icon: "calendar",
          label: "Short notice?",
          value: confirmed("Tell us your date"),
          detail: confirmed("Farewells often come with two weeks' notice. We'll tell you honestly what we can do by then."),
        },
        toConfirm("30 to 60 minutes", "Both designs offer 30, 45, 60 and 90 minutes; a send-off needs room for speeches (inferred)."),
        confirmed("Leave another fifteen or twenty minutes for the speeches and stories."),
      ),
    },
    action: {
      eyebrow: "Tell us about it",
      title: ["Tell us about", "the send-off."],
      lede: confirmed("The date, roughly how many people, and a little about the person you're celebrating. It takes about a minute."),
      points: [claims.sendoffReply, confirmed("If it's in December, we'll point you to what's bookable now."), confirmed("No commitment and nothing to pay.")],
    },
    faqTitle: ["Farewell and retirement", "questions, answered."],
    faq: [
      {
        id: "vfp-how-to",
        question: "How do you throw a virtual retirement party?",
        answer: [
          confirmed(
            "Pick a time in the workday, collect messages ahead of time, keep the speeches short and early, then give everyone something to do together. End by handing the floor back to the guest of honour.",
          ),
        ],
      },
      {
        id: "vfp-ideas",
        question: "What are good virtual farewell party ideas for a coworker?",
        answer: [
          confirmed(
            "A shared card or slideshow of messages, a short round of toasts, and a game the whole team can play. A hosted game means nobody has to MC, so the organizer gets to join in too.",
          ),
        ],
      },
      {
        id: "vfp-how-long",
        question: "How long should a virtual farewell be?",
        answer: [
          confirmed(
            "About an hour: fifteen or twenty minutes of speeches and stories, thirty or forty minutes of something everyone plays, and a few minutes at the end for the guest of honour.",
          ),
        ],
      },
      {
        id: "vfp-personal",
        question: "Can the game be about the person who's leaving?",
        answer: [
          confirmed(
            "Not yet. Personal formats like “How well do you know them?” are on our list of ideas, but they aren't built. The games we're building now are general, with room around them for your own speeches and stories.",
          ),
        ],
      },
      {
        id: "vfp-book-now",
        question: "Can we book a farewell game now?",
        answer: [
          confirmed("Not yet: our new games are still in development. Tell us your date anyway, and we'll reply with what's possible."),
          confirmed(`If the send-off is in December, ${hs.name} is bookable now.`),
        ],
      },
      {
        id: "vfp-ages",
        question: "Will it work for a mix of ages?",
        answer: [
          confirmed(
            "That's what our decades game is designed for. Close answers score, the trip passes through every decade so different people get to lead, and no question ever asks anyone's age.",
          ),
        ],
      },
      { id: "vfp-cost", question: "How much will it cost?", answer: [noPriceYet] },
    ],
    closing: {
      eyebrow: "Tell us your date",
      title: ["Give them", "a proper send-off."],
      lede: confirmed("Tell us the date and a little about them. We'll reply with what's possible."),
      primary: { label: "Tell us about the send-off", href: "#register" },
      secondary: { label: "See celebration ideas", href: "/experiences/special-occasions" },
    },
  },
];

export const getOccasion = (slug: string) => {
  const occasion = occasions.find((o) => o.slug === slug);
  if (!occasion) throw new Error(`content/occasions: no occasion "${slug}"`);
  return occasion;
};

/** The occasion pages that belong with a category page (for cross-links). */
export const occasionsForCategory = (category: string) => occasions.filter((o) => o.category === category);
