"use client";

import { MotionConfig, motion } from "framer-motion";
import type { ReactNode } from "react";

const AEROSPACE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeliosMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface TelemetryRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function TelemetryReveal({
  children,
  delay = 0,
  className = "",
}: TelemetryRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.52, delay, ease: AEROSPACE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
