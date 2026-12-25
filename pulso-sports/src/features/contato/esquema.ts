import { z } from "zod";

export const ASSUNTOS = ["Sugestão de pauta", "Correção", "Imprensa", "Parceria", "Outro assunto"] as const;

/** A mesma regra vale no navegador e no servidor. */
export const esquemaDeContato = z.object({
  nome: z.string().trim().min(2, "Escreva seu nome.").max(100, "Use até 100 caracteres."),
  email: z.email("Confira o e-mail: falta algo como nome@exemplo.com.").max(200, "Use até 200 caracteres."),
  assunto: z.enum(ASSUNTOS, "Escolha um assunto."),
  mensagem: z.string().trim().min(10, "Escreva pelo menos 10 caracteres.").max(4000, "Use até 4.000 caracteres."),
});

export type CampoDeContato = keyof z.infer<typeof esquemaDeContato>;
export type ErrosDeContato = Partial<Record<CampoDeContato, string>>;

export function errosPorCampo(erro: z.ZodError): ErrosDeContato {
  const erros: ErrosDeContato = {};
  for (const i of erro.issues) erros[i.path[0] as CampoDeContato] ??= i.message;
  return erros;
}
