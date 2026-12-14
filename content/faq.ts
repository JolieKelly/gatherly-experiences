import { holidayShowdown } from "./holiday-showdown";
import { confirmed, toConfirm, type Fact } from "./fact";

export type FaqItem = {
  id: string;
  question: string;
  /** Answer paragraphs. Unconfirmed ones render highlighted in review mode. */
  answer: Fact[];
  /** Show on the homepage / product page teaser. */
  featured?: boolean;
  topic: "general" | "holiday-showdown" | "booking";
};

const f = holidayShowdown.facts;

/**
 * Buyer worries about Holiday Showdown, answered once here and reused by
 * /holiday-showdown, the occasion pages and /faq. All describe the new show
 * (D1), so they're unconfirmed.
 */
export const showdownClaims = {
  inclusive: toConfirm(
    "It's a holiday party, not a Christmas quiz. The show leans on winter, New Year and traditions from around the world, nothing in it is religious, and nobody needs to celebrate Christmas to do well.",
    "Holiday Showdown design §9 (set dressing about 80% winter and New Year, nothing religious; 'customs yes, belief never') and sales kit F11. Check it against the final December question set.",
  ),
  quiet: toConfirm(
    "Yes. Cameras are optional, everyone answers privately on their own phone, and nobody is called on or named next to a wrong answer.",
    "D1 (new show): design.md §2 (nobody's name next to a wrong answer, nobody put on the spot) and kit F5 (cameras optional). Depends on F1.",
  ),
  hybrid: toConfirm(
    "Yes. People in a meeting room can play together as their own team, with the room on the call, and everyone else plays from wherever they are.",
    "D1 (new show): design.md §5.1 (room teams up to 8) and the kit's 'Some of us are in the office' answer. Depends on F1.",
  ),
  ownMoment: toConfirm(
    "Yes. Tell us when you book and your host makes room for a few words or your prizes at the awards, or at the welcome if you'd rather open with it.",
    "Holiday Showdown design DT-22 (the organizer's word at the awards; at the welcome on request) and the kit's answer on prizes.",
  ),
  customQuestions: toConfirm(
    "Not this season. The questions are set so the show runs tight and ends on time. Your year's highlights fit best in your own thank-you, at the start or the end.",
    "Kit F15: custom company questions aren't offered (spec 07 suggests 3 for CAD 150). Change this if you decide to offer them.",
  ),
};

export const faq: FaqItem[] = [
  {
    id: "what-is-gatherly",
    topic: "general",
    question: "What is Gatherly?",
    answer: [
      confirmed(
        "Gatherly runs virtual games and hosted experiences that bring people together when they can't be in the same room. We're built for remote and hybrid teams, and our experiences work just as well for friends and family.",
      ),
    ],
  },
  {
    id: "how-does-it-work",
    topic: "holiday-showdown",
    featured: true,
    question: "How does Holiday Showdown work?",
    answer: [
      confirmed(
        "Your team gets on your usual video call with a Gatherly host, who shares the game on screen. The host runs six themed rounds and reveals every answer as the points add up.",
      ),
      toConfirm(
        "Everyone joins in their phone's browser with the code on screen, and teams of about five are made for you. Everyone answers on their own phone, and your team's answer is the one most of you back.",
        "D1 (new show): design.md §2, §3 #1, §5.1–5.2 (one phone per player, teams of about 5, team answer by backing). Depends on F1 (which app runs December).",
      ),
    ],
  },
  {
    id: "cost",
    topic: "booking",
    featured: true,
    question: "How much does it cost?",
    answer: [confirmed(`Holiday Showdown is ${holidayShowdown.price.display}.`), holidayShowdown.price.taxNote],
  },
  {
    id: "how-long",
    topic: "holiday-showdown",
    featured: true,
    question: "How long is a session?",
    answer: [f.duration, f.durationDetail],
  },
  {
    id: "group-size",
    topic: "holiday-showdown",
    featured: true,
    question: "How many people can play?",
    answer: [f.groupSize, f.groupSizeDetail, f.teams],
  },
  {
    id: "platforms",
    topic: "holiday-showdown",
    question: "Which video platforms do you work with?",
    answer: [f.platforms, f.platformsDetail, f.techCheck],
  },
  {
    id: "downloads",
    topic: "holiday-showdown",
    question: "Does anyone need to download anything?",
    answer: [f.devices],
  },
  {
    id: "quiet",
    topic: "holiday-showdown",
    question: "Our team is quiet and cameras are usually off. Will it work?",
    answer: [showdownClaims.quiet, f.names],
  },
  {
    id: "not-christmas",
    topic: "holiday-showdown",
    question: "What if not everyone on our team celebrates Christmas?",
    answer: [showdownClaims.inclusive],
  },
  {
    id: "hybrid",
    topic: "holiday-showdown",
    question: "Some of us are in the office and some are at home. Can we all play?",
    answer: [showdownClaims.hybrid],
  },
  {
    id: "own-moment",
    topic: "holiday-showdown",
    question: "Can we add our own moment, like prizes or a few words from our CEO?",
    answer: [showdownClaims.ownMoment],
  },
  {
    id: "custom-questions",
    topic: "holiday-showdown",
    question: "Can the questions be about our company?",
    answer: [showdownClaims.customQuestions],
  },
  {
    id: "booking",
    topic: "booking",
    question: "How do we book?",
    answer: [
      confirmed(
        "Pick a date and your headcount on the Holiday Showdown page (or our contact page) to see your price straight away, then send one short booking request. For anything else, use our enquiry form.",
      ),
      f.booking,
    ],
  },
  {
    id: "paying",
    topic: "booking",
    question: "When do we pay?",
    answer: [f.payLater, f.payment, holidayShowdown.price.taxNote, f.paymentMethods],
  },
  {
    id: "try-it",
    topic: "holiday-showdown",
    featured: true,
    question: "Can we try it before we book?",
    answer: [
      confirmed(
        "Yes. Play the sample round on the Holiday Showdown page: real questions from the show, right in your browser, in about two minutes.",
      ),
    ],
  },
  {
    id: "other-occasions",
    topic: "general",
    question: "Do you run experiences for other occasions?",
    answer: [
      confirmed(
        "Holiday Showdown is available now. We're developing experiences for team building, special occasions, game nights, wellness, creative workshops and friendly competitions. Tell us what you're planning and we'll let you know what's possible.",
      ),
    ],
  },
  {
    id: "self-hosted",
    topic: "general",
    question: "Can we run a Gatherly experience ourselves?",
    answer: [
      confirmed(
        "Self-hosted experiences are coming soon. Join the waitlist and we'll let you know as soon as they launch.",
      ),
    ],
  },
  {
    id: "who-hosts",
    topic: "holiday-showdown",
    question: "Who hosts the session?",
    answer: [
      toConfirm(
        "A Gatherly host leads the whole session, from welcome to winners.",
        "Who are the hosts? Add a line about them (experience, personality) if possible.",
      ),
    ],
  },
];

export const featuredFaq = faq.filter((item) => item.featured);

export const faqById = (id: string) => {
  const item = faq.find((q) => q.id === id);
  if (!item) throw new Error(`content/faq: no FAQ "${id}"`);
  return item;
};
