import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify<string, Buffer, number, { N: number; r: number; p: number; maxmem: number }, Buffer>(scryptCb);
const CUSTO = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/** Hash com sal próprio. A senha nunca é guardada nem registrada. */
export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const hash = await scrypt(senha.normalize("NFKC"), sal, 32, CUSTO);
  return `scrypt$${sal.toString("base64")}$${hash.toString("base64")}`;
}

export async function conferirSenha(senha: string, guardado: string): Promise<boolean> {
  const [tipo, sal, hash] = guardado.split("$");
  if (tipo !== "scrypt" || !sal || !hash) return false;
  const esperado = Buffer.from(hash, "base64");
  const obtido = await scrypt(senha.normalize("NFKC"), Buffer.from(sal, "base64"), esperado.length, CUSTO);
  return timingSafeEqual(obtido, esperado);
}
