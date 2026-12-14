import { toConfirm, type Fact } from "./fact";
import { holidayShowdown } from "./holiday-showdown";

/**
 * Instant quote and booking request for Holiday Showdown (overnight E3, 2026-11-21).
 *
 * Every number here is a rule the quote flow and the API both follow, so the
 * page, the saved request and Kareem's reply draft always agree. None of them
 * is confirmed yet: they come from the Holiday Showdown design (spec 07 §1.1,
 * §1.4, §2.1) and the December sales kit (`06-growth/sales-kit/README.md`,
 * F4, F8, F10, F12, F20). They're listed in README.md under "Still to confirm".
 *
 * To change a rule, change it here. To confirm a sentence, switch its
 * `toConfirm(…)` to `confirmed(…)`.
 */
export const booking = {
  product: holidayShowdown.slug,
  /**
   * What /contact (the header's "Plan your event") opens on when the link
   * doesn't say: the quote flow while Holiday Showdown is the one bookable
   * product. Set to "enquiry" to open on the general form instead.
   */
  contactDefault: "booking" as "booking" | "enquiry",
  /** The standard show (hs.facts.duration). 45 and 90 minutes are "on request", so the quote is always for 60. */
  lengthMinutes: 60,

  players: {
    /** "It works from 4 players up to 100" (hs.facts.groupSizeDetail). Fewer than this can't be booked here. */
    min: 4,
    /** "Best for 8 to 60 players" (hs.facts.groupSize). */
    bestMin: 8,
    bestMax: 60,
    /** Above this, the quote becomes "let's talk": two shows back to back (spec 07 §1.1, kit F20). */
    max: 100,
    /** Largest number the form accepts at all. */
    hardMax: 10_000,
  },

  /**
   * Minimum charge in CAD, or null for none. The site and the kit state no
   * minimum today (kit F12), but the Holiday Showdown design defaults to 300
   * (design.md DT-28; spec 07 Q1: 12 players' worth): Kareem to decide. Set
   * it here and the quote, the confirmation and the reply draft all apply it.
   */
  minimumCharge: null as number | null,

  notice: {
    /** Business days before the show for a guaranteed tech check (spec 07 Q10; kit F10: book by Dec 11 for Dec 18). */
    standardBusinessDays: 5,
    /** Below this, a date can't be requested here at all: one day to reply, one for the tech check (E3's proposal). */
    minimumBusinessDays: 2,
  },

  /** Business days to reply with a quote (hs.facts.booking: "within one business day"). */
  replyBusinessDays: 1,
  /** How long a quoted date is held (spec 07 Q11; the kit uses 3). */
  holdBusinessDays: 3,
  /** D2: the final headcount is due this many business days before; the invoice for that number goes out then (hs.facts.payment). */
  headcountDueBusinessDays: holidayShowdown.terms.headcountDueBusinessDays,
  /** D2: the invoice is due this many business days before the show (hs.facts.payment). */
  invoiceDueBusinessDays: holidayShowdown.terms.invoiceDueBusinessDays,
  /** The tech check happens between these many business days before the show (spec 07 E2: T−5 to T−2). */
  techCheck: { minutes: 15, earliestBusinessDays: 5, latestBusinessDays: 2 },
  /** The organizer opens the meeting this many minutes early on the day (sell sheet; spec 07 §1.1). */
  openMeetingMinutesEarly: 20,

  /**
   * D3 (supervisor, 2026-11-21), the one December window the calendar, the
   * quote notes, the kit and the sell sheet all use: standard dates run until
   * Friday, December 18 (book by Friday, December 11 for the standard 5
   * business days of prep); December 21 to January 4 is by request (not
   * standard, not blocked); January after that is by request too (kit F16).
   */
  season: {
    /** The last standard date. After it, every date is "by request". */
    standardEnd: "2026-12-18",
    /** The book-by date for standard prep before `standardEnd` (5 business days before it). */
    bookBy: "2026-12-11",
    /** The holiday break: by request, from the first weekday after `standardEnd` to here. */
    breakEnd: "2027-01-04",
    /** The calendar stops here. */
    lastDate: "2027-01-29",
    /** Peak party weeks: the calendar shows the December window note (inferred from the season). */
    peakFrom: "2026-12-01",
    peakTo: "2026-12-18",
  },

  /**
   * Statutory holidays (Canada, national) inside the booking window. They're
   * not business days (spec 07's convention), and shows on them are by request.
   * Boxing Day 2026 is a Saturday, so it's observed on Monday, December 28.
   */
  holidays: [
    { date: "2026-12-25", name: "Christmas Day" },
    { date: "2026-12-26", name: "Boxing Day" },
    { date: "2026-12-28", name: "Boxing Day (observed)" },
    { date: "2027-01-01", name: "New Year's Day" },
  ],

  /** Start times offered, in the organizer's own time zone (E3's proposal). Other times: the notes field. */
  startTimes: { first: "08:00", last: "20:00", stepMinutes: 30 },

  /** For teams across Canada: the show fits everyone's workday if it starts in this window, Eastern time (spec 07 §2.1; kit "Our team is across time zones"). */
  nationalWindowEastern: { from: "12:00", to: "14:30" },

  /**
   * Where the saved request came from. Only these values are stored. The two
   * occasion pages that sell Holiday Showdown (content/occasions.ts) carry the
   * quote too, so Kareem can see which page a request came from.
   */
  sources: ["/holiday-showdown", "/contact", "/virtual-holiday-party", "/virtual-end-of-year-party"] as const,

  /** Sentences the flow shows that aren't confirmed yet. Always render with <Fact>. */
  facts: {
    leadTime: toConfirm(
      "We need 5 business days' notice to prepare your show and run a tech check.",
      "E3 proposal from spec 07 Q10 (latest booking: 5 business days) and D3 / kit F10 (book by Dec 11 for Dec 18). Shorter notice: by request, down to 2 business days.",
    ),
    shortNotice: toConfirm(
      "That's short notice. We'll tell you when we reply whether we can still fit in your tech check.",
      "Spec 07 Q10: later bookings only if the tech check still fits. E3's floor: 2 business days.",
    ),
    weekend: toConfirm(
      "Weekend shows are by request. We'll confirm when we reply.",
      "E3 proposal. Company shows run in work hours (kit); are weekends offered at all (friends and family)?",
    ),
    holiday: toConfirm(
      "Shows on statutory holidays are by request. We'll confirm when we reply.",
      "E3 proposal. Christmas Day, Boxing Day and New Year's Day.",
    ),
    holidayBreak: toConfirm(
      "December 21 to January 4 is by request. We'll confirm when we reply.",
      "D3 (supervisor, 2026-11-21): Dec 21–Jan 4 is by request (not standard, not blocked). Kit F10.",
    ),
    lateSeason: toConfirm(
      "January shows are by request. We'll confirm when we reply.",
      "Is Holiday Showdown offered in January (kit F16, the possible 'after the holidays' show)? The calendar runs to Jan 29, 2027.",
    ),
    /** D3: the December window, said once per page (the calendar's December note, the kit, the sell sheet). */
    december: toConfirm(
      "Standard December dates run until Friday, December 18. Book by Friday, December 11 for standard prep. December 21 to January 4 is by request.",
      "D3 (supervisor, 2026-11-21): one December window everywhere. Kit F10.",
    ),
    hold: toConfirm(
      "We hold your date for 3 business days after your quote arrives.",
      "Spec 07 Q11 and kit F8 (3 business days). The site's booking line only says 'hold your date while you decide'.",
    ),
    tooFew: toConfirm(
      "Holiday Showdown needs at least 4 players.",
      "hs.facts.groupSizeDetail: 'works from 4 players'. Spec 01 Q8 suggests 8 for the team game.",
    ),
    smallGroup: toConfirm(
      "It works from 4 players and it's at its best from about 8.",
      "Kit 02 'Is there a minimum?' (no-minimum answer). Minimum charge (F12) not set.",
    ),
    bigGroup: toConfirm(
      "Up to 100 players can play in one show.",
      "hs.facts.groupSizeDetail: cap of 100 until a co-host is trained (spec 07 §1.1).",
    ),
    overMax: toConfirm(
      "More than 100 players is more than one show. We'd usually run two shows back to back, so every team gets the full experience.",
      "Kit F20 and spec 07 §1.1 (101–150 quoted as two back-to-back shows).",
    ),
    teams: toConfirm(
      "made for you on the day",
      "D1 (new show): design.md §5.1, teams = max(2, round(players / 5)), no team over 6. The quote shows the exact split for the headcount. Depends on kit F1 (which app runs December).",
    ),
    nationalWindow: toConfirm(
      "Team across Canada? Start between 12:00 and 2:30 pm ET and the hour fits everyone's workday, from Vancouver to St. John's.",
      "Spec 07 §2.1 and kit 02 'Our team is across time zones'.",
    ),
    nothingToPay: toConfirm(
      "Nothing to pay now.",
      "D2: nobody pays before the final headcount (hs.facts.payment).",
    ),
    openEarly: toConfirm(
      "Open your meeting 20 minutes early and let your host in.",
      "Sell sheet step 03 and spec 07 §1.1.",
    ),
  } satisfies Record<string, Fact>,
} as const;

/**
 * The time zones offered, labelled by place: Canada and the US west to east,
 * then common zones around the world (review fix, 2026-11-21: the list used to
 * end with about 400 raw IANA ids). Anything else is under "Other time zone…",
 * a searchable box of every zone the browser knows. IANA names, so the
 * browser's own clock rules decide the offsets: never hard-code them.
 *
 * Canada and the US are listed separately on purpose. This Mac's time zone
 * database (tzdata 2026f) has British Columbia, Alberta and Manitoba staying
 * on daylight time from November 1, 2026, so this winter Vancouver is no
 * longer the same as Los Angeles, Calgary not the same as Denver, and Winnipeg
 * not the same as Chicago. `short` is how a time is labelled ("1:00 pm ET");
 * provinces whose rules just changed are labelled by name, not PT/MT/CT.
 */
export const bookingTimeZones = [
  { value: "America/Vancouver", option: "British Columbia", cities: "Vancouver, Victoria, Kelowna", short: "BC time", city: "Vancouver", group: "canada" },
  { value: "America/Whitehorse", option: "Yukon", cities: "Whitehorse", short: "Yukon time", city: "Whitehorse", group: "canada" },
  { value: "America/Edmonton", option: "Alberta", cities: "Calgary, Edmonton", short: "Alberta time", city: "Calgary", group: "canada" },
  { value: "America/Regina", option: "Saskatchewan", cities: "Regina, Saskatoon", short: "Sask. time", city: "Regina", group: "canada" },
  { value: "America/Winnipeg", option: "Manitoba", cities: "Winnipeg, Brandon", short: "Manitoba time", city: "Winnipeg", group: "canada" },
  { value: "America/Toronto", option: "Ontario and Quebec (ET)", cities: "Toronto, Ottawa, Montréal", short: "ET", city: "Toronto", group: "canada" },
  { value: "America/Halifax", option: "Atlantic (AT)", cities: "Halifax, Moncton, Charlottetown", short: "AT", city: "Halifax", group: "canada" },
  { value: "America/St_Johns", option: "Newfoundland (NT)", cities: "St. John's", short: "NT", city: "St. John's", group: "canada" },
  { value: "America/Los_Angeles", option: "US Pacific (PT)", cities: "Los Angeles, San Francisco, Seattle", short: "PT", city: "Los Angeles", group: "us" },
  { value: "America/Denver", option: "US Mountain (MT)", cities: "Denver, Salt Lake City", short: "MT", city: "Denver", group: "us" },
  { value: "America/Phoenix", option: "Arizona", cities: "Phoenix (no daylight saving)", short: "Arizona time", city: "Phoenix", group: "us" },
  { value: "America/Chicago", option: "US Central (CT)", cities: "Chicago, Dallas, Houston", short: "CT", city: "Chicago", group: "us" },
  { value: "America/New_York", option: "US Eastern (ET)", cities: "New York, Boston, Atlanta", short: "ET", city: "New York", group: "us" },
  { value: "America/Anchorage", option: "Alaska", cities: "Anchorage", short: "Alaska time", city: "Anchorage", group: "us" },
  { value: "Pacific/Honolulu", option: "Hawaii", cities: "Honolulu", short: "Hawaii time", city: "Honolulu", group: "us" },
  { value: "America/Mexico_City", option: "Mexico City", cities: "Mexico City, Guadalajara", short: "Mexico City time", city: "Mexico City", group: "world" },
  { value: "America/Sao_Paulo", option: "Brazil (São Paulo)", cities: "São Paulo, Rio de Janeiro", short: "São Paulo time", city: "São Paulo", group: "world" },
  { value: "Europe/London", option: "UK and Ireland", cities: "London, Dublin, Edinburgh", short: "UK time", city: "London", group: "world" },
  { value: "Europe/Lisbon", option: "Portugal", cities: "Lisbon, Porto", short: "Lisbon time", city: "Lisbon", group: "world" },
  { value: "Europe/Paris", option: "Central Europe", cities: "Paris, Berlin, Madrid, Amsterdam, Rome", short: "CET", city: "Paris", group: "world" },
  { value: "Europe/Athens", option: "Eastern Europe", cities: "Athens, Helsinki, Bucharest, Kyiv", short: "EET", city: "Athens", group: "world" },
  { value: "Africa/Lagos", option: "West Africa", cities: "Lagos, Accra (UTC+1)", short: "Lagos time", city: "Lagos", group: "world" },
  { value: "Africa/Johannesburg", option: "South Africa", cities: "Johannesburg, Cape Town", short: "SAST", city: "Johannesburg", group: "world" },
  { value: "Asia/Dubai", option: "Gulf", cities: "Dubai, Abu Dhabi, Muscat", short: "Gulf time", city: "Dubai", group: "world" },
  { value: "Asia/Karachi", option: "Pakistan", cities: "Karachi, Lahore, Islamabad", short: "Pakistan time", city: "Karachi", group: "world" },
  { value: "Asia/Kolkata", option: "India", cities: "Mumbai, Delhi, Bengaluru", short: "IST", city: "Mumbai", group: "world" },
  { value: "Asia/Manila", option: "Philippines", cities: "Manila, Cebu", short: "Manila time", city: "Manila", group: "world" },
  { value: "Asia/Singapore", option: "Singapore and Malaysia", cities: "Singapore, Kuala Lumpur", short: "Singapore time", city: "Singapore", group: "world" },
  { value: "Asia/Hong_Kong", option: "Hong Kong and China", cities: "Hong Kong, Shanghai, Taipei", short: "HKT", city: "Hong Kong", group: "world" },
  { value: "Asia/Tokyo", option: "Japan and Korea", cities: "Tokyo, Osaka, Seoul", short: "JST", city: "Tokyo", group: "world" },
  { value: "Australia/Sydney", option: "Eastern Australia", cities: "Sydney, Melbourne, Canberra", short: "Sydney time", city: "Sydney", group: "world" },
  { value: "Pacific/Auckland", option: "New Zealand", cities: "Auckland, Wellington", short: "NZ time", city: "Auckland", group: "world" },
] as const;

/** Headings for the groups in the time-zone list. */
export const timeZoneGroups = [
  { id: "canada", label: "Canada" },
  { id: "us", label: "United States" },
  { id: "world", label: "Around the world" },
] as const;

/** The cities in the "same hour across Canada and the US" strip. */
export const stripTimeZones = {
  canada: ["America/Vancouver", "America/Edmonton", "America/Regina", "America/Winnipeg", "America/Toronto", "America/Halifax", "America/St_Johns"],
  us: ["America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York"],
} as const;

/** Times for Kareem are also written in this zone (the sales kit writes every time in ET). */
export const referenceTimeZone = "America/Toronto";

/** Video-call options on the request (optional). */
export const platformOptions = [
  { value: "zoom", label: "Zoom" },
  { value: "teams", label: "Microsoft Teams" },
  { value: "meet", label: "Google Meet" },
  { value: "other", label: "Something else" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export type PlatformValue = (typeof platformOptions)[number]["value"];
