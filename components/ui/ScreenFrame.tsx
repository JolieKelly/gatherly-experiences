import Image from "next/image";
import type { AppScreen } from "@/content/app-screens";

/**
 * Some screenshots are zoomed screen recordings with light bars at the edges;
 * scale > 1 crops them inside the frame (originY = where the crop falls).
 */
const recordingCrop: Record<string, { scale: number; originY: string }> = {
  "/images/app/festive-feud.jpg": { scale: 1.22, originY: "48%" },
  "/images/app/locked-in-countdown.jpg": { scale: 1.16, originY: "48%" },
  "/images/app/lobby.jpg": { scale: 1.13, originY: "22%" },
  "/images/app/locked-in-ice.jpg": { scale: 1.07, originY: "0%" },
  "/images/app/join.jpg": { scale: 1.06, originY: "0%" },
};

/**
 * A real Gatherly game-app screenshot in a LIGHT browser frame (white bezel,
 * brand-dot controls, soft coral shadow). V3 shows the app on light/warm
 * backgrounds — never on black. The colourful game-show stages pop on their own.
 */
export function ScreenFrame({
  screen,
  sizes,
  className = "",
  priority = false,
  caption = false,
}: {
  screen: AppScreen;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Show the screen's caption under the frame. */
  caption?: boolean;
}) {
  const crop = recordingCrop[screen.src];
  return (
    <figure className={className}>
      <div className="rounded-[22px] bg-white p-2 shadow-[0_40px_80px_-36px_rgba(241,61,85,.5),0_2px_6px_rgba(39,36,33,.06)] ring-1 ring-ink/[0.06]">
        <div className="flex items-center gap-1.5 px-2.5 pb-2 pt-1" aria-hidden="true">
          <i className="block size-2.5 rounded-full bg-blush" />
          <i className="block size-2.5 rounded-full bg-coral" />
          <i className="block size-2.5 rounded-full bg-red" />
          <span className="ml-auto font-display text-[11px] font-extrabold tracking-tight text-red/80">gatherly.</span>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-[14px] bg-ivory">
          <Image
            src={screen.src}
            alt={screen.alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
            style={crop ? { transform: `scale(${crop.scale})`, transformOrigin: `50% ${crop.originY}` } : undefined}
          />
        </div>
      </div>
      {caption && <figcaption className="mt-3 px-1 text-sm font-medium text-muted">{screen.caption}</figcaption>}
    </figure>
  );
}
