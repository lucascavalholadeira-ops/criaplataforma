import "server-only";
import { createHash } from "node:crypto";
import { conectar } from "./banco";
import type { DadosQuiz, RespostaQuiz } from "./quiz";

const CHAVE = "clinia:quiz";
const LIMITE = 5;
const JANELA_SEGUNDOS = 10 * 60;

function banco() {
  const redis = conectar();
  if (!redis) throw new Error("Banco de dados não configurado");
  return redis;
}

/** No máximo 5 envios a cada 10 minutos por conexão, para ninguém encher a lista (e o Telegram) de lixo. */
export async function passouDoLimite(ip: string) {
  const chave = `${CHAVE}:limite:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
  const redis = banco();
  const [n] = await redis.multi().incr(chave).expire(chave, JANELA_SEGUNDOS, "NX").exec<[number, number]>();
  return n > LIMITE;
}

export async function salvarResposta(dados: DadosQuiz): Promise<RespostaQuiz> {
  const completa: RespostaQuiz = { id: crypto.randomUUID(), data: new Date().toISOString(), ...dados };
  await banco().lpush(CHAVE, JSON.stringify(completa));
  return completa;
}

/** Das mais novas para as mais antigas. */
export async function listarRespostas(): Promise<RespostaQuiz[]> {
  const redis = conectar();
  if (!redis) return [];
  const itens = await redis.lrange<RespostaQuiz | string>(CHAVE, 0, -1);
  return itens.map((i) => (typeof i === "string" ? (JSON.parse(i) as RespostaQuiz) : i));
}
