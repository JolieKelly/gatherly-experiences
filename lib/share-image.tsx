import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { site } from "@/content/site";

/** Share images are 1200×630 (Open Graph's recommended size). */
export const shareImageSize = { width: 1200, height: 630 };

/**
 * Loads Manrope (the brand display font) from Google Fonts as TTF, limited to
 * the characters we draw. Cached, so it's fetched once rather than per request.
 */
export async function loadManrope(weight: number, text: string): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");
  const css = await (
    await fetch(`https://fonts.googleapis.com/css2?family=Manrope:wght@${weight}&text=${encodeURIComponent(text)}`)
  ).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("Manrope font file not found in Google Fonts CSS");
  return (await fetch(url)).arrayBuffer();
}

const WORDMARK = "Gatherly.";

/**
 * A page's own share image (Slack, Teams, LinkedIn, iMessage…): the coral
 * gradient, the wordmark, the page's eyebrow and headline, and its address.
 * Used by the occasion pages (app/<occasion>/opengraph-image.tsx).
 */
export async function pageShareImage({ eyebrow, title, path }: { eyebrow: string; title: string; path: string }) {
  const address = `${site.url.replace(/^https?:\/\//, "")}${path}`;
  const kicker = eyebrow.toUpperCase();
  // If the fonts can't be fetched, fall back to the built-in font rather than fail.
  const fonts = await Promise.all([loadManrope(800, `${WORDMARK}${title}`), loadManrope(700, `${kicker}${address}`)])
    .then(([extraBold, bold]) => [
      { name: "Manrope", data: extraBold, weight: 800 as const, style: "normal" as const },
      { name: "Manrope", data: bold, weight: 700 as const, style: "normal" as const },
    ])
    .catch(() => []);

  const dot = (color: string) => (
    <div style={{ width: 22, height: 22, borderRadius: 999, background: color, boxShadow: "0 4px 12px rgba(39,36,33,.18)" }} />
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          background: "linear-gradient(118deg, #ff7347 0%, #fa5c4c 50%, #f13d55 100%)",
          color: "white",
          fontFamily: "Manrope",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{ position: "absolute", right: -140, top: -170, width: 520, height: 520, borderRadius: 999, background: "rgba(255,255,255,.13)" }}
        />
        <div
          style={{ position: "absolute", right: 120, bottom: -110, width: 230, height: 230, borderRadius: 999, background: "rgba(245,181,160,.85)" }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 }}>{WORDMARK}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            {dot("#f7f0e7")}
            {dot("#f6d9cd")}
            {dot("#f47d60")}
            {dot("#272421")}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.14em", opacity: 0.9 }}>{kicker}</div>
          <div
            style={{
              marginTop: 20,
              maxWidth: 980,
              fontSize: 76,
              fontWeight: 800,
              letterSpacing: "-0.045em",
              lineHeight: 1.02,
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.01em", opacity: 0.85 }}>{address}</div>
      </div>
    ),
    { ...shareImageSize, fonts },
  );
}
