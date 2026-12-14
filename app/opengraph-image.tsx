import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { loadManrope } from "@/lib/share-image";

/**
 * Default share image for every page (Slack, Teams, LinkedIn, iMessage…):
 * the coral gradient, the "gatherly." wordmark and one line on what we do.
 */
export const alt = "gatherly. Hosted virtual game shows for remote teams";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const WORDMARK = "gatherly.";
const LINE = "Hosted virtual game shows for remote teams";
const FOOTER = site.url.replace(/^https?:\/\//, "");

export default async function OpengraphImage() {
  // If the fonts can't be fetched, fall back to the built-in font rather than fail.
  const fonts = await Promise.all([
    loadManrope(800, WORDMARK),
    loadManrope(600, `${LINE}${FOOTER}`),
  ])
    .then(([extraBold, semiBold]) => [
      { name: "Manrope", data: extraBold, weight: 800 as const, style: "normal" as const },
      { name: "Manrope", data: semiBold, weight: 600 as const, style: "normal" as const },
    ])
    .catch(() => []);

  const dot = (color: string) => (
    <div style={{ width: 26, height: 26, borderRadius: 999, background: color, boxShadow: "0 4px 12px rgba(39,36,33,.18)" }} />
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
          padding: "72px 84px",
          background: "linear-gradient(118deg, #ff7347 0%, #fa5c4c 50%, #f13d55 100%)",
          color: "white",
          fontFamily: "Manrope",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Bubbles */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -150,
            width: 560,
            height: 560,
            borderRadius: 999,
            background: "rgba(255,255,255,.14)",
          }}
        />
        <div
          style={{ position: "absolute", right: 250, bottom: -90, width: 220, height: 220, borderRadius: 999, background: "#f5b5a0" }}
        />
        <div
          style={{ position: "absolute", right: 110, bottom: 120, width: 84, height: 84, borderRadius: 999, background: "#f7f0e7" }}
        />

        <div style={{ display: "flex", gap: 14 }}>
          {dot("#f7f0e7")}
          {dot("#f6d9cd")}
          {dot("#f47d60")}
          {dot("#272421")}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 176, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1 }}>{WORDMARK}</div>
          <div
            style={{
              marginTop: 28,
              maxWidth: 700,
              fontSize: 54,
              fontWeight: 600,
              letterSpacing: "-0.035em",
              lineHeight: 1.08,
            }}
          >
            {LINE}
          </div>
        </div>

        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "0.02em", opacity: 0.85 }}>{FOOTER}</div>
      </div>
    ),
    { ...size, fonts },
  );
}
