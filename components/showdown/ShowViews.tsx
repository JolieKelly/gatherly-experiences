import Image from "next/image";
import type { ReactNode } from "react";
import { Stage, type Room } from "@/components/showdown/sample-round/stage";

/*
 * What the NEW Holiday Showdown looks like (design.md, the single source of
 * truth): the shared stage your host puts on the call, with one player's
 * phone beside it. Drawn in code in the sample round's style (the marquee of
 * bulbs and a room per round, spec 02), never screenshots: the real build is
 * still being made, and these must not show a December question.
 *
 * The question is R1-11 (spec 03: 90-minute show only, fact-checked, already
 * the Round 1 example on /holiday-showdown). The finale uses the sample
 * round's own picture at its first, closest step, so nothing is given away.
 *
 * Everything scales with its container (cqw units), so a scene works as a
 * hero visual, a card in a row or a small thumbnail.
 */

export type SceneId = "join" | "answer" | "reveal" | "finale" | "champions";

const ROOM: Record<SceneId, Room> = {
  join: "entrance",
  answer: "ice",
  reveal: "ice",
  finale: "rooftop",
  champions: "entrance",
};

/** Phone header colours, matching each room (spec 02: light phones, the room colour in the header). */
const PHONE_HEAD: Record<Room, string> = {
  entrance: "#2A1638",
  ice: "#12304C",
  workshop: "#123A2E",
  rooftop: "#1E1647",
  morning: "#F47D60",
};

/** Plain-language description of each scene, for screen readers (the scene itself is decorative). */
export const sceneAlt: Record<SceneId, string> = {
  join: "The shared screen shows a join code; a phone beside it shows a player typing their first name to join.",
  answer:
    "The shared screen shows a multiple-choice question with four options; the phone shows the same options with how many teammates picked each, and a Lock in button.",
  reveal: "The shared screen marks the right answer in gold; the phone shows plus 10 points for the team.",
  finale:
    "Round 6 on the shared screen: a close-up picture with a big countdown of 3, worth 30 points; the phone shows a Vote to lock button.",
  champions: "The champions' card on the shared screen with the winning team's first names; the phone shows the team's own highlight.",
};

const GRAPES = {
  label: "Question 3 of 7",
  prompt: "Eating 12 grapes at midnight on New Year's Eve is a tradition from which country?",
  options: ["Ireland", "Japan", "Spain", "Sweden"],
  answer: 2,
  /** Teammates' picks, as counts (design.md §5.2: counts, never names). */
  counts: [0, 1, 2, 0],
} as const;

const LETTERS = ["A", "B", "C", "D"] as const;

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

/** Small team crests along the stage's bottom edge (progress only, never names). */
function Crests({ count, lit }: { count: number; lit: number }) {
  const tones = ["#F47D60", "#FFC777", "#7FC8F8", "#B9A4FF", "#8FD3A8", "#F6A5B5", "#FFE3A3", "#CFEFFF"];
  return (
    <span className="flex items-center gap-[0.9cqw]">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className="block size-[3.2cqw] rounded-full border-[0.35cqw]"
          style={{
            background: i < lit ? tones[i % tones.length] : "rgba(255,248,240,.14)",
            borderColor: i < lit ? "rgba(255,248,240,.85)" : "rgba(255,248,240,.25)",
            boxShadow: i < lit ? "0 0 1.4cqw rgba(255,199,119,.7)" : undefined,
          }}
        />
      ))}
    </span>
  );
}

/** A static countdown ring, sized by its container. */
function Ring({ seconds, share, className = "" }: { seconds: number; share: number; className?: string }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <span className={`relative grid place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="rgba(13,11,20,.35)" stroke="rgba(255,248,240,.18)" strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="#FFC777" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - share)} />
      </svg>
      <span className="relative font-display font-extrabold tabular-nums text-cream">{seconds}</span>
    </span>
  );
}

function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 10.5l3.2 3.2L15 7" />
    </svg>
  );
}

function PeopleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="7.5" cy="7" r="2.6" />
      <path d="M2.8 16v-.6a4 4 0 0 1 4-4h1.4a4 4 0 0 1 4 4v.6M13.2 4.6a2.6 2.6 0 0 1 0 5M14.6 11.6a4 4 0 0 1 2.6 3.8v.6" />
    </svg>
  );
}

/** The stage's top line: round on the left, the item count on the right. */
function StageTop({ left, right }: { left: string; right?: string }) {
  return (
    <div className="flex items-center justify-between gap-[2cqw] px-[3.4cqw] pt-[3cqw] font-display text-[2.15cqw] font-extrabold uppercase tracking-[0.16em] text-cream/85">
      <span>{left}</span>
      {right && <span>{right}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage contents                                                      */
/* ------------------------------------------------------------------ */

function QuestionCard({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <p
      className={`mx-[4cqw] rounded-[1.8cqw] bg-cream px-[3cqw] text-center font-display font-bold leading-[1.15] tracking-[-0.02em] text-ink ${
        size === "md" ? "mt-[2.6cqw] py-[2.6cqw] text-[3.5cqw]" : "mt-[2cqw] py-[1.8cqw] text-[3cqw]"
      }`}
    >
      {GRAPES.prompt}
    </p>
  );
}

function Options({ reveal = false }: { reveal?: boolean }) {
  return (
    <ul className="mx-[4cqw] mt-[2.2cqw] grid grid-cols-2 gap-[1.6cqw]">
      {GRAPES.options.map((option, i) => {
        const right = reveal && i === GRAPES.answer;
        const ghost = reveal && !right;
        return (
          <li
            key={option}
            className={`flex items-center gap-[1.6cqw] rounded-[1.6cqw] px-[1.6cqw] py-[1.3cqw] font-display text-[2.9cqw] font-bold text-ink ${
              right ? "bg-[#FFC777] shadow-[0_0_3cqw_rgba(255,199,119,.75)]" : "bg-cream"
            } ${ghost ? "opacity-35" : ""}`}
          >
            <span className={`grid size-[4.4cqw] shrink-0 place-items-center rounded-full text-[2.4cqw] font-extrabold ${right ? "bg-ink text-[#FFC777]" : "bg-coral text-ink"}`}>
              {right ? <Tick className="size-[2.8cqw]" /> : LETTERS[i]}
            </span>
            <span className="truncate">{option}</span>
            {right && <span className="ml-auto text-[1.9cqw] font-extrabold uppercase tracking-[0.12em]">Answer</span>}
          </li>
        );
      })}
    </ul>
  );
}

function StageBottom({ children, ring }: { children: ReactNode; ring?: ReactNode }) {
  return (
    <div className="mt-auto flex items-end justify-between gap-[2cqw] px-[3.4cqw] pb-[2.6cqw]">
      <div className="font-display text-[2cqw] font-extrabold uppercase tracking-[0.14em] text-cream/80">{children}</div>
      {ring}
    </div>
  );
}

/** A QR-like block (decorative; not a real code). */
function FauxQr({ className = "" }: { className?: string }) {
  const cells = "1110111001011010010110111100101101001101101011100100110101101001011110110010101101001110".split("");
  return (
    <span className={`grid grid-cols-9 gap-[0.3cqw] rounded-[1.2cqw] bg-cream p-[1.2cqw] ${className}`}>
      {cells.slice(0, 81).map((c, i) => (
        <i key={i} className={`block aspect-square rounded-[0.2cqw] ${c === "1" ? "bg-ink" : "bg-transparent"}`} />
      ))}
    </span>
  );
}

function StageContent({ scene }: { scene: SceneId }) {
  if (scene === "join") {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <span className="rounded-[1.4cqw] border-[0.45cqw] border-dotted border-[#FFC777] px-[2.6cqw] py-[0.8cqw] font-display text-[2.6cqw] font-extrabold tracking-[0.18em] text-[#FFE3A3] shadow-[0_0_2.6cqw_rgba(255,199,119,.35)]">
          HOLIDAY SHOWDOWN
        </span>
        <div className="mt-[3.4cqw] flex items-center gap-[4cqw]">
          <FauxQr className="w-[17cqw]" />
          <div className="text-left">
            <p className="font-display text-[2.2cqw] font-extrabold uppercase tracking-[0.16em] text-cream/75">Join on your phone</p>
            <p className="mt-[0.8cqw] font-display text-[6.4cqw] font-extrabold leading-none tracking-[0.06em] text-cream">BXR 7K2</p>
            <p className="mt-[1.2cqw] text-[2.3cqw] font-semibold text-cream/75">Scan, or type the code. Nothing to install.</p>
          </div>
        </div>
        <p className="mt-[3.6cqw] rounded-full bg-cream/12 px-[2.4cqw] py-[0.8cqw] font-display text-[2.2cqw] font-extrabold uppercase tracking-[0.14em] text-cream/85">
          23 players in
        </p>
      </div>
    );
  }
  if (scene === "answer" || scene === "reveal") {
    const reveal = scene === "reveal";
    return (
      <div className="flex h-full flex-col">
        <StageTop left="Round 1 · Holiday Brain Freeze" right={GRAPES.label} />
        <QuestionCard size={reveal ? "sm" : "md"} />
        <Options reveal={reveal} />
        {reveal ? (
          <p className="mx-[4cqw] mt-[1.8cqw] rounded-[1.4cqw] bg-cream/12 px-[2cqw] py-[1.2cqw] text-center text-[2.3cqw] font-semibold leading-snug text-cream/90">
            Spain! One grape per chime of midnight.
          </p>
        ) : (
          <StageBottom ring={<Ring seconds={18} share={0.6} className="size-[8.4cqw] text-[3.4cqw]" />}>
            <Crests count={8} lit={5} />
            <span className="mt-[1cqw] block">5 of 8 teams in</span>
          </StageBottom>
        )}
      </div>
    );
  }
  if (scene === "finale") {
    return (
      <div className="flex h-full flex-col">
        <StageTop left="Round 6 · The Final Countdown" right="Countdown 2 of 5" />
        <div className="flex flex-1 items-center gap-[3cqw] px-[4cqw] pb-[3cqw] pt-[2cqw]">
          <div className="relative h-full flex-[1.5] overflow-hidden rounded-[1.8cqw] ring-[0.4cqw] ring-cream/70">
            <Image
              src="/images/sample-round/q4-1200.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 320px, 40vw"
              className="object-cover"
              style={{ transform: "scale(3.2)", transformOrigin: "47% 30%" }}
            />
          </div>
          <div className="flex flex-1 flex-col items-center text-center">
            <span className="relative grid size-[15cqw] place-items-center rounded-full bg-coral font-display text-[9cqw] font-extrabold leading-none text-ink ring-[0.9cqw] ring-[#FFC777]">
              3
            </span>
            <span className="mt-[1.2cqw] font-display text-[2.6cqw] font-extrabold uppercase tracking-[0.1em] text-cream">for 30</span>
            <span className="mt-[2.4cqw] rounded-full bg-cream/12 px-[2cqw] py-[0.7cqw] font-display text-[1.9cqw] font-extrabold uppercase tracking-[0.12em] text-cream/80">
              Scores are dark
            </span>
            <span className="mt-[2cqw] flex items-center gap-[1cqw] font-display text-[1.9cqw] font-extrabold uppercase tracking-[0.12em] text-cream/80">
              <Crests count={2} lit={2} /> locked at 3
            </span>
          </div>
        </div>
      </div>
    );
  }
  // champions
  return (
    <div className="flex h-full flex-col items-center justify-center px-[5cqw] text-center">
      <p className="font-display text-[2.3cqw] font-extrabold uppercase tracking-[0.2em] text-[#FFE3A3]">Your champions</p>
      <div className="mt-[2cqw] w-full rounded-[2cqw] bg-cream px-[3cqw] py-[2.6cqw] shadow-[0_0_4cqw_rgba(255,199,119,.45)]">
        <div className="flex items-center justify-center gap-[2cqw]">
          <SnowGlobe className="size-[8cqw]" />
          <p className="font-display text-[5.4cqw] font-extrabold leading-none tracking-[-0.03em] text-ink">Team Tinsel</p>
        </div>
        <p className="mt-[1.4cqw] text-[2.6cqw] font-semibold text-ink/75">Ana · Raj · Lee · Sam · Priya</p>
      </div>
      <div className="mt-[1.8cqw] grid w-full grid-cols-2 gap-[1.6cqw]">
        {["2nd · Snow Patrol", "3rd · The Elf Help Group"].map((t) => (
          <p key={t} className="truncate rounded-[1.4cqw] bg-cream/14 px-[1.6cqw] py-[1cqw] font-display text-[2.2cqw] font-bold text-cream/90">
            {t}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The Showdown snow globe: the trophy (spec 02 §9.1). */
function SnowGlobe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 44" aria-hidden="true" className={className}>
      <circle cx="20" cy="18" r="15" fill="#CFEFFF" stroke="#272421" strokeWidth="2" />
      <path d="M13 24l7-11 7 11Z" fill="#2E7D5B" />
      <g fill="#fff">
        <circle cx="12" cy="12" r="1.3" />
        <circle cx="27" cy="10" r="1.1" />
        <circle cx="29" cy="20" r="1.2" />
        <circle cx="16" cy="8" r="0.9" />
      </g>
      <path d="M8 32h24l-3 8H11Z" fill="#F47D60" stroke="#272421" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Phone                                                               */
/* ------------------------------------------------------------------ */

function PhoneShell({ room, team = "Team Tinsel", points, children }: { room: Room; team?: string; points?: string; children: ReactNode }) {
  return (
    <div className="@container">
      <div className="rounded-[15cqw] bg-ink p-[3.2cqw] shadow-[0_6cqw_14cqw_-6cqw_rgba(39,12,40,.75)] ring-1 ring-white/10">
        <div className="flex aspect-[9/18.5] flex-col overflow-hidden rounded-[12cqw] bg-cream">
          <div className="px-[8cqw] pb-[3cqw] pt-[6cqw]" style={{ background: PHONE_HEAD[room] }}>
            <div className="flex items-center justify-between text-[5cqw] font-semibold text-cream/80">
              <span>7:08</span>
              <span className="flex gap-[1cqw]">
                <i className="block h-[3cqw] w-[1.4cqw] rounded-sm bg-cream/80" />
                <i className="block h-[3cqw] w-[6cqw] rounded-sm bg-cream/80" />
              </span>
            </div>
            <div className="mt-[3.4cqw] flex items-center gap-[2.6cqw]">
              <i className="block size-[8cqw] shrink-0 rounded-full bg-coral ring-[0.8cqw] ring-cream" />
              <span className="truncate font-display text-[6.4cqw] font-bold text-cream">{team}</span>
              {points && (
                <span className="ml-auto shrink-0 rounded-full bg-cream/15 px-[2.6cqw] py-[0.6cqw] font-display text-[5.2cqw] font-bold text-cream">{points}</span>
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col px-[6cqw] pb-[6cqw] pt-[4.4cqw]">{children}</div>
        </div>
      </div>
    </div>
  );
}

const phoneBtn = "mt-auto grid h-[15cqw] place-items-center rounded-full font-display text-[6cqw] font-bold";

function PhoneContent({ scene }: { scene: SceneId }) {
  const room = ROOM[scene];
  if (scene === "join") {
    return (
      <PhoneShell room={room} team="Holiday Showdown">
        <p className="text-[5.2cqw] font-bold uppercase tracking-[0.1em] text-muted">Code</p>
        <p className="mt-[1.4cqw] rounded-[4cqw] bg-white px-[4cqw] py-[3cqw] font-display text-[7cqw] font-extrabold tracking-[0.12em] text-ink ring-1 ring-line">BXR7K2</p>
        <p className="mt-[5cqw] text-[5.2cqw] font-bold uppercase tracking-[0.1em] text-muted">Your first name</p>
        <p className="mt-[1.4cqw] rounded-[4cqw] bg-white px-[4cqw] py-[3cqw] font-display text-[7cqw] font-bold text-ink ring-[0.8cqw] ring-coral">
          Ana<span className="ml-[0.6cqw] inline-block h-[6cqw] w-[0.7cqw] translate-y-[1cqw] bg-ink" />
        </p>
        <span className={`${phoneBtn} bg-ink text-cream`}>Join</span>
      </PhoneShell>
    );
  }
  if (scene === "answer") {
    return (
      <PhoneShell room={room} points="40 pts">
        <p className="flex justify-between font-display text-[5cqw] font-extrabold uppercase tracking-[0.1em] text-ink">
          <span>Q3 of 7</span>
          <span>21</span>
        </p>
        <ul className="mt-[3.4cqw] space-y-[2.4cqw]">
          {GRAPES.options.map((option, i) => {
            const mine = i === 2;
            return (
              <li
                key={option}
                className={`flex items-center gap-[2.6cqw] rounded-[4cqw] px-[3cqw] py-[2.6cqw] text-[5.6cqw] font-bold ${
                  mine ? "bg-ink text-cream" : "bg-white text-ink ring-1 ring-line"
                }`}
              >
                <span className={`grid size-[7cqw] shrink-0 place-items-center rounded-full text-[4.4cqw] font-extrabold ${mine ? "bg-cream text-ink" : "bg-coral text-ink"}`}>
                  {LETTERS[i]}
                </span>
                <span className="truncate">{option}</span>
                <span className={`ml-auto flex shrink-0 items-center gap-[0.8cqw] rounded-full px-[1.8cqw] text-[4.6cqw] ${mine ? "bg-cream/15" : "bg-ivory"}`}>
                  <PeopleIcon className="size-[4.4cqw]" />
                  {GRAPES.counts[i]}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-[3.4cqw] rounded-[3.4cqw] bg-sand px-[3cqw] py-[2cqw] text-[4.8cqw] font-semibold text-ink">
          <span className="text-muted">Lee:</span> I&apos;m sure
        </p>
        <span className={`${phoneBtn} bg-coral text-ink`}>Lock in</span>
      </PhoneShell>
    );
  }
  if (scene === "reveal") {
    return (
      <PhoneShell room={room} points="50 pts">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="grid size-[22cqw] place-items-center rounded-full bg-[#FFC777] text-ink shadow-[0_0_6cqw_rgba(255,199,119,.8)]">
            <Tick className="size-[12cqw]" />
          </span>
          <p className="mt-[4cqw] font-display text-[15cqw] font-extrabold leading-none tracking-[-0.04em] text-ink">+10</p>
          <p className="mt-[2.6cqw] text-[5.4cqw] font-semibold leading-snug text-muted">Your team said Spain.</p>
        </div>
      </PhoneShell>
    );
  }
  if (scene === "finale") {
    return (
      <PhoneShell room={room}>
        <p className="font-display text-[5cqw] font-extrabold uppercase tracking-[0.1em] text-ink">Team answer</p>
        <p className="mt-[1.6cqw] rounded-[4cqw] bg-white px-[3.4cqw] py-[3cqw] text-[5.4cqw] font-semibold text-muted ring-1 ring-line">
          <span className="flex items-center gap-[1.4cqw] text-ink">
            <PeopleIcon className="size-[5cqw]" /> Backed by 3 of 5
          </span>
        </p>
        <p className="mt-[4cqw] text-center text-[5cqw] font-semibold leading-snug text-muted">2 of 5 voted to lock</p>
        <span className={`${phoneBtn} bg-coral text-ink`}>Vote to lock · 30</span>
      </PhoneShell>
    );
  }
  // champions
  return (
    <PhoneShell room={room} points="1st">
      <p className="font-display text-[5cqw] font-extrabold uppercase tracking-[0.1em] text-red">Your team&apos;s moment</p>
      <p className="mt-[2.4cqw] font-display text-[7.4cqw] font-bold leading-[1.15] tracking-[-0.02em] text-ink">You found all 10 differences.</p>
      <p className="mt-[3cqw] text-[5cqw] leading-snug text-muted">Only 2 teams did.</p>
      <span className={`${phoneBtn} bg-white text-ink ring-1 ring-line`}>See the recap</span>
    </PhoneShell>
  );
}

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

/**
 * One moment of the show: the shared stage with a phone overlapping its
 * bottom-right corner. Decorative; pass `label` (or rely on `sceneAlt`) so
 * screen readers hear what it shows.
 */
export function ShowScene({
  scene,
  className = "",
  label = sceneAlt[scene],
  phone = true,
}: {
  scene: SceneId;
  className?: string;
  label?: string;
  /** Leave the phone off (a stage on its own). */
  phone?: boolean;
}) {
  return (
    <div role="img" aria-label={label} className={`relative ${className}`}>
      <div aria-hidden="true" className={phone ? "pb-[8%] pr-[22%]" : ""}>
        <Stage room={ROOM[scene]} decor={false} className="aspect-[16/10]">
          <div className="@container h-full">
            <StageContent scene={scene} />
          </div>
        </Stage>
      </div>
      {phone && (
        <div aria-hidden="true" className="absolute bottom-0 right-0 w-[26%] rotate-[3deg]">
          <PhoneContent scene={scene} />
        </div>
      )}
    </div>
  );
}
