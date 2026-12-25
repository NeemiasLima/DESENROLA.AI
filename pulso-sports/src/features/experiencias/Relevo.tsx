"use client";

import type { ComponentProps } from "react";
import { Elo } from "@/components/ui/Elo";

/** Link que inclina de leve atrás do ponteiro. Só com mouse; o toque usa o afundar do CSS. */
export function Relevo({ className = "", ...resto }: ComponentProps<typeof Elo>) {
  return (
    <Elo
      {...resto}
      className={`relevo ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const q = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", String((e.clientX - q.left) / q.width - 0.5));
        e.currentTarget.style.setProperty("--y", String((e.clientY - q.top) / q.height - 0.5));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--x");
        e.currentTarget.style.removeProperty("--y");
      }}
    />
  );
}
