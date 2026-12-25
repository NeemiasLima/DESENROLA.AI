/**
 * Cria um acesso ao painel ou troca a senha de quem já existe.
 * A senha é digitada aqui e vai para o banco só como hash.
 * Uso: npm run admin
 */
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import postgres from "postgres";
import { gerarHash } from "../src/lib/senha";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Defina DATABASE_URL no arquivo .env.local.");
  process.exit(1);
}

let mudo = false;
const saida = new Writable({
  write(parte, _, pronto) {
    if (!mudo) stdout.write(parte);
    pronto();
  },
});
const leitor = createInterface({ input: stdin, output: saida, terminal: stdin.isTTY });
const respostas = leitor[Symbol.asyncIterator]();

async function perguntar(texto: string, escondido = false) {
  stdout.write(texto);
  mudo = escondido;
  const { value } = await respostas.next();
  mudo = false;
  if (escondido) stdout.write("\n");
  return String(value ?? "").trim();
}

async function principal() {
  const nome = await perguntar("Nome: ");
  const email = (await perguntar("E-mail: ")).toLowerCase();
  const papel = (await perguntar("Papel, admin ou editor [admin]: ")) || "admin";
  const senha = await perguntar("Senha (12 caracteres ou mais, não aparece na tela): ", true);
  if (!nome || !/^\S+@\S+\.\S+$/.test(email)) throw new Error("nome ou e-mail inválido.");
  if (papel !== "admin" && papel !== "editor") throw new Error("o papel deve ser admin ou editor.");
  if (senha.length < 12) throw new Error("a senha precisa de pelo menos 12 caracteres.");

  const sql = postgres(url!, { max: 1, prepare: false });
  try {
    const hash = await gerarHash(senha);
    const [u] = await sql`
      insert into usuarios (nome, email, senha_hash, papel) values (${nome}, ${email}, ${hash}, ${papel})
      on conflict (email) do update set nome = excluded.nome, senha_hash = excluded.senha_hash, papel = excluded.papel, ativo = true
      returning id`;
    await sql`delete from sessoes where usuario_id = ${u.id}`;
    console.log(`Acesso pronto para ${email}. Entre em /admin.`);
  } finally {
    await sql.end();
  }
}

principal()
  .catch((e) => {
    console.error("Acesso não criado:", e.message);
    process.exitCode = 1;
  })
  .finally(() => leitor.close());
