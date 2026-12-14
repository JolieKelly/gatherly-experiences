export function MissionGlobe() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[440px]">
      <span className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,#f6d9cd_0%,#f7f0e7_60%,transparent_72%)]" />
      <svg viewBox="0 0 440 440" className="relative size-full">
        <defs>
          <radialGradient id="mission-globe-fill" cx="30%" cy="25%" r="78%">
            <stop offset="0%" stopColor="#ff9874" />
            <stop offset="55%" stopColor="#f15d55" />
            <stop offset="100%" stopColor="#c9304f" />
          </radialGradient>
          <clipPath id="mission-globe-clip">
            <circle cx="220" cy="210" r="146" />
          </clipPath>
        </defs>

        <ellipse cx="220" cy="374" rx="112" ry="15" fill="#272421" opacity=".08" />
        <circle cx="220" cy="210" r="146" fill="url(#mission-globe-fill)" />

        <g clipPath="url(#mission-globe-clip)" fill="none" stroke="white" strokeWidth="2" opacity=".58">
          <ellipse cx="220" cy="210" rx="64" ry="146" />
          <ellipse cx="220" cy="210" rx="119" ry="146" />
          <ellipse cx="220" cy="210" rx="146" ry="48" />
          <ellipse cx="220" cy="210" rx="146" ry="100" />
          <path d="M68 210h304" />
        </g>

        <g fill="none" stroke="#fff7f0" strokeLinecap="round" strokeWidth="3" opacity=".86">
          <path d="M121 167l67-42 70 23 48-40" />
          <path d="M153 266l59-39 65 21 41-34" />
          <path d="M188 125l-8 71 32 31 16 66" />
        </g>
        <g fill="#fff7f0">
          <circle cx="121" cy="167" r="6" />
          <circle cx="188" cy="125" r="6" />
          <circle cx="258" cy="148" r="6" />
          <circle cx="306" cy="108" r="6" />
          <circle cx="153" cy="266" r="6" />
          <circle cx="212" cy="227" r="6" />
          <circle cx="277" cy="248" r="6" />
          <circle cx="318" cy="214" r="6" />
        </g>

        <g fill="none" stroke="#f15d55" strokeLinecap="round" strokeWidth="2">
          <path d="M74 97c24-24 53-38 87-42" opacity=".45" />
          <path d="M312 330c25-10 45-27 60-49" opacity=".45" />
        </g>
        <circle cx="96" cy="80" r="7" fill="#ff7347" />
        <circle cx="358" cy="297" r="5" fill="#f15d55" />
      </svg>
    </div>
  );
}
