"use client";

import * as m from "framer-motion/m";

/** Entrada discreta quando o bloco aparece na tela. */
export function Revelar({
  children,
  className = "",
  atraso = 0,
}: {
  children: React.ReactNode;
  className?: string;
  atraso?: number;
}) {
  return (
    <m.div
      className={`revelar ${className}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: atraso, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </m.div>
  );
}
