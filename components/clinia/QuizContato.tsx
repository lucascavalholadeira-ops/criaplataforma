"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { celularValido, digitosCelular, mascaraCelular, perguntas, textosQuiz as t, type PerguntaId } from "@/lib/quiz";
import { track } from "@/lib/track";
import { LogoClinia } from "../Logo";
import { IconeCheck, IconeFechar, IconeSeta } from "../icones";

const EVENTO = "clinia:abrir-quiz";
const TOTAL = perguntas.length + 1;

export const abrirQuiz = (local: string) => window.dispatchEvent(new CustomEvent(EVENTO, { detail: local }));

type Campo = "nome" | "clinica" | "whatsapp";

/** Janela por cima da página no computador, tela cheia no celular. */
export default function QuizContato() {
  const janela = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const isca = useRef<HTMLInputElement>(null);
  const local = useRef("");
  const [aberto, setAberto] = useState(false);
  const [passo, setPasso] = useState(0);
  const [respostas, setRespostas] = useState<Partial<Record<PerguntaId, string>>>({});
  const [tocada, setTocada] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<Campo, string>>({ nome: "", clinica: "", whatsapp: "" });
  const [erros, setErros] = useState<Partial<Record<Campo | "envio", string>>>({});
  const [envio, setEnvio] = useState<"parado" | "enviando" | "feito">("parado");

  useEffect(() => {
    const abrir = (e: Event) => {
      local.current = (e as CustomEvent<string>).detail;
      if (!janela.current?.open) janela.current?.showModal();
      setAberto(true);
      // Vídeo com som não fica falando por cima do quiz.
      document.querySelectorAll("video").forEach((v) => !v.muted && v.pause());
      track("quiz_contato_aberto", { local: local.current });
    };
    window.addEventListener(EVENTO, abrir);
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  useEffect(() => {
    if (aberto) titulo.current?.focus();
  }, [aberto, passo, envio]);

  const feito = envio === "feito";
  const pergunta = perguntas[passo];
  const progresso = feito ? 100 : ((passo + 1) / TOTAL) * 100;

  function responder(id: PerguntaId, opcao: string) {
    setTocada(opcao);
    setRespostas((r) => ({ ...r, [id]: opcao }));
    window.setTimeout(() => {
      setTocada(null);
      setPasso(passo + 1);
    }, 180);
  }

  function preencher(campo: Campo, valor: string) {
    setCampos((c) => ({ ...c, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (envio !== "parado") return;
    const novos: typeof erros = {};
    if (campos.nome.trim().length < 2) novos.nome = t.erroNome;
    if (campos.clinica.trim().length < 2) novos.clinica = t.erroClinica;
    if (!celularValido(campos.whatsapp)) novos.whatsapp = t.erroWhatsapp;
    setErros(novos);
    const primeiro = (["nome", "clinica", "whatsapp"] as const).find((c) => novos[c]);
    if (primeiro) {
      document.getElementById(`quiz-contato-${primeiro}`)?.focus();
      return;
    }

    setEnvio("enviando");
    let status = 0;
    try {
      const r = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...respostas, ...campos, whatsapp: digitosCelular(campos.whatsapp), site: isca.current?.value }),
      });
      status = r.status;
    } catch {}
    if (status === 200) {
      setEnvio("feito");
      track("quiz_contato_enviado", { local: local.current, tipo: respostas.tipo, pedidos: respostas.pedidos });
    } else {
      setEnvio("parado");
      setErros({ envio: status === 429 ? t.erroLimite : t.erroEnvio });
    }
  }

  const campo = (nome: Campo, rotulo: string, extra: React.ComponentProps<"input">) => (
    <div>
      <label htmlFor={`quiz-contato-${nome}`} className="text-[15px] font-semibold">
        {rotulo}
      </label>
      <input
        id={`quiz-contato-${nome}`}
        name={nome}
        required
        value={campos[nome]}
        onChange={(e) => preencher(nome, nome === "whatsapp" ? mascaraCelular(e.target.value) : e.target.value)}
        aria-invalid={!!erros[nome]}
        aria-describedby={erros[nome] ? `quiz-contato-${nome}-erro` : undefined}
        className={`mt-1.5 h-14 w-full rounded-xl border bg-white px-4 text-base focus:border-black focus:outline-none ${erros[nome] ? "border-recusou" : "border-black/15"}`}
        {...extra}
      />
      {erros[nome] && (
        <p id={`quiz-contato-${nome}-erro`} className="mt-1.5 text-sm font-semibold text-recusou">
          {erros[nome]}
        </p>
      )}
    </div>
  );

  return (
    <dialog
      ref={janela}
      aria-labelledby="quiz-contato-titulo"
      onClose={() => setAberto(false)}
      onMouseDown={(e) => e.target === e.currentTarget && janela.current?.close()}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-papel p-0 text-black backdrop:bg-black/70 sm:m-auto sm:h-fit sm:max-h-[92dvh] sm:max-w-[520px] sm:rounded-4xl sm:shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]"
    >
      <div className="flex min-h-full flex-col px-5 pt-4 pb-8 sm:px-8 sm:pt-6">
        <div className="flex items-center justify-between">
          <LogoClinia />
          <button
            type="button"
            onClick={() => janela.current?.close()}
            aria-label="Fechar"
            className="-mr-2 grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-black/5"
          >
            <IconeFechar />
          </button>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-between text-sm font-semibold text-suave">
          <span>{feito ? "Pronto" : `Pergunta ${passo + 1} de ${TOTAL}`}</span>
          {passo > 0 && !feito && (
            <button
              type="button"
              disabled={envio === "enviando"}
              onClick={() => setPasso(passo - 1)}
              className="-mr-2 inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 text-[15px] font-bold text-black hover:bg-black/5"
            >
              <IconeSeta className="h-4 w-4 rotate-180" /> Voltar
            </button>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Progresso"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={feito ? TOTAL : passo + 1}
          className="h-1.5 shrink-0 overflow-hidden rounded-full bg-creme-3"
        >
          <div className="h-full rounded-full bg-black transition-[width] duration-300" style={{ width: `${progresso}%` }} />
        </div>

        {feito ? (
          <div className="surgir flex flex-1 flex-col items-center justify-center py-12 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-fechou-bg text-fechou">
              <IconeCheck className="h-8 w-8" />
            </span>
            <h2 id="quiz-contato-titulo" ref={titulo} tabIndex={-1} className="mt-6 text-[30px] leading-[1.1] font-bold outline-none">
              {t.obrigadoTitulo}
            </h2>
            <p className="mt-3 max-w-[380px] text-lg leading-[1.5] text-texto-2">{t.obrigadoTexto}</p>
          </div>
        ) : pergunta ? (
          <div key={passo} className="surgir pt-7">
            <h2 id="quiz-contato-titulo" ref={titulo} tabIndex={-1} className="text-[28px] leading-[1.12] font-bold outline-none">
              {pergunta.pergunta}
            </h2>
            <div className="mt-6 flex flex-col gap-3">
              {pergunta.opcoes.map((opcao) => {
                const marcada = tocada ? tocada === opcao : respostas[pergunta.id] === opcao;
                return (
                  <button
                    key={opcao}
                    type="button"
                    disabled={tocada !== null}
                    aria-pressed={marcada}
                    onClick={() => responder(pergunta.id, opcao)}
                    className={`flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-left text-[17px] leading-snug font-semibold transition-colors ${marcada ? "border-black bg-black text-creme" : "border-black/10 bg-creme hover:border-black"}`}
                  >
                    {opcao}
                    <IconeSeta className="h-4 w-4 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate className="surgir flex flex-col gap-4 pt-7">
            <h2 id="quiz-contato-titulo" ref={titulo} tabIndex={-1} className="text-[28px] leading-[1.12] font-bold outline-none">
              {t.contato}
            </h2>
            {campo("nome", t.nome, { type: "text", autoComplete: "name", maxLength: 80 })}
            {campo("clinica", t.clinica, { type: "text", autoComplete: "organization", maxLength: 100 })}
            {campo("whatsapp", t.whatsapp, { type: "tel", inputMode: "numeric", autoComplete: "tel-national", placeholder: t.whatsappExemplo })}
            {/* Campo invisível contra robôs: pessoas não preenchem. */}
            <input ref={isca} type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            {erros.envio && (
              <p role="alert" className="rounded-xl bg-recusou-bg px-4 py-3 text-[15px] font-semibold text-recusou-forte">
                {erros.envio}
              </p>
            )}
            <button
              type="submit"
              disabled={envio === "enviando"}
              className="mt-1 min-h-14 cursor-pointer rounded-full bg-black px-6 text-[17px] font-bold text-creme transition-colors hover:bg-[#2a2820] disabled:opacity-60"
            >
              {envio === "enviando" ? t.enviando : t.enviar}
            </button>
            <p className="text-center text-sm text-suave">{t.uso}</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
