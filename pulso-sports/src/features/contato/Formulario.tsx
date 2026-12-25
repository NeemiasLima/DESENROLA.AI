"use client";

import { useRef, useState } from "react";
import { ASSUNTOS, errosPorCampo, esquemaDeContato, type CampoDeContato, type ErrosDeContato } from "./esquema";

type Estado = { fase: "parado" | "enviando" | "enviado" | "falhou"; aviso?: string };

const campo =
  "mt-1.5 block w-full border border-branco/25 bg-preto-2 px-4 text-base outline-none transition-colors focus:border-amarelo aria-[invalid=true]:border-[#ff6b6b]";

export function Formulario() {
  const ref = useRef<HTMLFormElement>(null);
  const [erros, setErros] = useState<ErrosDeContato>({});
  const [estado, setEstado] = useState<Estado>({ fase: "parado" });

  function mostrarErros(novos: ErrosDeContato) {
    setErros(novos);
    const primeiro = Object.keys(novos)[0];
    if (primeiro) ref.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.currentTarget));
    const conferido = esquemaDeContato.safeParse(dados);
    if (!conferido.success) {
      setEstado({ fase: "parado" });
      return mostrarErros(errosPorCampo(conferido.error));
    }
    setErros({});
    if (process.env.NEXT_PUBLIC_PREVIA === "1") {
      return setEstado({ fase: "falhou", aviso: "Tudo preenchido certo. Nesta prévia o envio fica desligado; no site publicado ele funciona." });
    }
    setEstado({ fase: "enviando" });
    try {
      const resposta = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...conferido.data, site: dados.site }),
      });
      const corpo: { erros?: ErrosDeContato; aviso?: string } = await resposta.json().catch(() => ({}));
      if (resposta.ok) {
        ref.current?.reset();
        return setEstado({ fase: "enviado" });
      }
      if (corpo.erros) mostrarErros(corpo.erros);
      setEstado({ fase: "falhou", aviso: corpo.aviso ?? "A mensagem não foi enviada. Tente de novo em alguns minutos." });
    } catch {
      setEstado({ fase: "falhou", aviso: "Sem conexão com o servidor. Sua mensagem continua aqui; tente de novo." });
    }
  }

  if (estado.fase === "enviado") {
    return (
      <div role="status" className="bg-amarelo p-7 text-preto sm:p-10">
        <h2 className="inclinado font-impacto text-4xl uppercase">Mensagem recebida</h2>
        <p className="mt-2 text-lg">A redação vai ler e responder no e-mail que você informou.</p>
        <button type="button" onClick={() => setEstado({ fase: "parado" })} className="botao botao-preto mt-6">Escrever outra</button>
      </div>
    );
  }

  const ligar = (nome: CampoDeContato) => ({
    id: `contato-${nome}`,
    name: nome,
    "aria-invalid": Boolean(erros[nome]),
    "aria-describedby": erros[nome] ? `erro-${nome}` : undefined,
  });

  return (
    <form ref={ref} onSubmit={enviar} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Rotulo nome="nome" texto="Nome" erro={erros.nome}>
          <input {...ligar("nome")} autoComplete="name" className={`${campo} h-12`} />
        </Rotulo>
        <Rotulo nome="email" texto="E-mail" erro={erros.email}>
          <input {...ligar("email")} type="email" autoComplete="email" className={`${campo} h-12`} />
        </Rotulo>
      </div>
      <Rotulo nome="assunto" texto="Assunto" erro={erros.assunto}>
        <select {...ligar("assunto")} defaultValue="" className={`${campo} h-12`}>
          <option value="" disabled>Escolha</option>
          {ASSUNTOS.map((a) => <option key={a}>{a}</option>)}
        </select>
      </Rotulo>
      <Rotulo nome="mensagem" texto="Mensagem" erro={erros.mensagem}>
        <textarea {...ligar("mensagem")} rows={7} className={`${campo} py-3`} />
      </Rotulo>
      {/* Armadilha para robôs: pessoas não veem este campo. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Não preencha <input name="site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="text-sm text-cinza">Usamos seu nome e e-mail só para responder a esta mensagem.</p>
      {estado.aviso && <p role="alert" className="border-l-4 border-[#ff6b6b] pl-3">{estado.aviso}</p>}
      <button type="submit" disabled={estado.fase === "enviando"} className="botao w-full disabled:opacity-60 sm:w-fit">
        {estado.fase === "enviando" ? "Enviando..." : "Enviar mensagem"}
      </button>
    </form>
  );
}

function Rotulo({ nome, texto, erro, children }: { nome: string; texto: string; erro?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`contato-${nome}`} className="font-interface text-sm font-bold">{texto}</label>
      {children}
      {erro && <p id={`erro-${nome}`} className="mt-1.5 text-sm text-[#ff8f8f]">{erro}</p>}
    </div>
  );
}
