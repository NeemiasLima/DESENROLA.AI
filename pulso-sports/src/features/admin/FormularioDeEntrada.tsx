"use client";

import { useActionState } from "react";
import { entrar } from "./acoes";
import { classeDoCampo } from "./estilo";

export function FormularioDeEntrada() {
  const [resposta, acao, enviando] = useActionState(entrar, {});
  return (
    <form action={acao} className="mt-6 grid gap-5">
      <label className="font-interface text-sm font-bold">
        E-mail
        <input name="email" type="email" autoComplete="username" required className={`${classeDoCampo} h-12`} />
      </label>
      <label className="font-interface text-sm font-bold">
        Senha
        <input name="senha" type="password" autoComplete="current-password" required className={`${classeDoCampo} h-12`} />
      </label>
      {resposta.aviso && <p role="alert" className="border-l-4 border-[#ff6b6b] pl-3">{resposta.aviso}</p>}
      <button type="submit" disabled={enviando} className="botao disabled:opacity-60">{enviando ? "Entrando..." : "Entrar"}</button>
    </form>
  );
}
