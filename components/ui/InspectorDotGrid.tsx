"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

interface InspectorDotGridProps {
  dotGap?: number;
  baseRadius?: number;
  proximity?: number;
}

/**
 * Quiet React Bits-inspired interactive DotGrid calibrated for HELIOS-01:
 * - Calm #5F6575 coordinate dots at rest (~22% opacity) so focus stays on the right drawer.
 * - Subtle #FF7A2F proximity warming only when the pointer moves inside the left stage.
 * - Static single-frame render under prefers-reduced-motion.
 */
export function InspectorDotGrid({
  dotGap = 24,
  baseRadius = 1.1,
  proximity = 128,
}: InspectorDotGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let smoothedEnergy = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const targetEnergy = pointerRef.current.active && !prefersReducedMotion ? 1 : 0;
      smoothedEnergy += (targetEnergy - smoothedEnergy) * 0.14;

      const cols = Math.floor(width / dotGap);
      const rows = Math.floor(height / dotGap);
      const offsetX = (width - (cols - 1) * dotGap) * 0.5;
      const offsetY = (height - (rows - 1) * dotGap) * 0.5;

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * dotGap;
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * dotGap;

          let influence = 0;
          if (smoothedEnergy > 0.01) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < proximity) {
              const t = 1 - dist / proximity;
              influence = t * t * smoothedEnergy;
            }
          }

          if (influence > 0.01) {
            const red = Math.round(95 + (255 - 95) * influence);
            const green = Math.round(101 + (122 - 101) * influence);
            const blue = Math.round(117 + (47 - 117) * influence);
            const alpha = 0.22 + 0.28 * influence;
            const radius = baseRadius + 0.65 * influence;

            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "rgba(95, 101, 117, 0.22)";
            ctx.beginPath();
            ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const scheduleTick = () => {
      if (prefersReducedMotion) {
        drawFrame();
        return;
      }
      if (rafId !== null) return;
      const tick = () => {
        drawFrame();
        const stillCooling = !pointerRef.current.active && smoothedEnergy > 0.01;
        if (pointerRef.current.active || stillCooling) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.active = inside;

      if (inside || smoothedEnergy > 0.01) {
        scheduleTick();
      }
    };

    const handleWindowBlur = () => {
      pointerRef.current.active = false;
      scheduleTick();
    };

    resize();
    drawFrame();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawFrame();
    });
    resizeObserver.observe(container);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handleWindowBlur);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [baseRadius, dotGap, prefersReducedMotion, proximity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        WebkitMaskImage:
          "radial-gradient(ellipse 82% 82% at 50% 50%, #000 50%, transparent 100%)",
        maskImage:
          "radial-gradient(ellipse 82% 82% at 50% 50%, #000 50%, transparent 100%)",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
