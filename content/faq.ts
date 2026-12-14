import { holidayShowdown } from "./holiday-showdown";
import { confirmed, toConfirm, type Fact } from "./fact";

export type FaqPageTopic = "getting-to-know" | "experiences" | "bookings" | "planning";

export type FaqItem = {
  id: string;
  question: string;
  /** Answer paragraphs. Unconfirmed ones render highlighted in review mode. */
  answer: Fact[];
  /** Optional bullet list appended to the answer. */
  answerList?: Fact[];
  /** Show on the homepage / product page teaser. */
  featured?: boolean;
  topic: "general" | "holiday-showdown" | "booking" | FaqPageTopic;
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

export const faqPage: FaqItem[] = [
  {
    id: "page-what-is-gatherly",
    topic: "getting-to-know",
    question: "What is Gatherly?",
    answer: [
      confirmed(
        "Gatherly is a virtual experience platform designed to bring people together through interactive games, activities, and shared experiences. Whether you're connecting with coworkers, celebrating with friends, or spending time with family, we make virtual gatherings more engaging, interactive, and fun.",
      ),
    ],
  },
  {
    id: "page-who-is-gatherly-for",
    topic: "getting-to-know",
    question: "Who is Gatherly for?",
    answer: [
      confirmed(
        "Gatherly is for anyone looking to bring people together! Our experiences are designed for companies, teams, remote and hybrid workplaces, friend groups, and families looking for a fun and memorable way to connect.",
      ),
    ],
  },
  {
    id: "page-experience-types",
    topic: "getting-to-know",
    question: "What types of experiences does Gatherly offer?",
    answer: [
      confirmed(
        "We offer a variety of virtual games, activities, and experiences designed for different occasions and group needs. From team-building challenges and social game nights to holiday celebrations and special occasions, there's something for every kind of gathering.",
      ),
    ],
  },
  {
    id: "page-company-required",
    topic: "getting-to-know",
    question: "Do I need to be part of a company to use Gatherly?",
    answer: [
      confirmed(
        "Not at all! While many of our experiences are designed with workplace teams in mind, Gatherly is also for friends, families, and groups looking to connect and have fun together.",
      ),
    ],
  },
  {
    id: "page-hosted-vs-self-hosted",
    topic: "experiences",
    question: "What's the difference between hosted and self-hosted experiences?",
    answer: [
      confirmed(
        "Virtual Hosted Experiences: Sit back and enjoy! One of our hosts leads your experience, guides participants through the activities, and keeps the energy going so everyone can focus on having fun.",
      ),
      confirmed(
        "Virtual Self-Hosted Experiences: Prefer to take the lead? Self-hosted experiences are designed to give you everything you need to run the fun yourself, whenever it works for your group!",
      ),
    ],
  },
  {
    id: "page-how-hosted-works",
    topic: "experiences",
    question: "How do virtual hosted experiences work?",
    answer: [
      confirmed(
        "Once you've selected your experience and arranged your booking, your group joins virtually at the scheduled time. Your host guides everyone through the activities, explains the games, and keeps things running smoothly from start to finish.",
      ),
    ],
  },
  {
    id: "page-downloads",
    topic: "experiences",
    question: "Do we need to download anything?",
    answer: [
      confirmed(
        "No, our experiences are designed to make joining easy. Any specific platform, access links, or technical requirements will be communicated before your scheduled experience.",
      ),
    ],
  },
  {
    id: "page-different-locations",
    topic: "experiences",
    question: "Can participants join from different locations?",
    answer: [
      confirmed(
        "Absolutely! That's the beauty of Gatherly. Participants can join from different offices, cities, or locations, making it easy to bring everyone together no matter where they are.",
      ),
    ],
  },
  {
    id: "page-interactive",
    topic: "experiences",
    question: "Are Gatherly experiences interactive?",
    answer: [
      confirmed(
        "Absolutely! We believe virtual gatherings should be more than just another video call. Our experiences are designed to get people involved through interactive games, challenges, friendly competition, and opportunities to connect.",
      ),
    ],
  },
  {
    id: "page-customized",
    topic: "experiences",
    question: "Can experiences be customized for our group?",
    answer: [
      confirmed(
        "We want your gathering to feel special! Depending on the experience, there may be opportunities to personalize certain details to suit your group, occasion, or organization. Let us know what you have in mind when reaching out.",
      ),
    ],
  },
  {
    id: "page-how-to-book",
    topic: "bookings",
    question: "How do I book an experience?",
    answer: [
      confirmed(
        "Getting started is easy! Explore our available experiences, find one that suits your group, and reach out to us! Let us know what you're planning, and we'll help you with the next steps.",
      ),
    ],
  },
  {
    id: "page-how-far-in-advance",
    topic: "bookings",
    question: "How far in advance should I book?",
    answer: [
      confirmed(
        "We recommend reaching out as early as possible, especially for larger groups, holiday celebrations, and special occasions. This gives us more time to coordinate the details and help make your gathering a success.",
      ),
    ],
  },
  {
    id: "page-group-size",
    topic: "bookings",
    question: "Is there a minimum or maximum group size?",
    answer: [
      confirmed(
        "Group sizes may vary depending on the experience. Whether you're planning something for a small team or a larger group, reach out and we'll help you find an option that works.",
      ),
    ],
  },
  {
    id: "page-multiple-experiences",
    topic: "bookings",
    question: "Can I book multiple experiences for one event?",
    answer: [
      confirmed(
        "Looking to make a full day or celebration out of it? We'd love to hear what you're planning. Reach out to discuss combining experiences or creating a gathering with multiple activities.",
      ),
    ],
  },
  {
    id: "page-after-inquiry",
    topic: "bookings",
    question: "What happens after I submit a booking inquiry?",
    answer: [
      confirmed(
        "Once we receive your inquiry, we'll connect with you to discuss your preferred experience, group size, date, and any other details. We'll then walk you through the next steps to get your gathering planned.",
      ),
    ],
  },
  {
    id: "page-cancellation",
    topic: "bookings",
    question: "What is your cancellation or rescheduling policy?",
    answer: [
      confirmed(
        "We understand that plans can change. Cancellation and rescheduling arrangements will be communicated as part of your booking details. If you need to make a change, please contact us as soon as possible.",
      ),
    ],
  },
  {
    id: "page-occasions",
    topic: "planning",
    question: "What occasions can I use Gatherly for?",
    answer: [confirmed("Almost any occasion worth bringing people together for! Some popular ideas include:")],
    answerList: [
      confirmed("Team-building activities"),
      confirmed("Virtual holiday parties"),
      confirmed("Employee appreciation events"),
      confirmed("New employee onboarding"),
      confirmed("Company celebrations and milestones"),
      confirmed("Social and game nights"),
      confirmed("Birthdays and special occasions"),
      confirmed("Virtual get-togethers with friends and family"),
    ],
  },
  {
    id: "page-corporate-events",
    topic: "planning",
    question: "Can Gatherly accommodate corporate events?",
    answer: [
      confirmed(
        "Absolutely! Gatherly is designed with workplace connection and employee engagement in mind. Whether you're planning a team-building session, a department social, or a company-wide celebration, we'd love to help bring your team together.",
      ),
    ],
  },
  {
    id: "page-large-company",
    topic: "planning",
    question: "Can we organize an experience for a large company or multiple departments?",
    answer: [
      confirmed(
        "Yes! Tell us about your group, how many people you'd like to include, and what you're looking to achieve. We'll help explore the best options for your gathering.",
      ),
    ],
  },
  {
    id: "page-equipment",
    topic: "planning",
    question: "Do participants need any special equipment?",
    answer: [
      confirmed(
        "Participants will generally need a device with internet access to join their virtual experience. Any additional requirements will depend on the specific activity and will be shared ahead of time.",
      ),
    ],
  },
  {
    id: "page-virtual-game-experience",
    topic: "planning",
    question: "What if someone has never participated in a virtual game before?",
    answer: [
      confirmed(
        "No experience necessary! Our hosted experiences are designed to be easy to follow, with instructions and guidance provided along the way. Everyone can jump in, participate, and enjoy themselves.",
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
