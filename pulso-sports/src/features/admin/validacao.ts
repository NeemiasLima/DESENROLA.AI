import { z } from "zod";
import type { Campo, Recurso } from "./recursos";

const vazioViraNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

function regra(campo: Campo): z.ZodType {
  const obrigatorio = `Preencha: ${campo.rotulo.toLowerCase()}.`;
  const texto = (max: number) => z.string(obrigatorio).trim().min(1, obrigatorio).max(max, `Use até ${max} caracteres.`);
  switch (campo.tipo) {
    case "area":
      return texto(30_000).transform((t) => t.replace(/\r\n/g, "\n"));
    case "numero":
      return z.coerce.number("Use um número inteiro.").int("Use um número inteiro.").min(0, "Use zero ou mais.").max(100_000, "Número alto demais.");
    case "data":
      return z.iso.date("Escolha uma data.");
    case "instante":
      return z.string(obrigatorio).regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Escolha data e hora.").transform((v) => new Date(`${v}:00-03:00`));
    case "hora":
      return z.string(obrigatorio).regex(/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/, "Use o formato 19:30.");
    case "selecao":
      return texto(200);
    case "imagem":
      return z.string(obrigatorio).regex(/^\/(imagens|midia)\/[\w./-]+$/, "Envie uma imagem ou use um caminho do site, como /imagens/foto.webp.");
    case "url":
      return z.url({ protocol: /^https?$/, error: "Use um endereço completo, começando com https://." }).max(1000);
    case "slug":
      return z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use só letras minúsculas, números e hífen.").max(120);
    default:
      return texto(300);
  }
}

/** Lê o formulário de um recurso. Só passam os campos da definição. */
export function lerFormulario(recurso: Recurso, form: FormData, opcoes: Record<string, string[]>) {
  const valores: Record<string, unknown> = {};
  const erros: Record<string, string> = {};
  for (const campo of recurso.campos) {
    if (campo.tipo === "booleano") {
      valores[campo.nome] = form.get(campo.nome) === "on";
      continue;
    }
    const bruto = vazioViraNull(form.get(campo.nome));
    if (bruto === null && campo.opcional) {
      valores[campo.nome] = campo.tipo === "area" || campo.nome === "credito_texto" || campo.nome === "credito_url" || campo.nome === "programa" ? "" : null;
      continue;
    }
    const resultado = regra(campo).safeParse(bruto ?? undefined);
    if (!resultado.success) {
      erros[campo.nome] = resultado.error.issues[0].message;
      continue;
    }
    if (campo.tipo === "selecao" && !opcoes[campo.nome]?.includes(String(resultado.data))) {
      erros[campo.nome] = "Escolha uma opção da lista.";
      continue;
    }
    valores[campo.nome] = resultado.data;
  }
  return { valores, erros };
}
