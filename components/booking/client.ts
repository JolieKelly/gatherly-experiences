"use client";

import { useSyncExternalStore } from "react";

/*
 * Browser-only values for the quote flow, read without breaking prerendering:
 * on the server (and during hydration) they're empty, then the real value
 * arrives on the client. Lint-safe: nothing reads the clock while rendering.
 */

const noop = () => () => {};

let nowMs = 0;
function subscribeClock(onChange: () => void) {
  // A minute-ish tick, so "today" moves on if the page is left open past midnight.
  const id = window.setInterval(() => {
    nowMs = Date.now();
    onChange();
  }, 30_000);
  return () => window.clearInterval(id);
}
function clockSnapshot() {
  if (!nowMs) nowMs = Date.now();
  return nowMs;
}

/** The clock, for event handlers (render code uses `useNow`). */
export const clockNow = () => Date.now();

/** Milliseconds since the epoch on the client; 0 on the server. */
export const useNow = () => useSyncExternalStore(subscribeClock, clockSnapshot, () => 0);

function zoneSnapshot() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    return "";
  }
}

/** The browser's IANA time zone ("America/Toronto"); "" on the server. */
export const useBrowserZone = () => useSyncExternalStore(noop, zoneSnapshot, () => "");

let allZones: string[] | null = null;
/** Every IANA zone the browser knows, for the "All time zones" group. */
export function allTimeZones() {
  if (!allZones) {
    try {
      allZones = Intl.supportedValuesOf("timeZone");
    } catch {
      allZones = [];
    }
  }
  return allZones;
}

/** True when the visitor asked for less motion. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Copies text; resolves false if the browser won't (the caller then shows the text to copy by hand). */
export async function copyText(text: string) {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Saves a text file the browser builds itself (nothing is sent anywhere). */
export function downloadFile(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Set by the sample round's "Book" button, so a request can say it came from there. */
export const VIA_KEY = "gatherly:booking-via";

export function readVia() {
  try {
    return window.sessionStorage.getItem(VIA_KEY) ?? "";
  } catch {
    return "";
  }
}

export function markVia(value: string) {
  try {
    window.sessionStorage.setItem(VIA_KEY, value);
  } catch {
    /* private mode: nothing to remember */
  }
}

/** A fresh id for one request; the API saves each id once. */
export function newRequestId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
