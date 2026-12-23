import { after, NextResponse } from "next/server";
import { avisarResposta } from "@/lib/aviso";
import { lerDadosQuiz } from "@/lib/quiz";
import { passouDoLimite, salvarResposta } from "@/lib/quiz-banco";

/** Só recebe respostas. Não existe leitura por aqui: a lista fica em /admin/clinia, com senha. */
export async function POST(req: Request) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    corpo = null;
  }
  if (!corpo || typeof corpo !== "object") return NextResponse.json({ ok: false }, { status: 400 });

  // Campo invisível preenchido = robô. Responde ok e não salva.
  if ((corpo as Record<string, unknown>).site) return NextResponse.json({ ok: true });

  const dados = lerDadosQuiz(corpo as Record<string, unknown>);
  if (!dados) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "sem-ip";
    if (await passouDoLimite(ip)) return NextResponse.json({ ok: false }, { status: 429 });
    const resposta = await salvarResposta(dados);
    // O aviso sai depois da resposta: se o Telegram falhar, a pessoa já está salva na lista.
    after(() => avisarResposta(resposta).catch((e) => console.error("Falha no aviso do Telegram:", e instanceof Error ? e.message : "erro")));
  } catch (e) {
    console.error("Falha ao salvar o quiz", e);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
