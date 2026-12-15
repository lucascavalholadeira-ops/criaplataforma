"use client";

import { useRef, useState } from "react";
import { vsl } from "@/lib/clinia";
import { track } from "@/lib/track";

/** VSL vertical (9:16). Só carrega o vídeo quando a pessoa toca no play. */
export default function Vsl() {
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const metade = useRef(false);
  const fim = useRef(false);

  function play() {
    if (!vsl.disponivel) return;
    setTocando(true);
    track("vsl_play");
    requestAnimationFrame(() => ref.current?.play());
  }

  function progresso() {
    const v = ref.current;
    if (!v || !v.duration) return;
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
      {tocando ? (
        <video
          ref={ref}
          src={vsl.src}
          className="h-full w-full object-cover"
          controls
          playsInline
          preload="auto"
          onTimeUpdate={progresso}
        />
      ) : (
        <button
          type="button"
          onClick={play}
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
