import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { sair } from "./acoes";

const abas = [
  { id: "clinia", nome: "ClinIA", href: "/admin/clinia" },
  { id: "materiais", nome: "Materiais", href: "/admin" },
] as const;

/** Topo do admin: logo, ações da página, Sair e as abas. */
export default function Topo({ aba, children }: { aba: (typeof abas)[number]["id"]; children?: ReactNode }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          {children}
          <form action={sair}>
            <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 text-[15px] font-bold hover:bg-black/5">
              Sair
            </button>
          </form>
        </div>
      </div>
      <nav aria-label="Listas" className="mt-8 inline-flex gap-1 rounded-full bg-creme-2 p-1.5">
        {abas.map((a) => (
          <Link
            key={a.id}
            href={a.href}
            aria-current={a.id === aba ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-bold ${a.id === aba ? "bg-black text-creme" : "hover:bg-black/5"}`}
          >
            {a.nome}
          </Link>
        ))}
      </nav>
    </>
  );
}
