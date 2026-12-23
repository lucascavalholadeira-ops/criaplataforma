"use client";

import type { ReactNode } from "react";
import { abrirQuiz } from "./QuizContato";

/** Abre o quiz com cara de link de texto (rodapé). */
export default function LinkQuiz({ local, children, className = "" }: { local: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => abrirQuiz(local)} className={`cursor-pointer ${className}`}>
      {children}
    </button>
  );
}
