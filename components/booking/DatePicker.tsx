"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { booking } from "@/content/booking";
import { Fact } from "@/components/ui/Todo";
import {
  addDays,
  addMonths,
  dayStatus,
  daysInMonth,
  formatDateLong,
  formatMonth,
  monthOf,
  weekday,
  type DayStatus,
} from "@/lib/booking";

const WEEKDAYS = [
  ["Su", "Sunday"],
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
] as const;

function spokenStatus(s: DayStatus, today: string) {
  const parts: string[] = [];
  if (s.date === today) parts.push("today");
  if (s.kind === "past") parts.push("unavailable, in the past");
  else if (s.kind === "too-soon") parts.push("unavailable, too soon to prepare");
  else if (s.kind === "after-season") parts.push("unavailable");
  else {
    if (s.byRequest === "holiday") parts.push(`${s.holiday}, by request`);
    else if (s.byRequest === "weekend") parts.push("weekend, by request");
    else if (s.byRequest === "holiday-break" || s.byRequest === "late-season") parts.push("by request");
    if (s.shortNotice) parts.push("short notice");
  }
  return parts;
}

/** What the area under the calendar says about a picked (or refused) day. */
function DayNote({ status, showLeadTimeNote }: { status: DayStatus; showLeadTimeNote: boolean }) {
  if (status.kind === "past") return <>That date has passed.</>;
  if (status.kind === "too-soon")
    return (
      <>
        {formatDateLong(status.date)} is too soon for us to prepare.
        {showLeadTimeNote && (
          <>
            {" "}
            <Fact fact={booking.facts.leadTime} />
          </>
        )}
      </>
    );
  if (status.kind === "after-season") return <>That date is outside our booking window.</>;
  const notes = [
    status.shortNotice && <Fact key="s" fact={booking.facts.shortNotice} />,
    status.byRequest === "weekend" && <Fact key="w" fact={booking.facts.weekend} />,
    status.byRequest === "holiday" && (
      <span key="h">
        {status.holiday}. <Fact fact={booking.facts.holiday} />
      </span>
    ),
    status.byRequest === "holiday-break" && <Fact key="b" fact={booking.facts.holidayBreak} />,
    status.byRequest === "late-season" && <Fact key="l" fact={booking.facts.lateSeason} />,
  ].filter(Boolean);
  return (
    <>
      <strong className="font-semibold text-ink">{formatDateLong(status.date)}.</strong>{" "}
      {notes.length ? (
        notes.map((n, i) => (
          <span key={i}>
            {i > 0 && " "}
            {n}
          </span>
        ))
      ) : (
        <>That gives us plenty of time to prepare.</>
      )}
    </>
  );
}

/**
 * A month calendar for the show date (WAI-ARIA grid pattern).
 * - Arrow keys move by day and week, Home/End to the start and end of the
 *   week, Page Up/Down by month. Enter or Space picks the day.
 * - Every day says what it is to screen readers ("weekend, by request",
 *   "too soon to prepare"). Unavailable days can be reached but not picked;
 *   picking one explains why underneath.
 */
export function DatePicker({
  id,
  today,
  value,
  month,
  onMonthChange,
  onSelect,
  invalid,
  labelledBy,
  describedBy,
  showSeasonNote = true,
  showLeadTimeNote = true,
}: {
  id: string;
  /** "" until the browser's clock is known (the server can't know "today"). */
  today: string;
  value: string;
  month: string;
  onMonthChange: (month: string) => void;
  onSelect: (date: string) => void;
  invalid?: boolean;
  labelledBy: string;
  describedBy?: string;
  showSeasonNote?: boolean;
  showLeadTimeNote?: boolean;
}) {
  const [focusDate, setFocusDate] = useState("");
  const [refused, setRefused] = useState<string>("");
  const gridRef = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  const monthId = `${id}-month`;
  const noteId = `${id}-note`;

  // Move real focus after a keyboard move re-rendered the grid (possibly a new month).
  useEffect(() => {
    if (!moveFocus.current || !focusDate) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [focusDate, month]);

  if (!today) {
    return (
      <div aria-busy="true" className="min-h-[372px] animate-pulse rounded-[22px] bg-cream ring-1 ring-line/60">
        <p className="sr-only">Loading the calendar…</p>
      </div>
    );
  }

  const firstMonth = monthOf(today);
  const lastMonth = monthOf(booking.season.lastDate);
  const minDate = `${firstMonth}-01`;
  const maxDate = booking.season.lastDate;
  const canPrev = month > firstMonth;
  const canNext = month < lastMonth;

  const count = daysInMonth(month);
  const first = `${month}-01`;
  const lead = weekday(first);
  const days = Array.from({ length: count }, (_, i) => addDays(first, i));
  const statuses = new Map(days.map((d) => [d, dayStatus(d, today)]));
  const firstOpen = days.find((d) => statuses.get(d)?.kind === "open");
  const tabDate =
    focusDate && monthOf(focusDate) === month
      ? focusDate
      : value && monthOf(value) === month
        ? value
        : (firstOpen ?? first);

  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const showsPeak = month === monthOf(booking.season.peakFrom) || month === monthOf(booking.season.peakTo);
  const noteStatus = refused ? dayStatus(refused, today) : value ? dayStatus(value, today) : null;
  const describedByIds = [noteStatus || showLeadTimeNote ? noteId : "", describedBy].filter(Boolean).join(" ");

  const go = (target: string) => {
    const clamped = target < minDate ? minDate : target > maxDate ? maxDate : target;
    moveFocus.current = true;
    setFocusDate(clamped);
    if (monthOf(clamped) !== month) onMonthChange(monthOf(clamped));
  };

  const shiftMonth = (date: string, n: number) => {
    const target = addMonths(monthOf(date), n);
    const day = Math.min(Number(date.slice(8)), daysInMonth(target));
    return `${target}-${String(day).padStart(2, "0")}`;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
    const from = (e.target as HTMLElement).dataset?.date;
    if (!from) return;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(from, -1),
      ArrowRight: () => addDays(from, 1),
      ArrowUp: () => addDays(from, -7),
      ArrowDown: () => addDays(from, 7),
      Home: () => addDays(from, -weekday(from)),
      End: () => addDays(from, 6 - weekday(from)),
      PageUp: () => shiftMonth(from, -1),
      PageDown: () => shiftMonth(from, 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    go(move());
  };

  const pick = (date: string) => {
    const s = statuses.get(date);
    setFocusDate(date);
    if (s?.kind === "open") {
      setRefused("");
      onSelect(date);
    } else {
      setRefused(date);
    }
  };

  const navBtn =
    "grid size-10 shrink-0 place-items-center rounded-full text-ink ring-1 ring-line min-[360px]:size-11 transition-colors hover:bg-ink hover:text-white hover:ring-ink disabled:pointer-events-none disabled:opacity-30";

  return (
    <div>
      {showSeasonNote && showsPeak && (
        <p className="mb-4 flex items-start gap-2.5 rounded-2xl bg-sand px-4 py-3 text-[15px] leading-snug text-ink ring-1 ring-blush">
          <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" />
            <path d="M3 8.5h14M7 2.8v3.4M13 2.8v3.4" />
            <circle cx="10" cy="12.6" r="1.4" fill="currentColor" stroke="none" />
          </svg>
          <span>
            <Fact fact={booking.facts.december} />
          </span>
        </p>
      )}

      <div
        className={`rounded-[22px] bg-white p-1.5 ring-1 min-[360px]:p-2.5 sm:p-4 ${invalid ? "ring-2 ring-red" : "ring-line"}`}
      >
        <div className="flex items-center justify-between gap-2 px-1 pb-2">
          <button
            type="button"
            className={navBtn}
            onClick={() => onMonthChange(addMonths(month, -1))}
            disabled={!canPrev}
            aria-label={`Previous month, ${formatMonth(addMonths(month, -1))}`}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.5 4.5 7 10l5.5 5.5" />
            </svg>
          </button>
          <p id={monthId} aria-live="polite" className="whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] text-ink sm:text-[19px]">
            {formatMonth(month)}
          </p>
          <button
            type="button"
            className={navBtn}
            onClick={() => onMonthChange(addMonths(month, 1))}
            disabled={!canNext}
            aria-label={`Next month, ${formatMonth(addMonths(month, 1))}`}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="m7.5 4.5 5.5 5.5-5.5 5.5" />
            </svg>
          </button>
        </div>

        {/* Six rows of room, so changing month doesn't move the rest of the form. */}
        <div className="min-h-[288px] sm:min-h-[312px]">
          <table
            ref={gridRef}
            role="grid"
            aria-labelledby={`${labelledBy} ${monthId}`}
            aria-describedby={describedByIds || undefined}
            onKeyDown={onKeyDown}
            className="w-full table-fixed border-separate border-spacing-y-1"
          >
            <thead>
              <tr>
                {WEEKDAYS.map(([short, long]) => (
                  <th key={long} scope="col" abbr={long} className="pb-1 text-[11px] font-bold uppercase tracking-[0.06em] text-muted sm:text-[12px]">
                    {short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((date, i) => {
                    if (!date) return <td key={`e${i}`} role="gridcell" />;
                    const s = statuses.get(date)!;
                    const open = s.kind === "open";
                    const selected = date === value;
                    const label = [formatDateLong(date), ...spokenStatus(s, today), ...(selected ? ["selected"] : [])].join(", ");
                    const tone = selected
                      ? "bg-red text-white shadow-[0_8px_18px_-8px_rgba(240,79,71,.9)]"
                      : !open
                        ? "cursor-not-allowed text-muted/45"
                        : s.byRequest
                          ? "text-ink/70 hover:bg-sand"
                          : "text-ink hover:bg-sand";
                    return (
                      <td key={date} role="gridcell" aria-selected={selected} className="p-0 text-center">
                        <button
                          type="button"
                          data-date={date}
                          tabIndex={date === tabDate ? 0 : -1}
                          aria-label={label}
                          aria-disabled={!open || undefined}
                          aria-current={date === today ? "date" : undefined}
                          onClick={() => pick(date)}
                          onFocus={() => setFocusDate(date)}
                          className={`relative mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full font-display text-[15px] font-bold tabular-nums transition-colors sm:text-[16px] ${tone} ${
                            date === today && !selected ? "ring-1 ring-ink/25" : ""
                          }`}
                        >
                          {Number(date.slice(8))}
                          {open && (s.byRequest || s.shortNotice) && (
                            <span
                              aria-hidden="true"
                              className={`absolute bottom-[2px] left-1/2 size-1.5 -translate-x-1/2 rounded-full min-[360px]:bottom-1 ${
                                s.shortNotice
                                  ? selected
                                    ? "bg-white"
                                    : "bg-[#d98b00]"
                                  : selected
                                    ? "ring-1 ring-white"
                                    : "ring-1 ring-muted"
                              }`}
                            />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line/70 px-1 pt-3 text-[13px] font-medium text-muted">
          <li className="flex items-center gap-1.5">
            <span className="font-display text-[14px] font-bold text-muted/45">12</span> Too soon
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full ring-1 ring-muted" /> By request
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-[#d98b00]" /> Short notice
          </li>
        </ul>
      </div>

      {(noteStatus || showLeadTimeNote) && (
        <p id={noteId} aria-live="polite" className="mt-3 min-h-[24px] text-[15px] leading-relaxed text-muted">
          {noteStatus ? <DayNote status={noteStatus} showLeadTimeNote={showLeadTimeNote} /> : <Fact fact={booking.facts.leadTime} />}
        </p>
      )}
    </div>
  );
}
