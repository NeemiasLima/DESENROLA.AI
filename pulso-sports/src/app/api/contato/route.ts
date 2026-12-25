import { errosPorCampo, esquemaDeContato } from "@/features/contato/esquema";
import { sql } from "@/lib/banco";
import { origemDoPedido, passouDoLimite } from "@/lib/limite";

const responder = (status: number, corpo: object) => Response.json(corpo, { status });

export async function POST(pedido: Request) {
  if (Number(pedido.headers.get("content-length") ?? 0) > 20_000) return responder(413, { aviso: "Mensagem grande demais." });
  const dados = await pedido.json().catch(() => null);
  if (!dados || typeof dados !== "object") return responder(400, { aviso: "Não foi possível ler a mensagem." });
  // Só robôs preenchem o campo escondido: respondemos como se tivesse dado certo.
  if ("site" in dados && dados.site) return responder(200, { ok: true });

  const conferido = esquemaDeContato.safeParse(dados);
  if (!conferido.success) return responder(422, { erros: errosPorCampo(conferido.error) });
  if (!sql) {
    return responder(503, { aviso: "O recebimento de mensagens ainda não foi ligado neste site. Sua mensagem não foi enviada." });
  }
  try {
    if (await passouDoLimite(`contato:${await origemDoPedido()}`, 5, 60)) {
      return responder(429, { aviso: "Você enviou várias mensagens em pouco tempo. Tente de novo em uma hora." });
    }
    const { nome, email, assunto, mensagem } = conferido.data;
    await sql`insert into mensagens (nome, email, assunto, mensagem) values (${nome}, ${email}, ${assunto}, ${mensagem})`;
    return responder(201, { ok: true });
  } catch (e) {
    console.error("Falha ao guardar mensagem de contato", (e as { code?: string }).code ?? "");
    return responder(500, { aviso: "A mensagem não foi enviada. Tente de novo em alguns minutos." });
  }
}
