"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { estaLogado } from "@/lib/auth";
import { ligarConversa, mandarAviso } from "@/lib/aviso";

export type EstadoAviso = { ok?: string; erro?: string };

export async function ligarTelegram(): Promise<EstadoAviso> {
  if (!(await estaLogado())) redirect("/admin/login");
  try {
    if (!(await ligarConversa())) return { erro: "Ainda não achei a sua conversa. Abra o robô, toque em Iniciar e tente de novo." };
    await mandarAviso("Pronto. A partir de agora eu te aviso aqui quando alguém responder o quiz da ClinIA.");
  } catch (e) {
    console.error("Falha ao ligar o Telegram:", e instanceof Error ? e.message : "erro");
    return { erro: "O Telegram não respondeu. Confira a chave do robô na Vercel e tente de novo." };
  }
  revalidatePath("/admin/clinia");
  return { ok: "Telegram ligado." };
}

export async function testarAviso(): Promise<EstadoAviso> {
  if (!(await estaLogado())) redirect("/admin/login");
  try {
    if (await mandarAviso("Teste de aviso da ClinIA. Se você leu isto, está funcionando.")) return { ok: "Aviso enviado. Olhe o Telegram." };
  } catch (e) {
    console.error("Falha no teste do Telegram:", e instanceof Error ? e.message : "erro");
  }
  return { erro: "Não consegui enviar. Toque em Ligar de novo para refazer a conexão." };
}
