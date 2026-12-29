"use client";

import Link from "next/link";
import { useState } from "react";
import { navegacao } from "@/lib/navegacao";
import { linkWhatsapp } from "@/lib/site";
import { mensagens } from "@/lib/elunia";
import { track } from "@/lib/track";
import { LogoElunia } from "./Logo";
import { IconeFechar, IconeMenu, IconeWhatsapp } from "./icones";

export default function Header() {
  const [aberto, setAberto] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#061c27]/92 text-white backdrop-blur-[10px]">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 sm:px-6"
      >
        <Link href="/" aria-label="Elunia, indicação da Cria, página inicial" onClick={() => setAberto(false)}>
          <LogoElunia />
        </Link>
        <div className="flex items-center gap-7 text-[15px] font-semibold">
          <ul className="hidden items-center gap-7 md:flex">
            {navegacao.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/80 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1.5">
            <a
              href={linkWhatsapp(mensagens.cabecalho)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { local: "navbar" })}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#1f8f9a] to-[#3a7fd0] px-4 text-white shadow-[0_10px_26px_-12px_rgba(58,127,208,0.9)] transition hover:brightness-110 sm:px-5"
            >
              <IconeWhatsapp className="h-[18px] w-[18px]" />
              <span className="sm:hidden">{navegacao.ctaCurto}</span>
              <span className="hidden sm:inline">{navegacao.cta}</span>
            </a>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 md:hidden"
              aria-expanded={aberto}
              aria-controls="menu-mobile"
              aria-label={aberto ? navegacao.fecharMenu : navegacao.abrirMenu}
              onClick={() => setAberto((a) => !a)}
            >
              {aberto ? <IconeFechar /> : <IconeMenu />}
            </button>
          </div>
        </div>
      </nav>
      {aberto && (
        <div id="menu-mobile" className="border-t border-white/10 px-5 pt-2 pb-5 md:hidden">
          <ul>
            {navegacao.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setAberto(false)}
                  className="block border-b border-white/10 py-4 text-2xl font-bold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
