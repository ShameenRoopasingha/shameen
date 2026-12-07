"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Terminal } from "lucide-react";

export interface ToastPayload {
  id: number;
  title: string;
  detail?: string;
}

interface ToastSignalProps {
  toast: ToastPayload | null;
}

export function ToastSignal({ toast }: ToastSignalProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-hud)] px-4 py-3 backdrop-blur-[16px] shadow-[inset_0_1px_0_var(--border-specular)]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.12)] text-[var(--signal-online)]">
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-mono text-xs font-medium tracking-wider uppercase text-[var(--ink-primary)]">
                <Terminal
                  className="h-3 w-3 text-[var(--ink-accent)]"
                  strokeWidth={1.5}
                />
                <span>{toast.title}</span>
              </p>
              {toast.detail ? (
                <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--ink-secondary)]">
                  {toast.detail}
                </p>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
