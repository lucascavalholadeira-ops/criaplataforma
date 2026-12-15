import type { ReactNode } from "react";
import { Marca } from "@/components/Logo";

/* Recriações fiéis das telas da ClinIA (demonstração com pacientes fictícios),
   com o Seu Antônio da VSL. Mesmas cores, tipos e componentes do painel real. */

type Aba = "Hoje" | "Clientes" | "Agenda" | "Resultados";
const abas: Aba[] = ["Hoje", "Clientes", "Agenda", "Resultados"];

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
            <div key={a} className={`rounded-full px-3 py-2 text-[13px] ${a === aba ? "bg-black font-semibold text-creme" : "text-texto-2"}`}>
              {a}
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

const corMotivo = {
  valor: "border-[#f2d48a] bg-[#fdf3d8] text-[#7a5200]",
  falta: "border-[#f3c3cb] bg-[#fde8ec] text-[#9e2f4a]",
  pacote: "border-[#c9d8f5] bg-[#e8f0fd] text-[#1d4fb8]",
  sumiu: "border-[#dcd3bd] bg-[#f3ecda] text-texto-2",
};

export function CardPaciente({
  ini,
  nome,
  tratamento,
  valor,
  motivo,
  tipo,
  destaque,
}: {
  ini: string;
  nome: string;
  tratamento: string;
  valor?: string;
  motivo: string;
  tipo: keyof typeof corMotivo;
  destaque?: boolean;
}) {
  return (
    <div className={`rounded-2xl bg-papel p-3.5 ${destaque ? "border-2 border-black shadow-[0_18px_30px_-18px_rgba(0,0,0,0.45)]" : "border border-black/8"}`}>
      <div className="flex items-start gap-2.5">
        <Avatar ini={ini} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{nome}</div>
          <div className="truncate text-xs text-suave">{tratamento}</div>
        </div>
        {valor && <div className="font-display text-base font-bold tabular-nums">{valor}</div>}
      </div>
      <span className={`mt-2.5 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${corMotivo[tipo]}`}>{motivo}</span>
      <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-full bg-[#22a95a] py-2 text-xs font-semibold text-white">
        <IconeEnviar /> Enviar mensagem
      </div>
    </div>
  );
}

function Numero({ valor, rotulo, nota, cor = "", ativo }: { valor: string; rotulo: string; nota?: string; cor?: string; ativo?: boolean }) {
  return (
    <div className={`rounded-2xl bg-papel p-3 sm:p-4 ${ativo ? "border-2 border-black" : "border border-black/8"}`}>
      <div className={`font-display text-[clamp(20px,2.6vw,32px)] leading-none font-bold tabular-nums ${cor}`}>{valor}</div>
      <div className="mt-1.5 text-[11px] font-semibold sm:text-xs">{rotulo}</div>
      {nota && <div className="mt-0.5 hidden text-[11px] text-suave sm:block">{nota}</div>}
    </div>
  );
}

/** Tela Hoje, com o Seu Antônio no topo. */
export function TelaHoje() {
  return (
    <Janela aba="Hoje">
      <div className="font-display text-[clamp(22px,2.6vw,32px)] font-bold">Bom dia, Bia</div>
      <div className="text-xs text-suave">Terça-feira</div>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <Numero valor="R$ 8.400" rotulo="esperando resposta" nota="1 paciente em dúvida" cor="text-[#8a5a00]" ativo />
        <Numero valor="5" rotulo="para chamar hoje" nota="R$ 11.640" />
        <Numero valor="6" rotulo="para confirmar amanhã" />
      </div>
      <div className="mt-5 font-display text-lg font-bold">Chamar hoje</div>
      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
        <CardPaciente ini="AF" nome="Antônio Ferreira" tratamento="2 implantes" valor="R$ 8.400" motivo="perguntou o valor há 3 dias" tipo="valor" destaque />
        <CardPaciente ini="MV" nome="Marcos Vieira" tratamento="Clareamento" valor="R$ 1.440" motivo="parou na sessão 4 de 10" tipo="pacote" />
        <div className="hidden sm:block">
          <CardPaciente ini="LP" nome="Larissa Pires" tratamento="Manutenção de aparelho" valor="R$ 150" motivo="faltou ontem" tipo="falta" />
        </div>
        <div className="hidden sm:block">
          <CardPaciente ini="PF" nome="Paulo Ferraz" tratamento="Limpeza" valor="R$ 200" motivo="sumiu há 7 meses" tipo="sumiu" />
        </div>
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
          <div className="text-xs text-suave">2 implantes · em dúvida · R$ 8.400</div>
        </div>
      </div>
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
        <div className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-[#22a95a] py-2.5 text-sm font-semibold text-white">
          <IconeEnviar /> Enviar
        </div>
      </div>
    </div>
  );
}

const colunas = [
  { nome: "Em dúvida", ponto: "bg-[#d9930d]", total: "R$ 11.040", cards: [["AF", "Antônio F.", "2 implantes", "R$ 8.400"], ["MS", "Mariana S.", "Clareamento", "R$ 1.200"]] },
  { nome: "Fechou", ponto: "bg-[#1f9d55]", total: "R$ 3.200", cards: [["SA", "Sofia A.", "Clareamento", "R$ 1.200"], ["PR", "Priscila R.", "Aparelho", "R$ 1.500"]] },
  { nome: "Fechou parte", ponto: "bg-[#8a63d2]", total: "falta R$ 4.140", cards: [["MV", "Marcos V.", "sessão 4 de 10", "R$ 1.440"]] },
  { nome: "Recusou", ponto: "bg-[#c8453b]", total: "R$ 800", cards: [["RL", "Rosa L.", "Clareamento", "R$ 800"]] },
];

/** Tela Clientes, no modo quadro. */
export function TelaQuadro() {
  return (
    <Janela aba="Clientes">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {colunas.map((c) => (
          <div key={c.nome} className="rounded-2xl bg-[#ebe2c8]/60 p-2.5">
            <div className="mb-2 flex items-center justify-between gap-1 px-1 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 truncate"><span className={`h-2 w-2 shrink-0 rounded-full ${c.ponto}`} />{c.nome}</span>
              <span className="shrink-0 font-medium text-suave">{c.total}</span>
            </div>
            <div className="space-y-2">
              {c.cards.map(([ini, nome, trat, valor]) => (
                <div key={nome} className="rounded-xl border border-black/6 bg-papel p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#ebe2c8] text-[10px] font-semibold text-texto-2">{ini}</span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{nome}</div>
                      <div className="truncate text-[10px] text-suave">{trat}</div>
                    </div>
                  </div>
                  <div className="mt-1.5 text-right font-display text-sm font-bold tabular-nums">{valor}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Janela>
  );
}

/** Bloco Confirmar amanhã. */
export function TelaConfirmar() {
  const linhas = [
    ["Paulo Nunes", "09:00 · Limpeza", "confirmou", "bg-[#d7eedd] text-[#17663a]"],
    ["Lúcia Alves", "10:30 · Botox", "confirmou", "bg-[#d7eedd] text-[#17663a]"],
    ["Bruno Costa", "14:00 · Avaliação", "quer remarcar", "bg-[#fdf3d8] text-[#7a5200]"],
    ["Carla Mendes", "16:00 · Manutenção", "sem resposta", "bg-[#f3ecda] text-texto-2"],
  ];
  return (
    <Janela aba="Agenda">
      <div className="font-display text-lg font-bold">Confirmar amanhã</div>
      <div className="mt-1 text-xs text-suave">A confirmação sai às 18h. Quem responde aparece aqui.</div>
      <div className="mt-3 divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-papel">
        {linhas.map(([nome, info, status, cor]) => (
          <div key={nome} className="flex items-center gap-3 px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{nome}</div>
              <div className="truncate text-xs text-suave">{info}</div>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cor}`}>{status}</span>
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
      <div className="font-display text-[clamp(22px,2.6vw,32px)] font-bold">Resultados</div>
      <div className="text-xs text-suave">Dezembro · exemplo com pacientes fictícios</div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        <Numero valor="R$ 8.400" rotulo="voltou com os retornos" nota="3 pessoas" cor="text-[#17663a]" ativo />
        <Numero valor="R$ 4.660" rotulo="a receber" nota="do que já fechou" cor="text-[#17663a]" />
        <Numero valor="R$ 4.140" rotulo="parou no meio" nota="2 planos" />
        <Numero valor="12" rotulo="retornos enviados" nota="30 dias" />
        <Numero valor="31" rotulo="consultas confirmadas" nota="30 dias" />
        <Numero valor="1" rotulo="recusou" nota="R$ 800" cor="text-[#9e2f27]" />
      </div>
    </Janela>
  );
}
