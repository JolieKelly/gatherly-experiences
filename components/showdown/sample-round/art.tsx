/**
 * In-house art for the sample round, drawn in spec 02's flat style
 * (big flat shapes, no text baked into photos, nothing religious).
 * All decorative SVGs are aria-hidden; the caller supplies alt text.
 */

/** Backdrop for the envelope reveal: the Ice Room's night, a little snow and a warm glow (fills the whole stage). */
export const envelopeBackdrop =
  "radial-gradient(55% 60% at 50% 42%, rgba(255,199,119,.34), transparent 70%), radial-gradient(circle, rgba(232,246,255,.5) 1.5px, transparent 2.2px) 0 0 / 60px 60px, radial-gradient(circle, rgba(232,246,255,.35) 1.1px, transparent 1.8px) 30px 22px / 97px 97px, linear-gradient(180deg, #0A1A2F 0%, #1B4A74 100%)";

/** R1-10 reveal: an envelope addressed to Santa (no Canada Post logo or stamp design, per spec 03). Subject only, fitted. */
export function EnvelopeArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="392 96 836 540" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className={className}>
      <g transform="translate(0 -46) rotate(-4 800 420)">
        <rect x="438" y="196" width="740" height="452" rx="22" fill="#000" opacity=".22" transform="translate(10 18)" />
        <rect x="430" y="190" width="740" height="452" rx="22" fill="#FFF8F0" />
        {/* Airmail border: red and blue stripes */}
        <rect x="446" y="206" width="708" height="420" rx="12" fill="none" stroke="#F04F47" strokeWidth="16" strokeDasharray="34 34" />
        <rect x="446" y="206" width="708" height="420" rx="12" fill="none" stroke="#2C6FB7" strokeWidth="16" strokeDasharray="34 34" strokeDashoffset="34" />
        <rect x="462" y="222" width="676" height="388" rx="8" fill="#FFF8F0" />
        {/* Stamp: a snowflake, scalloped edge */}
        <g transform="translate(990 250)">
          <rect width="118" height="140" rx="6" fill="#FFF" stroke="#DDD1C7" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
          <rect x="12" y="12" width="94" height="116" rx="4" fill="#F47D60" />
          <g stroke="#FFF8F0" strokeWidth="6" strokeLinecap="round" transform="translate(59 70)">
            <path d="M0-38V38M-33-19 33 19M-33 19 33-19" />
            <path d="M-10-28 0-38 10-28M-10 28 0 38 10 28" />
          </g>
        </g>
        {/* Postmark */}
        <g fill="none" stroke="#2C6FB7" strokeWidth="4" opacity=".55">
          <circle cx="930" cy="330" r="56" />
          <path d="M800 300q25-14 50 0t50 0 50 0M800 330q25-14 50 0t50 0 50 0M800 360q25-14 50 0t50 0 50 0" />
        </g>
        <text x="930" y="326" textAnchor="middle" fontFamily="var(--font-manrope)" fontWeight="800" fontSize="16" letterSpacing="2" fill="#2C6FB7" opacity=".7">
          NORTH POLE
        </text>
        <text x="930" y="348" textAnchor="middle" fontFamily="var(--font-manrope)" fontWeight="700" fontSize="14" fill="#2C6FB7" opacity=".7">
          DEC
        </text>
        {/* Address */}
        <g fontFamily="var(--font-dm-sans)" fontStyle="italic" fill="#272421">
          <text x="560" y="452" fontSize="44" fontWeight="600">Santa Claus</text>
          <text x="560" y="504" fontSize="36" fontWeight="500">North Pole</text>
          <text x="560" y="562" fontSize="44" fontWeight="800" fontStyle="normal" letterSpacing="4" fontFamily="var(--font-manrope)">
            H0H 0H0
          </text>
          <text x="560" y="604" fontSize="30" fontWeight="500">Canada</text>
        </g>
        <path d="M544 470h0" />
      </g>
    </svg>
  );
}

/** R2-07 picture 1: a shooting star. */
export function ShootingStarArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="ss-tail" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#F47D60" stopOpacity="0" />
          <stop offset=".7" stopColor="#F47D60" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFC777" />
        </linearGradient>
      </defs>
      <path d="M22 168 L118 86 L132 104 Z" fill="url(#ss-tail)" />
      <path d="M8 140 L100 76 L108 90 Z" fill="url(#ss-tail)" opacity=".6" />
      <path d="M44 186 L122 104 L134 114 Z" fill="url(#ss-tail)" opacity=".45" />
      <path
        d="M140 30 l13.5 27.4 30.2 4.4 -21.9 21.3 5.2 30.1 -27-14.2 -27 14.2 5.2-30.1 -21.9-21.3 30.2-4.4 Z"
        fill="#FFC777"
        stroke="#E8A33A"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="132" cy="70" r="5" fill="#FFF8F0" opacity=".9" />
      <g fill="#FFC777">
        <path d="M60 36l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <path d="M178 140l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      </g>
    </svg>
  );
}

/** R2-07 picture 2: a notepad with a pencil. */
export function MemoArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <rect x="34" y="30" width="116" height="150" rx="12" fill="#FFFFFF" stroke="#DDD1C7" strokeWidth="4" />
      <rect x="34" y="30" width="116" height="26" rx="12" fill="#F47D60" />
      <rect x="34" y="44" width="116" height="12" fill="#F47D60" />
      <g fill="#FFF8F0">
        <circle cx="62" cy="43" r="5" />
        <circle cx="92" cy="43" r="5" />
        <circle cx="122" cy="43" r="5" />
      </g>
      <g stroke="#B9C7D6" strokeWidth="4" strokeLinecap="round">
        <path d="M52 82h80M52 106h80M52 130h56M52 154h44" />
      </g>
      <g stroke="#272421" strokeWidth="4" strokeLinecap="round" opacity=".75">
        <path d="M54 82h44M54 106h58M54 130h30" />
      </g>
      <g transform="rotate(38 150 120)">
        <rect x="140" y="52" width="22" height="104" rx="4" fill="#FFC777" stroke="#E8A33A" strokeWidth="3" />
        <rect x="140" y="44" width="22" height="16" rx="4" fill="#F6A5B5" />
        <rect x="140" y="58" width="22" height="6" fill="#C9C2BA" />
        <path d="M140 156 L151 182 L162 156 Z" fill="#F5D7B0" stroke="#E8A33A" strokeWidth="3" strokeLinejoin="round" />
        <path d="M147 173 L151 182 L155 173 Z" fill="#272421" />
      </g>
    </svg>
  );
}

/** Round 2 intro's worked example, picture 1: a snowflake. */
export function SnowflakeArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <g stroke="#7FC8F8" strokeWidth="7" strokeLinecap="round" fill="none" transform="translate(50 50)">
        <path d="M0-40V40M-34.6-20 34.6 20M-34.6 20 34.6-20" />
        <path d="M-11-30 0-40 11-30M-11 30 0 40 11 30M-31-4-34.6-20-19-25M31 4 34.6 20 19 25M-31 4-34.6 20-19 25M31-4 34.6-20 19-25" />
      </g>
    </svg>
  );
}

/** Round 2 intro's worked example, picture 2: a ball. */
export function BallArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#272421" strokeWidth="5" />
      <path d="M50 34 65 45 59 63H41L35 45Z" fill="#272421" />
      <path d="M50 34V12M65 45l20-7M59 63l12 18M41 63 29 81M35 45 15 38" stroke="#272421" strokeWidth="4" />
    </svg>
  );
}
