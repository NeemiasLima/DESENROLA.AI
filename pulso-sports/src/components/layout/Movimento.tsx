"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";

/** Carrega só o necessário do Framer Motion e respeita "menos movimento". */
export function Movimento({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
