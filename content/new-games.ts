import type { AppScreen } from "./app-screens";
import { confirmed, toConfirm, type Fact } from "./fact";

/**
 * The two new games built on Gatherly's own platform (2026-11-21):
 * Wish You Were Then (decades trivia) and Crowd Pleaser (an original survey
 * game). They are NOT bookable yet and have no price: the occasion pages only
 * ever offer "register interest" for them, never a booking or a price.
 *
 * Sources: gatherly-games/README.md (what's built and decided) and the designs
 * in gatherly-context/02-product/games/ (decades/design.md, survey/design.md).
 * Design numbers (length, group size) are proposals, so they're `toConfirm`
 * and listed in README.md under "Still to confirm".
 */

export type NewGameId = "decades" | "survey";

export type NewGame = {
  id: NewGameId;
  /** Working name until a trademark search (games README). */
  name: Fact;
  kind: string;
  pitch: string;
  /** A real screen from the in-development build (presenter view). */
  screen: AppScreen;
};

const nameNote =
  "Working name until a CIPO/USPTO search (games README). Kareem said to ignore naming risk tonight; confirm the name before launch.";

export const newGames: Record<NewGameId, NewGame> = {
  decades: {
    id: "decades",
    name: toConfirm("Wish You Were Then", nameNote),
    kind: "Decades trivia",
    pitch:
      "A trip from the 2020s back to the 1970s. Pick the year, put history in order and guess the Mystery Year from clues. Close answers still score.",
    screen: {
      src: "/images/games/wish-you-were-then-pin-drop.jpg",
      alt: "Wish You Were Then: a 'pick the year' reveal for the toonie, with each team's pick marked along a row of years from 1990 to 1999",
      caption: "Wish You Were Then, in development: a 'pick the year' reveal",
      width: 1600,
      height: 900,
    },
  },
  survey: {
    id: "survey",
    name: toConfirm("Crowd Pleaser", nameNote),
    kind: "Survey game",
    pitch:
      "An original survey game. Every team guesses the top answers at the same time, and the finale is built from your own team's anonymous answers.",
    screen: {
      src: "/images/games/crowd-pleaser-home-crowd.jpg",
      alt: "Crowd Pleaser: a 'Home crowd' board built from the room's own answers, reading 'Asked 21 of us', with Laundry, Dishes and Ironing found by 4 of 5 teams",
      caption: "Crowd Pleaser, in development: a board built from the room's own answers",
      width: 1600,
      height: 900,
    },
  },
};

/** What we can say about the new games today. Never a price, never a date we can't keep. */
export const newGamesFacts = {
  status: confirmed("In development"),
  timing: toConfirm(
    "We're aiming to open bookings in early 2027.",
    "OVERNIGHT-RUN and the sales kit (F16) call the two new games 'the likely Q1 2027 offer'. No date is set; change or remove this line if that changes.",
  ),
  length: toConfirm(
    "Designed for 60 minutes",
    "Both designs: 60 minutes standard, or 30, 45 or 90 (decades/design.md §1, survey/design.md §1).",
  ),
  lengthDetail: toConfirm(
    "30-, 45- and 90-minute versions are planned too.",
    "Both designs offer 30, 45 and 90 minutes. Which lengths will be sold, and at what price?",
  ),
  groupSize: toConfirm(
    "Designed for 8 to 60 players",
    "Both designs: built for 8–60, work for 4–200. No booking cap set yet (Holiday Showdown caps at 100 on the site).",
  ),
  groupSizeDetail: toConfirm(
    "They work from 4 players, and teams of about five are made for you.",
    "Designs: teams of 3–6 (target 5), auto-mixed, at least 2 teams.",
  ),
  platforms: toConfirm(
    "Zoom, Microsoft Teams or Google Meet",
    "Games platform: the presenter screen is shared into Zoom, Teams or Meet (gatherly-games/README). Not yet run with a client.",
  ),
  platformsDetail: confirmed(
    "The game is shared on your own call, and everyone plays in their browser. Nothing to install.",
  ),
  modes: toConfirm(
    "Hosted, with a self-hosted version to follow",
    "Both games are built hosted and self-hosted (games README). The site says self-hosted is 'coming soon'; launch and price not set.",
  ),
  price: confirmed("Not set yet"),
  priceDetail: confirmed(
    "We'll share it as soon as booking opens. Registering interest doesn't commit you to anything.",
  ),
} satisfies Record<string, Fact>;
