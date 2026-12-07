"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const TELEMETRY_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/._-";

interface DecryptedTextProps {
  text: string;
  className?: string;
}

/**
 * Quiet React Bits-inspired DecryptedText reveal for subtle telemetry labels.
 * Resolves left-to-right on mount/text change and renders statically when reduced motion is preferred.
 */
export function DecryptedText({ text, className = "" }: DecryptedTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const [rendered, setRendered] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let frame = 0;
    const totalFrames = Math.max(8, Math.min(18, text.length));

    const interval = window.setInterval(() => {
      frame += 1;
      const revealedCount = Math.floor((frame / totalFrames) * text.length);

      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " " || idx < revealedCount) {
            return char;
          }
          const glyphIndex = (idx * 7 + frame * 3) % TELEMETRY_GLYPHS.length;
          return TELEMETRY_GLYPHS[glyphIndex];
        })
        .join("");

      setRendered(next);

      if (frame >= totalFrames) {
        window.clearInterval(interval);
        setRendered(text);
      }
    }, 26);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, text]);

  return <span className={className}>{prefersReducedMotion ? text : rendered}</span>;
}
