"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface TelemetryCardProps {
  children: ReactNode;
  className?: string;
  onInspect?: () => void;
  inspectLabel?: string;
}

export function TelemetryCard({
  children,
  className = "",
  onInspect,
  inspectLabel,
}: TelemetryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = cardRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    pendingCoordsRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const coords = pendingCoordsRef.current;
        if (!coords || !cardRef.current) return;
        cardRef.current.style.setProperty("--mouse-x", `${coords.x}px`);
        cardRef.current.style.setProperty("--mouse-y", `${coords.y}px`);
      });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onInspect) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onInspect();
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onClick={onInspect}
      onKeyDown={handleKeyDown}
      role={onInspect ? "button" : undefined}
      tabIndex={onInspect ? 0 : undefined}
      aria-label={onInspect ? inspectLabel : undefined}
      className={`telemetry-card overflow-hidden ${
        onInspect ? "cursor-pointer text-left" : ""
      } ${className}`.trim()}
    >
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}
