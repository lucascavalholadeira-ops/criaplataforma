"use client";

import { useActionState } from "react";
import { ligarTelegram, testarAviso, type EstadoAviso } from "./acoes";

const botao = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-[15px] font-bold disabled:opacity-60";

/** Liga o robô do Telegram à conversa do Lucas e testa o aviso. */
export default function AvisoTelegram({ temRobo, ligado, link }: { temRobo: boolean; ligado: boolean; link: string | null }) {
  const [ligar, acaoLigar, ligando] = useActionState<EstadoAviso>(ligarTelegram, {});
  const [teste, acaoTestar, testando] = useActionState<EstadoAviso>(testarAviso, {});
  const recado = teste.erro ?? teste.ok ?? ligar.erro ?? ligar.ok;
  const erro = !!(teste.erro ?? (teste.ok ? undefined : ligar.erro));

  if (!temRobo) {
    return (
      <section className="mt-6 rounded-3xl bg-duvida-bg p-6 text-duvida-forte">
        <h2 className="font-sans text-base font-bold">Aviso no Telegram desligado</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] leading-relaxed">
          <li>No Telegram, abra o @BotFather, mande /newbot e siga as perguntas. Ele te dá uma chave.</li>
          <li>Na Vercel, em Settings → Environment Variables, crie TELEGRAM_BOT_TOKEN com essa chave.</li>
          <li>Publique o site de novo e volte aqui para ligar a sua conversa.</li>
        </ol>
      </section>
    );
  }

  return (
    <section className={`mt-6 rounded-3xl p-6 ${ligado ? "border border-black/8 bg-papel" : "bg-duvida-bg text-duvida-forte"}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-[1_1_300px]">
          <h2 className="font-sans text-base font-bold">{ligado ? "Aviso no Telegram ligado" : "Falta ligar a sua conversa no Telegram"}</h2>
          <p className="mt-1 text-[15px]">
            {ligado
              ? "Cada resposta nova chega no seu Telegram na hora."
              : link
                ? "Abra o robô, toque em Iniciar, volte aqui e toque em Ligar."
                : "O Telegram não reconheceu a chave do robô. Confira TELEGRAM_BOT_TOKEN na Vercel."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ligado ? (
            <form action={acaoTestar}>
              <button type="submit" disabled={testando} className={`${botao} border-2 border-black hover:bg-black/5`}>
                {testando ? "Enviando..." : "Enviar aviso de teste"}
              </button>
            </form>
          ) : (
            link && (
              <a href={link} target="_blank" rel="noopener noreferrer" className={`${botao} border-2 border-black text-black hover:bg-black/5`}>
                1. Abrir o robô
              </a>
            )
          )}
          {link && (
            <form action={acaoLigar}>
              <button type="submit" disabled={ligando} className={`${botao} ${ligado ? "hover:bg-black/5" : "bg-black text-creme hover:bg-[#2a2820]"}`}>
                {ligando ? "Ligando..." : ligado ? "Ligar de novo" : "2. Ligar"}
              </button>
            </form>
          )}
        </div>
      </div>
      {recado && (
        <p role="status" className={`mt-3 text-[15px] font-semibold ${erro ? "text-recusou" : "text-fechou"}`}>
          {recado}
        </p>
      )}
    </section>
  );
}
