export const site = {
  name: "Gatherly",
  legalName: "Gatherly Experiences",
  url: "https://gatherlyexperiences.com",
  email: "info@gatherlyexperiences.com",
  tagline: "Virtual activities for real human connection.",
  description:
    "Hosted virtual game shows and experiences that bring remote and hybrid teams together, wherever they work.",
  /** Shown in the header/hero while Holiday Showdown is the seasonal focus. */
  seasonalBanner: {
    active: true,
    label: "Now booking December team parties",
    href: "/experiences/holiday-celebrations",
  },
} as const;

export type NavItem = { label: string; href: string; highlight?: boolean };

export const mainNav: NavItem[] = [
  { label: "Experiences", href: "/experiences" },
  { label: "About", href: "/about" },
  { label: "Solutions", href: "/solutions" },
  { label: "FAQ", href: "/faq" },
];

export const primaryCta = { label: "Plan your event", href: "/contact" } as const;

export const footerNav: { heading: string; links: NavItem[] }[] = [
  {
    heading: "Experiences",
    links: [{ label: "All experiences", href: "/experiences" }],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Solutions", href: "/solutions" },
      { label: "FAQ", href: "/faq" },
    ],
  },
];

/** Values from the v1 About page (confirmed copy). */
export const values = [
  {
    number: "01",
    title: "Easy to join",
    body: "Simple experiences that let everyone focus on the fun, not the setup.",
  },
  {
    number: "02",
    title: "Made for everyone",
    body: "Warm, inclusive activities where every personality has a way to participate.",
  },
  {
    number: "03",
    title: "Genuinely connecting",
    body: "More than screen time: shared moments that people keep talking about.",
  },
] as const;

/** Mission line from the v1 About page (confirmed copy). */
export const mission =
  "Every gathering should be an opportunity to laugh, connect, and create meaningful moments, no matter the distance.";
