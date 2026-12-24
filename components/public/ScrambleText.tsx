
"use client";

import { useEffect, useState } from "react";

interface ScrambleTextProps {
  text: string;
  duration?: number;
  className?: string;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";

export default function ScrambleText({
  text,
  duration = 1200,
  className = "",
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0;
    const totalFrames = Math.max(1, Math.floor(duration / 30));

    const interval = window.setInterval(() => {
      frame++;

      const progress = frame / totalFrames;
      const revealCount = Math.floor(progress * text.length);

      const result = text
        .split("")
        .map((char, index) => {
          if (char === " ") return " ";
          if (index < revealCount) return char;

          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join("");

      setDisplay(result);

      if (frame >= totalFrames) {
        window.clearInterval(interval);
        setDisplay(text);
      }
    }, 30);

    return () => window.clearInterval(interval);
  }, [text, duration]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
