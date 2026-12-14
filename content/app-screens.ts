/**
 * Real screenshots of the Gatherly game app, taken from the Holiday Showdown
 * demo video (1600px wide JPGs in /public/images/app). These are the strongest
 * proof of what Gatherly has built, so use them generously.
 *
 * Note: the frames are zoomed screen recordings, so some include a mouse cursor
 * and slightly cropped edges. Display them inside rounded frames with
 * object-cover; don't present them as full, uncropped screens.
 * The "Picture Perfect" round is deliberately NOT included: it shows an Olympic
 * photo that may not be licensed for commercial use.
 */
export type AppScreen = { src: string; alt: string; caption: string; width: number; height: number };

const W = 1600;
const H = 900;

export const appScreens = {
  join: {
    src: "/images/app/join.jpg",
    alt: "Holiday Game Show join screen asking for a team name, with a Join the game button",
    caption: "Teams join with a game code and pick a name",
    width: W,
    height: H,
  },
  lobby: {
    src: "/images/app/lobby.jpg",
    alt: "Lobby screen reading 'Let the festivities begin!' with three teams waiting for the host",
    caption: "Everyone waits in the lobby until the host starts",
    width: W,
    height: H,
  },
  round1: {
    src: "/images/app/round1-question.jpg",
    alt: "Round 1 Holiday Brain Freeze: a multiple-choice question on an icy blue game-show stage",
    caption: "Round 1: Holiday Brain Freeze",
    width: W,
    height: H,
  },
  lockedInIce: {
    src: "/images/app/locked-in-ice.jpg",
    alt: "'You're locked in!' screen on a snowy blue game-show stage",
    caption: "Answers lock in until the host reveals them",
    width: W,
    height: H,
  },
  guessThatTune: {
    src: "/images/app/guess-that-tune.jpg",
    alt: "Round 3 Guess That Tune: a team typing a holiday song title on a gold stage",
    caption: "Round 3: Guess That Tune",
    width: W,
    height: H,
  },
  festiveFeud: {
    src: "/images/app/festive-feud.jpg",
    alt: "Round 5 The Festive Feud on a red Christmas game-show stage with question-mark podiums",
    caption: "Round 5: The Festive Feud",
    width: W,
    height: H,
  },
  finalCountdown: {
    src: "/images/app/final-countdown.jpg",
    alt: "Round 6 The Final Countdown: a true-or-false question with a countdown timer",
    caption: "Round 6: The Final Countdown",
    width: W,
    height: H,
  },
  lockedInCountdown: {
    src: "/images/app/locked-in-countdown.jpg",
    alt: "'You're locked in!' on a purple and gold midnight-countdown stage",
    caption: "Every round has its own stage",
    width: W,
    height: H,
  },
} satisfies Record<string, AppScreen>;
