"use client";

import { useEffect, useState } from "react";

// Conversa de exemplo (inventada) que se monta sozinha, em loop: pergunta às 22h17 → IA responde → consulta marcada.
const passos = [
  { de: "paciente", texto: "Oi! Vocês têm horário pra avaliação essa semana?", hora: "22:17" },
  { de: "digitando" },
  { de: "ia", texto: "Oi, Joana! O Dr. Vitor tem quinta às 9h ou sexta às 15h. Qual fica melhor pra você?", hora: "22:17" },
  { de: "paciente", texto: "Sexta às 15h!", hora: "22:18" },
  { de: "digitando" },
  { de: "ia", texto: "Marcado! Sexta, 15h, com o Dr. Vitor. Te mando um lembrete na véspera.", hora: "22:18" },
] as const;

export default function ChatDemo() {
  const [n, setN] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(passos.length + 1);
      return;
    }
    const t = setInterval(() => setN((v) => (v > passos.length + 2 ? 1 : v + 1)), 1500);
    return () => clearInterval(t);
  }, []);

  const visiveis = passos.slice(0, Math.min(n, passos.length)).filter((p, i, arr) => p.de !== "digitando" || i === arr.length - 1);
  const marcada = n > passos.length;

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div className="elu-flutua overflow-hidden rounded-[28px] border border-white/10 bg-[#0b2733] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3 bg-[#082029] px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-extrabold text-[#1f8f9a]">BS</span>
          <div className="min-w-0 flex-1 text-left">
            <div className="text-[15px] font-bold text-white">Clínica Bem Sorrir</div>
            <div className="flex items-center gap-1.5 text-xs text-white/60"><span className="h-2 w-2 rounded-full bg-[#2fd08a]" />online agora</div>
          </div>
          <span className="rounded-full border border-[#2fb8b8]/40 bg-[#2fb8b8]/10 px-3 py-1 text-xs font-bold text-[#7fe0e0]">Secretária IA</span>
        </div>
        <div className="flex min-h-[330px] flex-col gap-3 bg-[#eef5f6] px-4 py-5">
          {visiveis.map((p, i) =>
            p.de === "digitando" ? (
              <div key={`d${i}`} className="elu-msg ml-auto flex gap-1 rounded-2xl bg-[#d6f1f1] px-4 py-3" aria-hidden>
                <span className="elu-ponto h-2 w-2 rounded-full bg-[#1f8f9a]" />
                <span className="elu-ponto h-2 w-2 rounded-full bg-[#1f8f9a] [animation-delay:.15s]" />
                <span className="elu-ponto h-2 w-2 rounded-full bg-[#1f8f9a] [animation-delay:.3s]" />
              </div>
            ) : (
              <div
                key={`m${i}`}
                className={`elu-msg max-w-[85%] rounded-2xl px-4 py-2.5 text-left text-[14.5px] leading-snug shadow-sm ${p.de === "ia" ? "ml-auto rounded-br-md bg-gradient-to-br from-[#1f8f9a] to-[#3a7fd0] text-white" : "rounded-bl-md bg-white text-[#0b1d26]"}`}
              >
                {p.texto}
                <span className={`mt-1 block text-right text-[11px] ${p.de === "ia" ? "text-white/70" : "text-[#6b7d85]"}`}>{p.hora}</span>
              </div>
            ),
          )}
        </div>
      </div>
      <div
        className={`absolute -bottom-6 -left-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#0b1d26] shadow-[0_20px_40px_-16px_rgba(0,0,0,0.5)] transition-all duration-500 sm:-left-10 ${marcada ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
        aria-hidden={!marcada}
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#2fd08a] text-white">✓</span>
        Consulta marcada na agenda
      </div>
    </div>
  );
}
