"use client";

import { useState, useTransition } from "react";
import { salvarDestaques, type Resposta } from "./acoes";
import { classeDoCampo } from "./estilo";

export function FormularioDeDestaques({ noticias }: { noticias: { id: number; titulo: string; destaque: number | null }[] }) {
  const [resposta, setResposta] = useState<Resposta>({});
  const [enviando, iniciar] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        iniciar(async () => setResposta(await salvarDestaques({}, form)));
      }}
      className="mt-7 grid gap-5"
    >
      {["Manchete", "Segunda posição", "Terceira posição"].map((rotulo, i) => (
        <label key={rotulo} className="font-interface text-sm font-bold">
          {rotulo}
          <select name={`destaque-${i + 1}`} defaultValue={noticias.find((n) => n.destaque === i + 1)?.id ?? ""} className={`${classeDoCampo} h-12`}>
            <option value="">A mais recente</option>
            {noticias.map((n) => <option key={n.id} value={n.id}>{n.titulo}</option>)}
          </select>
        </label>
      ))}
      <button type="submit" disabled={enviando} className="botao w-fit disabled:opacity-60">{enviando ? "Salvando..." : "Salvar destaques"}</button>
      {resposta.aviso && (
        <p role={resposta.ok ? "status" : "alert"} className={resposta.ok ? "bg-amarelo px-4 py-3 font-bold text-preto" : "border-l-4 border-[#ff6b6b] pl-3"}>{resposta.aviso}</p>
      )}
    </form>
  );
}
