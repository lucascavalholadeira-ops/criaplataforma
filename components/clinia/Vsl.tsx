"use client";

import { useEffect, useRef, useState } from "react";
import { vsl } from "@/lib/clinia";
import { track } from "@/lib/track";

/**
 * VSL vertical (9:16).
 * - Começa sozinha, sem som e em loop (os navegadores só deixam tocar sozinho sem som).
 * - "Toque para ouvir" volta para o começo, liga o som e mostra os controles.
 * - Se o navegador bloquear até o vídeo mudo (ex.: iPhone em economia de bateria), mostra a capa com play.
 */
type Modo = "mudo" | "som" | "capa";

export default function Vsl() {
  const ref = useRef<HTMLVideoElement>(null);
  const [modo, setModo] = useState<Modo>("mudo");
  const metade = useRef(false);
  const fim = useRef(false);

  useEffect(() => {
    if (!vsl.disponivel) return;
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => setModo("capa"));
  }, []);

  function ouvir() {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.muted = false;
    v.loop = false;
    setModo("som");
    track("vsl_play");
    v.play().catch(() => {});
  }

  function progresso() {
    const v = ref.current;
    if (!v || !v.duration || modo !== "som") return;
    if (!metade.current && v.currentTime / v.duration >= 0.5) {
      metade.current = true;
      track("vsl_50");
    }
    if (!fim.current && v.currentTime / v.duration >= 0.95) {
      fim.current = true;
      track("vsl_fim");
    }
  }

  return (
    <div className="relative mx-auto aspect-[9/16] w-full max-w-[380px] overflow-hidden rounded-[32px] bg-noite shadow-[0_40px_80px_-30px_rgba(20,19,15,0.7)] ring-1 ring-black/10">
      {vsl.disponivel && (
        <video
          ref={ref}
          src={vsl.src}
          poster={vsl.poster}
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop={modo === "mudo"}
          playsInline
          preload="auto"
          controls={modo === "som"}
          onTimeUpdate={progresso}
        />
      )}

      {vsl.disponivel && modo === "mudo" && (
        <button
          type="button"
          onClick={ouvir}
          aria-label={`Ouvir o vídeo da ClinIA com som (${vsl.duracao})`}
          className="group absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/55 via-transparent to-transparent p-6"
        >
          <span className="flex items-center gap-2.5 rounded-full bg-[#ffd60a] px-6 py-3.5 text-[17px] font-bold text-black shadow-xl transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
              <path d="M11 5 6 9H2v6h4l5 4V5z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
            </svg>
            Toque para ouvir
          </span>
        </button>
      )}

      {(!vsl.disponivel || modo === "capa") && (
        <button
          type="button"
          onClick={ouvir}
          disabled={!vsl.disponivel}
          aria-label={vsl.disponivel ? `Assistir ao vídeo da ClinIA (${vsl.duracao})` : "Vídeo da ClinIA em breve"}
          className="group absolute inset-0 flex flex-col items-center justify-between p-6 text-left text-creme"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_30%,#3a2d14_0%,#14130f_65%)]" aria-hidden />
          <div className="relative w-full pt-2">
            <div className="text-[13px] font-semibold tracking-wide text-claro-3 uppercase">Terça-feira, 15h</div>
            <div className="mt-2 font-display text-[44px] leading-none font-bold text-[#ffd60a] tabular-nums">R$ 8.400</div>
            <div className="mt-1 text-[15px] text-claro-2">dois implantes do Seu Antônio</div>
          </div>
          <div className="relative w-full">
            <div className="max-w-[86%] rounded-[18px_18px_18px_4px] bg-white px-4 py-3 text-[19px] font-semibold text-black shadow-lg">
              Vou pensar e te aviso
              <span className="mt-1 block text-right text-[11px] font-normal text-[#53a4ff]">visto ✓✓</span>
            </div>
          </div>
          <div className="relative flex w-full flex-col items-center gap-3 pb-2">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-creme text-black shadow-xl transition-transform duration-200 group-hover:scale-105 group-disabled:opacity-70">
              <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor" aria-hidden>
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
            <span className="text-[15px] font-semibold">
              {vsl.disponivel ? `Assista com som · ${vsl.duracao}` : "Vídeo em breve"}
            </span>
          </div>
        </button>
      )}
    </div>
  );
}
