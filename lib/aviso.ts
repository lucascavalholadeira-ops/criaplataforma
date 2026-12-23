import "server-only";
import { createHmac } from "node:crypto";
import { conectar } from "./banco";
import { chamarPrimeiro, mascaraCelular, perguntas, type RespostaQuiz } from "./quiz";
import { site } from "./site";

/** Aviso no Telegram. A chave do robô fica em TELEGRAM_BOT_TOKEN; a conversa é ligada pelo /admin/clinia. */
const CHAVE_CONVERSA = "clinia:telegram:conversa";

export const temRobo = () => !!process.env.TELEGRAM_BOT_TOKEN;

/** Código que só quem está logado no admin vê: sem ele, ninguém liga a própria conversa aos avisos. */
const codigo = () =>
  createHmac("sha256", `${process.env.ADMIN_PASSWORD}:${process.env.TELEGRAM_BOT_TOKEN}`).update("clinia-telegram").digest("hex").slice(0, 24);

async function telegram<T>(metodo: string, corpo: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${metodo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  const j = (await r.json()) as { ok: boolean; result: T; description?: string };
  if (!j.ok) throw new Error(`Telegram ${metodo}: ${j.description ?? r.status}`);
  return j.result;
}

export async function conversaLigada() {
  const redis = conectar();
  if (!redis || !temRobo()) return null;
  const id = await redis.get<number | string>(CHAVE_CONVERSA);
  return id === null ? null : String(id);
}

/** Link que abre o robô já com o código; a pessoa só toca em Iniciar. */
export async function linkDoRobo() {
  const eu = await telegram<{ username: string }>("getMe");
  return `https://t.me/${eu.username}?start=${codigo()}`;
}

/** Procura a conversa que mandou o código certo e guarda. Devolve false se ainda não chegou. */
export async function ligarConversa() {
  const redis = conectar();
  if (!redis) return false;
  type Novidade = { message?: { text?: string; chat: { id: number } } };
  const novidades = await telegram<Novidade[]>("getUpdates", { allowed_updates: ["message"] });
  const achada = novidades.reverse().find((n) => n.message?.text === `/start ${codigo()}`);
  if (!achada?.message) return false;
  await redis.set(CHAVE_CONVERSA, String(achada.message.chat.id));
  return true;
}

export async function mandarAviso(texto: string, botoes: { text: string; url: string }[] = []) {
  const conversa = await conversaLigada();
  if (!conversa) return false;
  await telegram("sendMessage", {
    chat_id: conversa,
    text: texto,
    link_preview_options: { is_disabled: true },
    ...(botoes.length ? { reply_markup: { inline_keyboard: botoes.map((b) => [b]) } } : {}),
  });
  return true;
}

export function avisarResposta(r: RespostaQuiz) {
  const linhas = [
    chamarPrimeiro(r) ? "🔥 Resposta nova na ClinIA (chamar primeiro)" : "Resposta nova na ClinIA",
    "",
    `${r.nome}, ${r.clinica}`,
    mascaraCelular(r.whatsapp),
    "",
    ...perguntas.map((p) => `${p.rotulo}: ${r[p.id]}`),
  ];
  return mandarAviso(linhas.join("\n"), [
    { text: "Chamar no WhatsApp", url: `https://wa.me/55${r.whatsapp}` },
    { text: "Ver a lista", url: `${site.dominio}/admin/clinia` },
  ]);
}
