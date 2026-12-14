type IllustrationKind =
  | "team-building"
  | "onboarding"
  | "celebration"
  | "engagement"
  | "culture"
  | "wellness"
  | "hr"
  | "interactive"
  | "organize"
  | "memorable"
  | "virtual"
  | "people";

export function SolutionIllustration({
  kind,
  className = "",
}: {
  kind: IllustrationKind;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`grid aspect-square w-full place-items-center rounded-[20px] bg-ivory ${className}`}
    >
      <svg viewBox="0 0 120 120" className="size-full">
        {kind === "team-building" && (
          <>
            <path d="m28 61 31-27 34 27M28 61l31 28 34-28" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="5" />
            <circle cx="28" cy="61" r="13" fill="#f6d9cd" stroke="#f15d55" strokeWidth="4" />
            <circle cx="59" cy="34" r="13" fill="#ff7347" />
            <circle cx="93" cy="61" r="13" fill="#f15d55" />
            <circle cx="59" cy="89" r="11" fill="#fff" stroke="#f15d55" strokeWidth="4" />
          </>
        )}
        {kind === "onboarding" && (
          <>
            <path d="M27 93V30h43v63M70 31l24 8v54H70" fill="none" stroke="#f15d55" strokeLinejoin="round" strokeWidth="5" />
            <circle cx="78" cy="56" r="8" fill="#ff7347" />
            <path d="M64 82c2-10 8-15 14-15s12 5 14 15" fill="#f6d9cd" stroke="#f15d55" strokeLinejoin="round" strokeWidth="4" />
            <path d="m91 24 3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#ff7347" />
          </>
        )}
        {kind === "celebration" && (
          <>
            <path d="m25 91 48-39 14 18-51 34-11-13Z" fill="#ff7347" />
            <path d="m25 91 48-39-5 25-32 22-11-8Z" fill="#f6d9cd" />
            <path d="m83 34 4-10 4 10 10 4-10 4-4 10-4-10-10-4zM43 40l3-7 3 7 7 3-7 3-3 7-3-7-7-3zM96 80l3-7 3 7 7 3-7 3-3 7-3-7-7-3z" fill="#f15d55" />
            <circle cx="32" cy="52" r="4" fill="#ff7347" />
          </>
        )}
        {kind === "engagement" && (
          <>
            <path d="M25 29h70v48H58L39 93V77h-14V29Z" fill="#f6d9cd" stroke="#f15d55" strokeLinejoin="round" strokeWidth="4" />
            <circle cx="44" cy="53" r="4" fill="#f15d55" />
            <circle cx="60" cy="53" r="4" fill="#ff7347" />
            <circle cx="76" cy="53" r="4" fill="#f15d55" />
            <path d="m77 96 10-12 8 6 13-21" fill="none" stroke="#ff7347" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
          </>
        )}
        {kind === "culture" && (
          <>
            <circle cx="60" cy="36" r="12" fill="#ff7347" />
            <circle cx="32" cy="49" r="9" fill="#f6d9cd" stroke="#f15d55" strokeWidth="3" />
            <circle cx="88" cy="49" r="9" fill="#f6d9cd" stroke="#f15d55" strokeWidth="3" />
            <path d="M37 89c2-19 10-29 23-29s21 10 23 29M14 82c2-13 8-20 18-20 5 0 9 2 12 6M106 82c-2-13-8-20-18-20-5 0-9 2-12 6" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="5" />
            <path d="m60 75 4 5 6 1-4 5 1 6-7-3-6 3 1-6-4-5 6-1z" fill="#ff7347" />
          </>
        )}
        {kind === "wellness" && (
          <>
            <path d="M60 91S27 70 27 49c0-12 9-20 20-20 7 0 12 4 13 10 2-6 7-10 14-10 11 0 20 8 20 20 0 21-34 42-34 42Z" fill="#f6d9cd" stroke="#f15d55" strokeLinejoin="round" strokeWidth="4" />
            <path d="M43 57h11l6-11 8 23 6-12h9" fill="none" stroke="#ff7347" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
            <path d="M31 101h58" stroke="#f15d55" strokeLinecap="round" strokeWidth="4" />
          </>
        )}
        {kind === "hr" && (
          <>
            <rect x="31" y="28" width="58" height="70" rx="8" fill="#f6d9cd" stroke="#f15d55" strokeWidth="4" />
            <path d="M48 28v-7h24v7M44 50l4 4 8-9M62 51h16M44 72l4 4 8-9M62 73h16" fill="none" stroke="#f15d55" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
            <circle cx="90" cy="88" r="14" fill="#ff7347" />
            <path d="m84 88 4 4 8-9" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          </>
        )}
        {kind === "interactive" && (
          <>
            <circle cx="60" cy="60" r="39" fill="#f6d9cd" />
            <circle cx="60" cy="60" r="28" fill="#ff7347" />
            <path d="m54 45 22 15-22 15V45Z" fill="#fff" />
            <path d="M60 13v-7M107 60h7M13 60H6M94 26l5-5M26 94l-5 5" stroke="#f15d55" strokeLinecap="round" strokeWidth="4" />
          </>
        )}
        {kind === "organize" && (
          <>
            <rect x="23" y="30" width="74" height="65" rx="9" fill="#fff" stroke="#f15d55" strokeWidth="4" />
            <path d="M23 49h74M42 22v16M78 22v16" stroke="#f15d55" strokeLinecap="round" strokeWidth="5" />
            <path d="m43 70 8 8 17-17" fill="none" stroke="#ff7347" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
          </>
        )}
        {kind === "memorable" && (
          <>
            <path d="m60 17 12 26 29 4-21 20 5 29-25-14-26 14 6-29-21-20 29-4z" fill="#ff7347" />
            <path d="m60 37 7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2z" fill="#f6d9cd" />
            <circle cx="25" cy="35" r="4" fill="#f15d55" />
            <circle cx="97" cy="91" r="4" fill="#f15d55" />
          </>
        )}
        {kind === "virtual" && (
          <>
            <circle cx="60" cy="60" r="39" fill="#f6d9cd" stroke="#f15d55" strokeWidth="4" />
            <ellipse cx="60" cy="60" rx="17" ry="39" fill="none" stroke="#ff7347" strokeWidth="4" />
            <path d="M23 60h74M31 42h58M31 78h58" fill="none" stroke="#f15d55" strokeWidth="3" />
            <circle cx="29" cy="36" r="5" fill="#ff7347" />
            <circle cx="91" cy="84" r="5" fill="#ff7347" />
          </>
        )}
        {kind === "people" && (
          <>
            <circle cx="60" cy="35" r="11" fill="#ff7347" />
            <circle cx="34" cy="47" r="8" fill="#f6d9cd" stroke="#f15d55" strokeWidth="3" />
            <circle cx="86" cy="47" r="8" fill="#f6d9cd" stroke="#f15d55" strokeWidth="3" />
            <path d="M31 86c2-16 12-25 29-25s27 9 29 25M15 81c2-12 8-19 18-19M105 81c-2-12-8-19-18-19" fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="5" />
            <path d="M60 83s-11-7-11-14c0-4 3-7 7-7 2 0 4 1 4 3 1-2 3-3 5-3 4 0 7 3 7 7 0 7-12 14-12 14Z" fill="#ff7347" />
          </>
        )}
      </svg>
    </div>
  );
}
