import type { ReactNode } from "react";
import { Marca } from "@/components/Logo";
import { oferta } from "@/lib/clinia";

/* Recriações fiéis das telas da ClinIA (demonstração com pacientes fictícios),
   com o Seu Antônio da VSL. Mesmos nomes, frases e cores do painel real (versão de 23/12/2026).
   Os números combinam entre as telas: 3 para chamar no Hoje, 4 precisam de resposta (com o Bruno, que quer remarcar), 3 vêm na semana, 3 precisam de horário. */

type Aba = "Hoje" | "Pacientes" | "Quem volta" | "Resultados";
const abas: Aba[] = ["Hoje", "Pacientes", "Quem volta", "Resultados"];
const avisos: Partial<Record<Aba, number>> = { Hoje: 3, Pacientes: 4 };

const IconeEnviar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4">
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

export function Janela({ aba, children, className = "" }: { aba: Aba; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[22px] border border-black/10 bg-[#f3ecda] shadow-[0_40px_80px_-40px_rgba(60,45,10,0.45)] ${className}`}>
      <div className="flex items-center gap-2 border-b border-black/8 bg-papel px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#e4d9bd]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#e4d9bd]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#e4d9bd]" />
        <span className="ml-3 truncate text-xs text-suave">ClinIA · Clínica da Dra. Renata</span>
      </div>
      <div className="flex">
        <aside className="hidden w-[168px] shrink-0 flex-col gap-1 border-r border-black/8 bg-papel p-3 md:flex">
          <div className="mb-3 flex items-center gap-2 px-1">
            <Marca className="h-7 w-7" />
            <div className="leading-none">
              <div className="font-display text-lg font-bold">cria</div>
              <div className="text-[9px] tracking-[0.18em] text-suave">CLINIA</div>
            </div>
          </div>
          {abas.map((a) => (
            <div key={a} className={`flex items-center justify-between rounded-full px-3 py-2 text-[13px] ${a === aba ? "bg-black font-semibold text-creme" : "text-texto-2"}`}>
              {a}
              {avisos[a] && <span className={`rounded-full px-1.5 text-[10px] leading-4 font-bold ${a === aba ? "bg-creme text-black" : "bg-black text-creme"}`}>{avisos[a]}</span>}
            </div>
          ))}
        </aside>
        <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

function Avatar({ ini }: { ini: string }) {
  return <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#ebe2c8] text-xs font-semibold text-texto-2">{ini}</span>;
}

function BotaoChamar({ children = "Chamar no WhatsApp", className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`flex items-center justify-center gap-1.5 rounded-full bg-[#1fa855] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white ${className}`}>
      <IconeEnviar /> {children}
    </span>
  );
}

function BotaoMais() {
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-black/80 text-xs leading-none font-bold" aria-hidden>···</span>;
}

/** Uma pessoa, uma frase, um botão. */
export function CardPaciente({ ini, nome, frase, atencao, destaque }: { ini: string; nome: string; frase: string; atencao?: string; destaque?: boolean }) {
  return (
    <div className={`flex h-full flex-col justify-between rounded-2xl bg-papel p-3.5 ${destaque ? "border-2 border-black shadow-[0_18px_30px_-18px_rgba(0,0,0,0.45)]" : "border border-black/8"}`}>
      <div className="flex items-start gap-2.5">
        <Avatar ini={ini} />
        <div className="min-w-0 text-sm leading-snug">
          <b>{nome}</b> {frase}
          {atencao && <div className="mt-0.5 text-xs text-suave">{atencao}</div>}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <BotaoChamar className="flex-1" />
        <BotaoMais />
      </div>
    </div>
  );
}

const tituloTela = "font-display text-[clamp(22px,2.6vw,32px)] leading-[1.1] font-bold text-balance";
const tituloBloco = "font-display text-lg leading-tight font-bold";

/** Tela Hoje, com o Seu Antônio no topo. */
export function TelaHoje() {
  return (
    <Janela aba="Hoje">
      <div className={tituloTela}>
        Bom dia, Bia. <span className="whitespace-nowrap">R$ 8.400</span> podem voltar esta semana.
      </div>
      <div className="mt-4 rounded-2xl border border-black/8 bg-papel p-3.5">
        <div className="text-sm font-semibold">Você já chamou 1 de 4 hoje.</div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ebe2c8]"><div className="h-full w-1/4 rounded-full bg-black" /></div>
      </div>
      <div className={`mt-5 ${tituloBloco}`}>Pediram valor e não voltaram</div>
      <div className="mt-2.5">
        <CardPaciente destaque ini="AF" nome="Antônio" frase="pediu o valor dos dois implantes há 3 dias e ainda não respondeu." atencao="prefere vir de manhã" />
      </div>
      <div className={`mt-5 ${tituloBloco}`}>Faltaram ou precisam confirmar</div>
      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
        <CardPaciente ini="LP" nome="Larissa" frase="faltou à manutenção do aparelho ontem e ainda não remarcou." />
        <div className="hidden sm:block">
          <CardPaciente ini="MV" nome="Marcos" frase="está na sessão 4 de 10 e ainda não marcou a próxima." />
        </div>
      </div>
      <div className="mt-5 text-sm text-texto-2">
        <b className="text-black">Amanhã você tem 4 consultas.</b> 2 confirmaram, 1 quer remarcar, 1 ainda não respondeu.
      </div>
    </Janela>
  );
}

/** Gaveta da mensagem pronta para o Seu Antônio. */
export function TelaMensagem() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgba(60,45,10,0.45)]">
      <div className="flex items-center gap-3 border-b border-black/8 p-4">
        <Avatar ini="AF" />
        <div className="min-w-0">
          <div className="font-display text-lg font-bold">Antônio Ferreira</div>
          <div className="text-xs text-suave">2 implantes · R$ 8.400</div>
        </div>
      </div>
      <div className="px-4 py-3 text-[13px]"><b>Antônio</b> pediu o valor dos dois implantes há 3 dias e ainda não respondeu.</div>
      <div className="space-y-2 bg-[#f3ecda] p-4 text-[13px]">
        <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2">Quanto ficam os dois implantes? <span className="block text-right text-[10px] text-suave">terça · 15:10</span></div>
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2">Ficam R$ 8.400, em até 12x. Quer agendar? <span className="block text-right text-[10px] text-suave">terça · 15:22</span></div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2">Vou pensar e te aviso. <span className="block text-right text-[10px] text-suave">terça · 15:40</span></div>
      </div>
      <div className="p-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs text-suave">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-3.5 w-3.5 text-[#22a95a]" aria-hidden><path d="M5 12l5 5L20 7" /></svg>
          Mensagem pronta. Revise se quiser e toque em Enviar.
        </div>
        <div className="rounded-2xl border border-black/10 bg-papel p-3 text-[13px] leading-relaxed">
          Oi, Seu Antônio! Aqui é a Bia, da clínica da Dra. Renata. Ficou alguma dúvida sobre o planejamento dos implantes? Posso ver um horário pra você nesta semana.
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-[#1fa855] py-2.5 text-sm font-semibold text-white">
          <IconeEnviar /> Enviar
        </div>
      </div>
    </div>
  );
}

const lista: [string, string, string][] = [
  ["BC", "Bruno", "pediu para remarcar a consulta de amanhã, às 14:00."],
  ["LP", "Larissa", "faltou à manutenção do aparelho ontem e ainda não remarcou."],
  ["AF", "Antônio", "pediu o valor dos dois implantes há 3 dias e ainda não respondeu."],
  ["MV", "Marcos", "está na sessão 4 de 10 e ainda não marcou a próxima."],
];

/** Tela Pacientes: uma frase por pessoa, quem está mais perto de escapar primeiro. */
export function TelaPacientes() {
  return (
    <Janela aba="Pacientes">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1 truncate rounded-full border border-black/8 bg-papel px-4 py-2 text-xs text-suave">Buscar por nome ou telefone</div>
        <span className="hidden shrink-0 rounded-full bg-black px-3.5 py-2 text-xs font-semibold text-creme sm:block">+ Alguém pediu valor</span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] sm:text-xs">
        {[["Precisam de resposta", 4], ["Fecharam", 2], ["Sumiram", 1], ["Todos", 11]].map(([n, q], i) => (
          <span key={n} className={`rounded-full px-2.5 py-1 ${i === 0 ? "bg-black font-semibold text-creme" : "border border-black/8 bg-papel text-texto-2"}`}>
            {n} <span className="opacity-60">{q}</span>
          </span>
        ))}
      </div>
      <div className="mt-3 divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-papel">
        {lista.map(([ini, nome, frase]) => (
          <div key={nome} className="flex flex-col gap-2.5 p-3 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-2.5 lg:items-center">
              <Avatar ini={ini} />
              <p className="min-w-0 text-[13px] leading-snug"><b>{nome}</b> {frase}</p>
            </div>
            <div className="pl-[46px] lg:pl-0"><BotaoChamar /></div>
          </div>
        ))}
      </div>
    </Janela>
  );
}

const semHorario: [string, string, string][] = [
  ["BC", "Bruno", "pediu para remarcar a consulta de amanhã, às 14:00."],
  ["LP", "Larissa", "faltou à manutenção do aparelho ontem."],
  ["MV", "Marcos", "ainda não marcou a sessão 5 de 10."],
];

const amanha: [string, string, string, "Confirmou." | "Ainda não confirmou."][] = [
  ["09:00", "Paulo", "limpeza", "Confirmou."],
  ["10:30", "Lúcia", "botox", "Confirmou."],
  ["16:00", "Carla", "manutenção do aparelho", "Ainda não confirmou."],
];

/** Tela Quem volta: a semana em frases. */
export function TelaQuemVolta() {
  return (
    <Janela aba="Quem volta">
      <div className={tituloTela}>Esta semana, 3 pacientes vêm. 3 ainda precisam de horário.</div>
      <div className={`mt-5 ${tituloBloco}`}>Precisam de horário</div>
      <div className="mt-2.5 divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-papel">
        {semHorario.map(([ini, nome, frase]) => (
          <div key={nome} className="flex items-center gap-2.5 p-3">
            <span className="hidden sm:block"><Avatar ini={ini} /></span>
            <p className="min-w-0 flex-1 text-[13px] leading-snug"><b>{nome}</b> {frase}</p>
            <span className="shrink-0 rounded-full bg-black px-3 py-2 text-xs font-semibold text-creme">Marcar horário</span>
          </div>
        ))}
      </div>
      <div className={`mt-5 ${tituloBloco}`}>Amanhã</div>
      <div className="mt-2.5 divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-papel">
        {amanha.map(([hora, nome, trat, situacao]) => (
          <div key={nome} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
            <span className="w-11 shrink-0 font-display text-sm font-bold tabular-nums">{hora}</span>
            <p className="min-w-0 flex-1 text-[13px] leading-snug">
              <b>{nome}</b>, {trat}. <span className={`font-semibold ${situacao === "Confirmou." ? "text-fechou" : "text-duvida"}`}>{situacao}</span>
            </p>
            {situacao !== "Confirmou." && <BotaoChamar className="ml-14 w-full sm:ml-0 sm:w-auto">Lembrar no WhatsApp</BotaoChamar>}
          </div>
        ))}
      </div>
    </Janela>
  );
}

/** Tela Resultados. */
export function TelaResultados() {
  return (
    <Janela aba="Resultados">
      <div className={tituloTela}>
        Nos últimos 30 dias, <span className="whitespace-nowrap">R$ 8.400</span> voltaram porque alguém chamou de novo.
      </div>
      <div className="mt-2 text-[13px] text-suave">A ClinIA custa {oferta.mensal} por mês.</div>
      <div className="mt-4 divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-papel text-sm">
        {[
          ["R$ 1.200", "ainda esperam resposta."],
          ["3 pacientes", "fecharam nos últimos 30 dias."],
          ["R$ 1.440", "estão parados em tratamentos que pararam no meio."],
        ].map(([n, f]) => (
          <div key={n} className="flex items-center gap-3 px-3.5 py-3">
            <p className="min-w-0 flex-1 leading-snug"><b>{n}</b> {f}</p>
            <span aria-hidden className="text-suave">›</span>
          </div>
        ))}
      </div>
      <div className={`mt-5 ${tituloBloco}`}>O que a equipe fez</div>
      <p className="mt-1 text-[13px] leading-snug text-texto-2">
        A recepção chamou <b className="text-black">12 pessoas</b> e confirmou <b className="text-black">31 consultas</b> nos últimos 30 dias.
      </p>
      <div className="mt-4 flex items-center justify-between rounded-2xl border border-black/8 bg-papel px-3.5 py-3">
        <span className="font-display text-base font-bold">Mais números</span>
        <span aria-hidden className="text-suave">›</span>
      </div>
    </Janela>
  );
}
