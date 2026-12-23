"use client";

import type { ReactNode } from "react";
import { classesBotao, type EstiloBotao } from "../ui";
import { abrirQuiz } from "./QuizContato";

/** Botão que abre o quiz de contato. `local` diz de onde veio o toque nas métricas. */
export default function BotaoQuiz({
  local,
  children,
  variante = "preto",
  tamanho = "lg",
  className = "",
}: EstiloBotao & { local: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => abrirQuiz(local)} className={`cursor-pointer ${classesBotao(variante, tamanho, className)}`}>
      {children}
    </button>
  );
}
