"use client";

import { MotionConfig } from "motion/react";

import type { ReactNode } from "react";
import { useQuieto } from "@/lib/movimiento";

/** Toda la web anima o no según la preferencia (sistema o interruptor). */
export function Movimiento({ children }: { children: ReactNode }) {
  const quieto = useQuieto();
  return <MotionConfig reducedMotion={quieto ? "always" : "never"}>{children}</MotionConfig>;
}
