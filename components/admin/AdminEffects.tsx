"use client";

import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*<>/";

function useProgress(duration: number, key: unknown) {
  const [p, setP] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const next = Math.min((now - start) / duration, 1);
      setP(next);
      if (next < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, key]);
  return p;
}

export function ScrambleText({ text, duration = 1100 }: { text: string; duration?: number }) {
  const [replay, setReplay] = useState(0);
  const p = useProgress(duration, `${text}-${replay}`);
  const shown = Array.from(text, (c, i) =>
    c === " " || i < p * text.length ? c : CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join("");

  // Teks asli (transparan) menjaga lebar agar layout tidak bergoyang
  return (
    <span className="relative inline-block max-w-full" onMouseEnter={() => p === 1 && setReplay((n) => n + 1)}>
      <span className={p < 1 ? "text-transparent" : ""}>{text}</span>
      {p < 1 && (
        <span aria-hidden className="absolute inset-0 overflow-hidden">{shown}</span>
      )}
    </span>
  );
}

export function NumberTicker({ value, duration = 1600 }: { value: number; duration?: number }) {
  const p = useProgress(duration, value);
  const eased = 1 - Math.pow(1 - p, 4);
  return (
    <span className="tabular-nums">
      {new Intl.NumberFormat("id-ID").format(Math.round(value * eased))}
    </span>
  );
}