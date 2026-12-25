"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

export function Compartilhar({ titulo }: { titulo: string }) {
  const [estado, setEstado] = useState<"" | "copiado" | "erro">("");

  async function compartilhar() {
    if (navigator.share) {
      await navigator.share({ title: titulo, url: window.location.href }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setEstado("copiado");
    } catch {
      setEstado("erro");
    }
    setTimeout(() => setEstado(""), 3000);
  }

  return (
    <button type="button" onClick={compartilhar} className="botao botao-escuro gap-2">
      {estado === "copiado" ? <Check size={18} aria-hidden /> : <Link2 size={18} aria-hidden />}
      <span aria-live="polite">{estado === "copiado" ? "Link copiado" : estado === "erro" ? "Copie pelo navegador" : "Compartilhar"}</span>
    </button>
  );
}
