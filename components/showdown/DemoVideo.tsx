"use client";

import { useRef, useState } from "react";

/**
 * The demo video in a LIGHT browser frame (white bezel, brand dots), matching
 * the kit's ScreenFrame. A big coral play button sits over the poster until
 * the visitor starts it; after that the native controls take over.
 */
export function DemoVideo({
  src,
  poster,
  label,
  caption,
  durationSeconds,
}: {
  src: string;
  poster: string;
  /** Accessible name for the video. */
  label: string;
  caption: string;
  durationSeconds: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const length = `${Math.floor(durationSeconds / 60)}:${String(durationSeconds % 60).padStart(2, "0")}`;

  const play = () => {
    setStarted(true);
    void ref.current?.play();
  };

  return (
    <figure>
      <div className="rounded-[28px] bg-white p-2.5 shadow-[0_50px_100px_-48px_rgba(241,61,85,.55),0_2px_6px_rgba(39,36,33,.06)] ring-1 ring-ink/[0.06] sm:p-3">
        <div aria-hidden="true" className="flex items-center gap-1.5 px-2 pb-2.5 pt-1">
          <i className="block size-2.5 rounded-full bg-blush" />
          <i className="block size-2.5 rounded-full bg-coral" />
          <i className="block size-2.5 rounded-full bg-red" />
          <span className="ml-auto font-display text-[12px] font-extrabold tracking-tight text-red/80">gatherly.</span>
        </div>
        <div className="relative overflow-hidden rounded-[20px] bg-sand">
          <video
            ref={ref}
            controls={started}
            playsInline
            preload="none"
            poster={poster}
            onPlay={() => setStarted(true)}
            className="block aspect-video w-full object-cover"
            aria-label={label}
          >
            <source src={src} type="video/mp4" />
            Your browser can&apos;t play this video.{" "}
            <a href={src} className="underline">
              Download the demo
            </a>
            .
          </video>
          {!started && (
            <button
              type="button"
              onClick={play}
              aria-label={`Play the demo (${length})`}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_55%,rgba(255,255,255,.18),transparent_60%)]"
            >
              <span className="grid size-[76px] place-items-center rounded-full bg-red text-white shadow-[0_18px_40px_-12px_rgba(240,79,71,.9)] ring-8 ring-white/25 transition-transform duration-300 group-hover:scale-105 sm:size-[88px]">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-8 sm:size-9" fill="currentColor">
                  <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
                </svg>
              </span>
              <span aria-hidden="true" className="hidden rounded-full bg-white px-4 py-2 text-[15px] font-bold text-ink sm:block shadow-[0_10px_24px_-12px_rgba(39,36,33,.5)]">
                Play the demo <span className="font-semibold text-muted">&middot; {length}</span>
              </span>
            </button>
          )}
        </div>
      </div>
      <figcaption className="mt-4 px-1 text-[15px] text-muted">{caption}</figcaption>
    </figure>
  );
}
