import { confirmed, toConfirm, type Fact } from "./fact";

export type CategoryStatus = "available" | "in-development";

export type GameConcept = {
  name: Fact;
  description: string;
};

export type Category = {
  number: string;
  slug: string;
  title: string;
  /** One-line description (confirmed copy from the v1 site). */
  description: string;
  /** Short buyer-facing line for cards (new V2 copy). */
  pitch: string;
  status: CategoryStatus;
  /** null = no suitable photo yet (render a branded gradient tile instead). */
  image: { src: string; alt: string } | null;
  /** Slugs of bookable products in this category. */
  products: string[];
  /** Ideas from the v1 catalog. Not bookable yet: show as "in development". */
  concepts: GameConcept[];
};

const renamed = (name: string, original: string): Fact =>
  toConfirm(
    name,
    `Renamed from "${original}" (a trademarked TV/game brand). Confirm the new name.`,
  );

const c = (name: string): Fact => confirmed(name);

export const categories: Category[] = [
  {
    number: "01",
    slug: "team-building",
    title: "Team Building",
    description: "Strengthening connections and collaboration between coworkers.",
    pitch: "Puzzles, challenges and friendly competition that get teams working together.",
    status: "in-development",
    image: {
      src: "/images/photos/team-building.jpg",
      alt: "Coworkers laughing together around a laptop",
    },
    products: [],
    concepts: [
      { name: c("Virtual Escape Room"), description: "Teams solve clues, puzzles and riddles to escape before time runs out." },
      { name: c("The Great Scavenger Hunt"), description: "Players race to find random objects around their homes." },
      { name: c("The Survival Challenge"), description: "Teams rank essential items needed to survive a fictional scenario." },
      { name: c("Office Olympics"), description: "A series of silly, timed challenges completed individually or in teams." },
      { name: c("The Blind Drawing Challenge"), description: "One person describes an image while another draws it without seeing it." },
    ],
  },
  {
    number: "02",
    slug: "holiday-celebrations",
    title: "Holiday Celebrations",
    description: "Christmas, Halloween, Valentine's Day, Easter and other holiday celebrations.",
    pitch: "Seasonal game shows that turn the team holiday party into the highlight of the year.",
    status: "available",
    image: {
      src: "/images/photos/holiday-celebrations.jpg",
      alt: "A festive video call full of people in holiday hats and sweaters",
    },
    products: ["holiday-showdown"],
    concepts: [
      { name: c("Holiday Trivia"), description: "Festive trivia covering holiday movies, music, traditions and fun facts." },
      { name: renamed("The Festive Feud", "Holiday Family Feud"), description: "Teams guess the most popular answers to holiday-themed survey questions." },
      { name: c("Guess the Christmas Movie"), description: "Identify holiday movies using images and clues." },
      { name: c("Holiday Scavenger Hunt"), description: "Find festive objects around your home before time runs out." },
      { name: renamed("Guess That Holiday Tune", "Name That Holiday Tune"), description: "Guess popular holiday songs from short audio clips." },
    ],
  },
  {
    number: "03",
    slug: "special-occasions",
    title: "Celebrations & Special Occasions",
    description: "Birthdays, anniversaries, retirements, farewells and important milestones.",
    pitch: "Personal, hosted celebrations for retirements, farewells and work milestones.",
    status: "in-development",
    image: {
      src: "/images/photos/special-occasions.jpg",
      alt: "A video call celebration with balloons and party hats",
    },
    products: [],
    concepts: [
      { name: c("How Well Do You Know Them?"), description: "Guests answer personalized questions about the guest of honour." },
      { name: c("Guess the Memory"), description: "Players guess who shared a particular memory or story." },
      { name: c("Who Said It?"), description: "Guess which person said a funny quote or statement." },
      { name: c("Guess the Year"), description: "Identify the year based on events, music, fashion and trends." },
      { name: c("The Roast & Toast"), description: "Guests share funny stories, compliments and memorable moments." },
    ],
  },
  {
    number: "04",
    slug: "social-game-nights",
    title: "Social & Game Nights",
    description: "Casual virtual get-togethers with friends, family or coworkers simply to have fun and connect.",
    pitch: "Easy, laugh-out-loud game nights for team socials and after-work hangouts.",
    status: "in-development",
    image: {
      src: "/images/photos/social-game-nights.jpg",
      alt: "Two friends cheering at a laptop during a game night",
    },
    products: [],
    concepts: [
      { name: renamed("The Popular Vote", "Virtual Family Feud"), description: "Guess the most popular answers to entertaining survey questions." },
      { name: renamed("Guess That Tune", "Name That Tune"), description: "Identify songs from short audio clips." },
      { name: renamed("Sketch & Guess", "Pictionary"), description: "Draw words or phrases while everyone else guesses." },
      { name: c("The Impostor"), description: "One player receives a different word and must blend in." },
      { name: c("Guess the Emoji"), description: "Decode movies, songs, phrases and celebrities from visual clues." },
    ],
  },
  {
    number: "05",
    slug: "wellness-connection",
    title: "Wellness & Connection",
    description: "Mental wellness, mindfulness, relaxation and activities that encourage positive connections.",
    pitch: "Calmer, feel-good sessions that build connection and look after your people.",
    status: "in-development",
    image: {
      src: "/images/photos/competition-challenges.jpg",
      alt: "Coworkers celebrating together over a video call",
    },
    products: [],
    concepts: [
      { name: c("Gratitude Bingo"), description: "Complete prompts focused on appreciation and positivity." },
      { name: c("Wellness Trivia"), description: "Test knowledge of sleep, fitness, nutrition and wellbeing." },
      { name: c("The Feel-Good Challenge"), description: "Complete small positive actions and uplifting activities." },
      { name: c("Bucket List Challenge"), description: "Share personal goals and experiences you would love to try." },
      { name: c("Virtual Mindfulness Session"), description: "A guided group experience with relaxation and breathing activities." },
    ],
  },
  {
    number: "06",
    slug: "creative-experiences",
    title: "Creative Experiences",
    description:
      "Bringing people together through creative activities, interactive workshops and opportunities to learn something new.",
    pitch: "Hands-on workshops where your team makes something together.",
    status: "in-development",
    image: {
      src: "/images/photos/creative-experiences.jpg",
      alt: "A group waving and smiling at a laptop together",
    },
    products: [],
    concepts: [
      { name: c("Virtual Paint Party"), description: "Follow a guided painting activity together." },
      { name: c("The Doodle Challenge"), description: "Draw random prompts while everyone guesses the results." },
      { name: c("Mocktail Masterclass"), description: "Learn to make creative mocktails together." },
      { name: c("The Photography Challenge"), description: "Take creative photos based on a series of fun prompts." },
      { name: c("Virtual Cooking Class"), description: "Follow a guided recipe and prepare a meal together." },
    ],
  },
  {
    number: "07",
    slug: "competition-challenges",
    title: "Competition & Challenges",
    description:
      "Encouraging friendly competition through group challenges, team competitions and interactive activities.",
    pitch: "Leaderboards, rapid-fire rounds and a champion crowned at the end.",
    status: "in-development",
    image: {
      src: "/images/photos/competition and challenges.jpeg",
      alt: "A man on a video call plays a board game with a woman and child",
    },
    products: [],
    concepts: [
      { name: renamed("The Sixty-Second Showdown", "Minute to Win It"), description: "Complete silly and challenging tasks in 60 seconds." },
      { name: c("The Ultimate Trivia Tournament"), description: "Multiple trivia rounds with a leaderboard and final winner." },
      { name: c("The Mystery Box Challenge"), description: "Solve clues and puzzles to uncover what is inside." },
      { name: c("The Rapid-Fire Challenge"), description: "Answer as many questions as possible before time runs out." },
      { name: c("The Ultimate Championship"), description: "Different games where players earn points throughout the competition." },
    ],
  },
];

export const experienceCategories = categories.filter((category) => category.slug !== "creative-experiences");

export const getCategory = (slug: string) => categories.find((cat) => cat.slug === slug);
