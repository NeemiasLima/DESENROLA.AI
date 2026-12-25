"use client";

import { useRef, useState, useTransition } from "react";
import { excluir, salvar, type Resposta } from "./acoes";
import type { Opcao } from "./dados";
import { classeDoCampo } from "./estilo";
import type { Campo, Recurso } from "./recursos";

type Props = {
  recurso: Recurso;
  id: string | null;
  valores: Record<string, string>;
  opcoes: Record<string, Opcao[]>;
  times: string[];
  podeExcluir: boolean;
};

const TIPO_DO_INPUT: Partial<Record<Campo["tipo"], string>> = { numero: "number", data: "date", instante: "datetime-local", url: "url" };
const CURTOS = new Set<Campo["tipo"]>(["numero", "data", "instante", "hora", "selecao"]);

/** Formulário gerado da definição do recurso. */
export function Editor({ recurso, id, valores, opcoes, times, podeExcluir }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [resposta, setResposta] = useState<Resposta>({});
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, iniciar] = useTransition();

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    iniciar(async () => {
      const r = await salvar(recurso.id, id, form).catch((erro) => {
        // redirect() também chega como exceção: ela precisa seguir adiante.
        if (typeof erro?.digest === "string") throw erro;
        return { aviso: "Sem resposta do servidor. O que você digitou continua aqui; tente de novo." } as Resposta;
      });
      if (!r) return;
      setResposta(r);
      const primeiro = recurso.campos.find((c) => r.erros?.[c.nome]);
      if (primeiro) ref.current?.querySelector<HTMLElement>(`#campo-${primeiro.nome}`)?.focus();
    });
  }

  return (
    <form ref={ref} onSubmit={enviar} noValidate className="mt-7 grid gap-x-5 gap-y-6 sm:grid-cols-2">
      {recurso.campos.map((c) => (
        <CampoDoEditor key={c.nome} campo={c} valor={valores[c.nome]} opcoes={opcoes[c.nome]} erro={resposta.erros?.[c.nome]} />
      ))}
      {times.length > 0 && (
        <datalist id="times">
          {times.map((t) => <option key={t} value={t} />)}
        </datalist>
      )}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-branco/15 bg-preto py-4 sm:col-span-2">
        <button type="submit" disabled={enviando} className="botao disabled:opacity-60">{enviando ? "Salvando..." : "Salvar"}</button>
        {podeExcluir && !confirmando && (
          <button type="button" onClick={() => setConfirmando(true)} className="botao botao-escuro ml-auto">Excluir</button>
        )}
        {podeExcluir && confirmando && (
          <div role="group" aria-label="Confirmar exclusão" className="ml-auto flex flex-wrap items-center gap-2.5">
            <span className="text-sm">Excluir de vez?</span>
            <button
              type="button"
              autoFocus
              disabled={enviando}
              onClick={() => iniciar(async () => { const r = await excluir(recurso.id, id!); if (r) { setResposta(r); setConfirmando(false); } })}
              className="botao bg-[#d92d20]! text-branco!"
            >
              Excluir
            </button>
            <button type="button" onClick={() => setConfirmando(false)} className="botao botao-escuro">Cancelar</button>
          </div>
        )}
        {resposta.aviso && <p role="alert" className="w-full border-l-4 border-[#ff6b6b] pl-3">{resposta.aviso}</p>}
      </div>
    </form>
  );
}

function CampoDoEditor({ campo, valor, opcoes, erro }: { campo: Campo; valor: string; opcoes?: Opcao[]; erro?: string }) {
  const id = `campo-${campo.nome}`;
  const comum = {
    id,
    name: campo.nome,
    defaultValue: valor,
    "aria-invalid": Boolean(erro),
    "aria-describedby": [campo.ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(" ") || undefined,
  };

  if (campo.tipo === "booleano") {
    return (
      <label className="flex min-h-12 items-center gap-3 font-interface text-sm font-bold sm:col-span-2">
        <input id={id} type="checkbox" name={campo.nome} defaultChecked={valor === "true"} className="size-5 accent-amarelo" />
        {campo.rotulo}
      </label>
    );
  }
  return (
    <div className={CURTOS.has(campo.tipo) ? "" : "sm:col-span-2"}>
      <label htmlFor={id} className="font-interface text-sm font-bold">
        {campo.rotulo}
        {campo.opcional && <span className="font-normal text-cinza"> (opcional)</span>}
      </label>
      {campo.tipo === "area" ? (
        <textarea {...comum} rows={campo.linhas ?? 3} className={`${classeDoCampo} py-3 leading-relaxed`} />
      ) : campo.tipo === "selecao" ? (
        <select {...comum} className={`${classeDoCampo} h-12`}>
          <option value="">{campo.opcional ? "Nenhum" : "Escolha"}</option>
          {opcoes?.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
        </select>
      ) : campo.tipo === "imagem" ? (
        <CampoDeImagem comum={comum} valor={valor} />
      ) : (
        <input
          {...comum}
          type={TIPO_DO_INPUT[campo.tipo] ?? "text"}
          min={campo.tipo === "numero" ? 0 : undefined}
          placeholder={campo.tipo === "hora" ? "19:30" : undefined}
          list={campo.sugerirTimes ? "times" : undefined}
          className={`${classeDoCampo} h-12`}
        />
      )}
      {campo.ajuda && <p id={`${id}-ajuda`} className="mt-1.5 text-sm text-cinza">{campo.ajuda}</p>}
      {erro && <p id={`${id}-erro`} className="mt-1.5 text-sm text-[#ff8f8f]">{erro}</p>}
    </div>
  );
}

function CampoDeImagem({ comum, valor }: { comum: React.ComponentProps<"input">; valor: string }) {
  const [amostra, setAmostra] = useState(valor);
  return (
    <div className="mt-1.5 grid gap-4 sm:grid-cols-[11rem_1fr]">
      <div className="aspect-video bg-grafite">
        {/* eslint-disable-next-line @next/next/no-img-element -- amostra local, antes do envio */}
        {amostra && <img src={amostra} alt="Imagem atual" className="size-full object-cover" />}
      </div>
      <div>
        <input
          type="file"
          name="imagem__arquivo"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-label="Enviar imagem"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            setAmostra(arquivo ? URL.createObjectURL(arquivo) : valor);
          }}
          className="block w-full text-sm file:mr-3 file:min-h-11 file:border-0 file:bg-grafite file:px-4 file:font-bold file:text-branco"
        />
        <p className="mt-1.5 text-sm text-cinza">JPG, PNG, WebP ou AVIF, até 4 MB. Ou use uma imagem que já está no site:</p>
        <input {...comum} type="text" placeholder="/imagens/noticias/foto.webp" className={`${classeDoCampo} h-11`} />
      </div>
    </div>
  );
}
