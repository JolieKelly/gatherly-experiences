"use client";

import { useEffect, useRef } from "react";

type ConfettiPiece = {
  x: number;
  y: number;
  rotation: number;
  delay: number;
  color: string;
  round: boolean;
};

const colors = ["var(--color-red)", "var(--color-flame)", "var(--color-peach)", "var(--color-coral)"];

const pieces = Array.from({ length: 36 }, (_, index) => {
  const angle = (2 * Math.PI * index) / 36;
  const distance = 90 + (index % 6) * 24;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 55,
    rotation: (index % 2 ? 1 : -1) * (360 + (index % 5) * 90),
    delay: (index % 6) * 18,
    color: colors[index % colors.length],
    round: index % 4 === 0,
  } satisfies ConfettiPiece;
});

export function ConfettiBurst() {
  const confettiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = confettiRef.current?.querySelectorAll<HTMLSpanElement>("span");
    if (!spans) return;

    const animations: Animation[] = [];
    pieces.forEach((piece, index) => {
      const span = spans[index];
      if (!span) return;
      animations.push(
        span.animate(
          [
            { opacity: 0, transform: "translate3d(0, 0, 0) rotate(0deg) scale(0.45)" },
            { opacity: 1, offset: 0.12 },
            {
              opacity: 1,
              transform: `translate3d(${piece.x}px, ${piece.y}px, 0) rotate(${piece.rotation}deg)`,
              offset: 0.45,
            },
            {
              opacity: 0,
              transform: `translate3d(${piece.x}px, ${piece.y + window.innerHeight * 0.55}px, 0) rotate(${piece.rotation + 720}deg)`,
            },
          ],
          { duration: 1800, delay: piece.delay, easing: "cubic-bezier(0.15, 0.7, 0.25, 1)", fill: "both" },
        ),
      );
    });

    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  return (
    <div
      className="booking-confetti"
      ref={confettiRef}
      aria-hidden="true"
      style={{ position: "fixed", zIndex: 80, inset: 0, overflow: "hidden", pointerEvents: "none" }}
    >
      {pieces.map((piece, index) => (
        <span
          key={index}
          style={{
            position: "absolute",
            top: "20vh",
            left: "50%",
            width: piece.round ? 8 : 9,
            height: piece.round ? 8 : 13,
            borderRadius: piece.round ? "50%" : 2,
            backgroundColor: piece.color,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}
