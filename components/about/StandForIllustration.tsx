type IllustrationKind = "connection" | "fun" | "creativity" | "inclusivity" | "impact";

export function StandForIllustration({ kind }: { kind: IllustrationKind }) {
  return (
    <div aria-hidden="true" className="grid aspect-square w-full place-items-center rounded-[22px] bg-white">
      <svg viewBox="0 0 180 180" className="size-full">
        {kind === "connection" && (
          <>
            <g fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="5">
              <path d="M52 96l38-34 40 33" />
              <path d="M52 96l38 35 40-34" opacity=".5" />
            </g>
            <circle cx="52" cy="96" r="17" fill="#f6d9cd" stroke="#f15d55" strokeWidth="4" />
            <circle cx="90" cy="62" r="17" fill="#ff7347" />
            <circle cx="130" cy="95" r="17" fill="#f15d55" />
            <circle cx="90" cy="131" r="13" fill="#f7f0e7" stroke="#f15d55" strokeWidth="4" />
          </>
        )}
        {kind === "fun" && (
          <>
            <path d="m49 126 60-33-29-30-31 63Z" fill="#ff7347" />
            <path d="m49 126 60-33-12 39-48-6Z" fill="#f6d9cd" />
            <path d="m80 63 13-27 4 25M122 77l25-14-19 25M123 119l28 8-29 5" fill="none" stroke="#f15d55" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
            <g fill="#f15d55">
              <path d="m116 44 5-10 5 10 10 5-10 5-5 10-5-10-10-5z" />
              <circle cx="132" cy="103" r="5" />
              <circle cx="64" cy="48" r="4" fill="#ff7347" />
            </g>
          </>
        )}
        {kind === "creativity" && (
          <>
            <rect x="50" y="58" width="62" height="62" rx="18" fill="#f6d9cd" transform="rotate(-12 81 89)" />
            <path d="m90 46 44 20-16 37-45-21z" fill="#ff7347" />
            <circle cx="112" cy="116" r="23" fill="#f15d55" />
            <path d="m68 119 12-16 12 16-12 16z" fill="#fff7f0" />
            <circle cx="130" cy="48" r="5" fill="#f15d55" />
            <circle cx="47" cy="91" r="5" fill="#ff7347" />
          </>
        )}
        {kind === "inclusivity" && (
          <>
            <circle cx="90" cy="90" r="48" fill="none" stroke="#f6d9cd" strokeWidth="15" />
            <path d="M90 42a48 48 0 0 1 43 27" fill="none" stroke="#ff7347" strokeLinecap="round" strokeWidth="15" />
            <path d="M133 69a48 48 0 0 1-13 54" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="15" />
            <path d="M120 123a48 48 0 0 1-61-3" fill="none" stroke="#272421" strokeLinecap="round" strokeWidth="15" />
            <circle cx="90" cy="89" r="17" fill="#fff" />
            <circle cx="90" cy="89" r="8" fill="#f15d55" />
          </>
        )}
        {kind === "impact" && (
          <>
            <circle cx="91" cy="65" r="28" fill="#f6d9cd" />
            <path d="M91 25v-9M51 65h-9M131 65h9M63 37l-7-7M119 37l7-7" stroke="#ff7347" strokeLinecap="round" strokeWidth="4" />
            <path d="M90 128V75" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="6" />
            <path d="M89 107c-19 0-30-10-31-27 18-1 29 9 31 27Z" fill="#ff7347" stroke="#f15d55" strokeLinejoin="round" strokeWidth="3" />
            <path d="M91 91c3-18 16-28 34-25-3 17-15 26-34 25Z" fill="#f15d55" stroke="#f15d55" strokeLinejoin="round" strokeWidth="3" />
            <path d="m59 126 8 34h47l8-34H59Z" fill="#ff7347" />
            <path d="M55 126h71M69 145h43" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="5" />
          </>
        )}
      </svg>
    </div>
  );
}
