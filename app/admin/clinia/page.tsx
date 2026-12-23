import { redirect } from "next/navigation";
import { IconeWhatsapp } from "@/components/icones";
import { estaLogado } from "@/lib/auth";
import { conversaLigada, linkDoRobo, temRobo } from "@/lib/aviso";
import { bancoConfigurado } from "@/lib/leads";
import { chamarPrimeiro, mascaraCelular, perguntas } from "@/lib/quiz";
import { listarRespostas } from "@/lib/quiz-banco";
import Topo from "../Topo";
import AvisoTelegram from "./AvisoTelegram";

export const dynamic = "force-dynamic";

const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function AdminClinia() {
  if (!(await estaLogado())) redirect("/admin/login");

  const [respostas, conversa, link] = await Promise.all([
    listarRespostas(),
    conversaLigada(),
    temRobo() ? linkDoRobo().catch(() => null) : null,
  ]);
  const primeiros = respostas.filter(chamarPrimeiro).length;

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-6 sm:py-12">
      <Topo aba="clinia" />

      <h1 className="mt-8 text-[clamp(32px,4vw,44px)] leading-none font-bold">ClinIA</h1>
      <p className="mt-2 text-texto-2">Quem respondeu o quiz do site, das mais novas para as mais antigas.</p>

      {!bancoConfigurado() && (
        <p className="mt-6 rounded-3xl bg-duvida-bg p-6 font-bold text-duvida-forte">Banco de dados não conectado. As respostas não estão sendo salvas.</p>
      )}
      <AvisoTelegram temRobo={temRobo()} ligado={!!conversa} link={link} />

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="rounded-3xl bg-black px-6 py-5 text-creme">
          <div className="text-sm text-claro-2">Total de respostas</div>
          <div className="font-display text-[36px] leading-tight font-bold tabular-nums">{respostas.length}</div>
        </div>
        <div className="rounded-3xl bg-fechou-bg px-6 py-5 text-fechou-forte">
          <div className="text-sm">10 ou mais pedidos por semana</div>
          <div className="font-display text-[36px] leading-tight font-bold tabular-nums">{primeiros}</div>
        </div>
      </div>

      {respostas.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-black/8 bg-papel p-8 text-center text-texto-2">
          Nenhuma resposta ainda. Quando alguém responder o quiz, aparece aqui.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {respostas.map((r) => {
            const primeiro = chamarPrimeiro(r);
            return (
              <li key={r.id} className={`rounded-3xl bg-papel p-5 sm:p-6 ${primeiro ? "border-2 border-fechou-ponto" : "border border-black/8"}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-[1_1_260px]">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-suave">
                      <time dateTime={r.data} className="tabular-nums">{dataHora.format(new Date(r.data))}</time>
                      {primeiro && <span className="rounded-full bg-fechou-bg px-3 py-0.5 font-bold text-fechou">Chamar primeiro</span>}
                    </div>
                    <h2 className="mt-1.5 text-[22px] leading-tight font-bold break-words">{r.nome}</h2>
                    <p className="text-texto-2 break-words">{r.clinica}</p>
                  </div>
                  <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:items-end">
                    <a
                      href={`https://wa.me/55${r.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-black px-5 text-[15px] font-bold text-creme hover:bg-[#2a2820]"
                    >
                      <IconeWhatsapp className="h-[18px] w-[18px]" /> Chamar no WhatsApp
                    </a>
                    <span className="text-center text-sm font-semibold tabular-nums">{mascaraCelular(r.whatsapp)}</span>
                  </div>
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-black/8 pt-4 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
                  {perguntas.map((p) => (
                    <div key={p.id}>
                      <dt className="text-sm text-suave">{p.rotulo}</dt>
                      <dd className={`font-semibold ${p.id === "pedidos" && primeiro ? "text-fechou" : ""}`}>{r[p.id]}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
