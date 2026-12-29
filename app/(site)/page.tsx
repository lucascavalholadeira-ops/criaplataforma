import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { linkWhatsapp } from "@/lib/site";
import { BotaoLink, Container } from "@/components/ui";
import { IconeWhatsapp } from "@/components/icones";
import Faq from "@/components/home/Faq";
import ChatDemo from "@/components/elunia/ChatDemo";
import CartaoMaterial from "@/components/material/CartaoMaterial";
import { materiais, resumo } from "@/lib/materiais";
import { controles, faq, funcoes, mensagens, passos } from "@/lib/elunia";

// Página de indicação da Elunia (Nexxi), feita pela Cria (29/12/2026), com as cores e o estilo da Elunia.
// Não é o site oficial dela: o selo "Indicação da Cria" fica no topo e no rodapé, e os botões abrem o WhatsApp da Cria.
const titulo = "Elunia | Sua clínica respondendo no WhatsApp na hora";
const descricao =
  "Secretária com IA no WhatsApp, agenda, lembretes e financeiro para clínicas e consultórios. Página de indicação da Cria.";

export const metadata: Metadata = {
  title: { absolute: titulo },
  description: descricao,
  alternates: { canonical: "/" },
  openGraph: {
    title: titulo,
    description: descricao,
    url: "/",
    type: "website",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: titulo }],
  },
  twitter: { card: "summary_large_image", title: titulo, description: descricao, images: ["/opengraph-image.png"] },
};

const atraso = (ms: number) => ({ "--atraso": `${ms}ms` }) as CSSProperties;

function Check({ className = "text-[#2fb8b8]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`h-4 w-4 shrink-0 ${className}`}>
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function Rotulo({ children, claro }: { children: ReactNode; claro?: boolean }) {
  return (
    <p className={`mb-4 inline-flex items-center gap-3 text-[14px] font-bold ${claro ? "text-[#7fe0e0]" : "text-[#1f8f9a]"}`}>
      <span className={`h-[3px] w-6 rounded-full ${claro ? "bg-[#2fb8b8]" : "bg-[#1f8f9a]"}`} />
      {children}
    </p>
  );
}

function BotaoContato({ local, children, mensagem = mensagens.principal, claro }: { local: string; children?: ReactNode; mensagem?: string; claro?: boolean }) {
  return (
    <BotaoLink
      href={linkWhatsapp(mensagem)}
      externo
      evento="whatsapp_click"
      params={{ local }}
      variante={claro ? "creme" : "elunia"}
      className="w-full !rounded-xl !px-5 !text-[16px] sm:w-auto sm:!px-7 sm:!text-[17px]"
    >
      <IconeWhatsapp /> {children ?? "Ver a Elunia na minha clínica"}
    </BotaoLink>
  );
}

function Ondas() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="elu-ondas absolute top-[38%] left-0 h-[320px] w-[200%] opacity-40" viewBox="0 0 2400 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="eluOnda" x1="0" x2="1">
            <stop offset="0" stopColor="#2fb8b8" stopOpacity="0" />
            <stop offset=".5" stopColor="#3a7fd0" stopOpacity=".9" />
            <stop offset="1" stopColor="#2fb8b8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 40, 80].map((d) => (
          <path key={d} d={`M0 ${160 + d / 2} C 300 ${60 + d}, 600 ${260 - d}, 1200 ${160 + d / 2} S 2100 ${60 + d}, 2400 ${160 + d / 2}`} fill="none" stroke="url(#eluOnda)" strokeWidth={d === 40 ? 2.5 : 1.2} />
        ))}
      </svg>
      <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#1f8f9a]/20 blur-[120px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-[420px] w-[420px] rounded-full bg-[#3a7fd0]/15 blur-[120px]" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="elu-pagina bg-[#eef5f6] text-[#0b1d26]">
      {/* 1 · Topo */}
      <section id="topo" className="relative overflow-hidden bg-gradient-to-b from-[#061c27] via-[#0a2a37] to-[#093842] text-white">
        <Ondas />
        <Container className="relative grid items-center gap-14 pt-12 pb-24 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pb-32">
          <div className="min-w-0 text-left">
            <Rotulo claro>Indicação da Cria · secretária com IA para clínicas</Rotulo>
            <h1 className="font-sans text-[clamp(38px,5.2vw,68px)] leading-[1.04] font-extrabold tracking-[-1.5px]">
              Sua clínica respondendo no WhatsApp na hora,{" "}
              <span className="elu-degrade">mesmo às dez da noite.</span>
            </h1>
            <p className="mt-6 max-w-[580px] text-lg leading-[1.6] text-white/75 sm:text-xl">
              A Elunia junta secretária com IA no WhatsApp, agenda, lembretes e financeiro num lugar só. A IA só faz o que a sua clínica deixar.
            </p>
            <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
              <BotaoContato local="topo" />
              <p className="max-w-[260px] text-sm text-white/60">Você fala com a equipe da Elunia no WhatsApp e vê como ela funciona.</p>
            </div>
            <ul className="mt-9 flex flex-wrap gap-2.5">
              {["Secretária com IA", "Agenda integrada", "Lembretes", "Financeiro"].map((t) => (
                <li key={t} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85">
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 pb-8">
            <ChatDemo />
            <p className="mt-10 text-center text-xs text-white/45">Conversa de exemplo, com dados inventados.</p>
          </div>
        </Container>
      </section>

      {/* 2 · A mesma mensagem, dois finais */}
      <section>
        <Container className="py-20 sm:py-[120px]">
          <div className="max-w-[760px]">
            <Rotulo>O que acontece hoje</Rotulo>
            <h2 data-surge className="font-sans text-[clamp(32px,4vw,52px)] leading-[1.08] font-extrabold tracking-[-1px]">A mesma mensagem. Dois finais.</h2>
            <p className="mt-4 text-lg text-[#4a5d66]">Uma paciente pergunta o valor da avaliação às 22h17.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div data-surge className="rounded-3xl bg-white p-7 shadow-[0_20px_50px_-30px_rgba(6,28,39,0.35)] sm:p-9">
              <span className="rounded-full bg-[#fde8e4] px-3 py-1 text-xs font-bold text-[#c2410c]">Sem a Elunia</span>
              <p className="mt-5 text-[18px] leading-[1.6] text-[#33454e]">
                Ninguém vê até as 8h. Quando a recepção responde, ela já marcou na clínica que respondeu primeiro.
              </p>
            </div>
            <div data-surge style={atraso(140)} className="rounded-3xl bg-[#061c27] p-7 text-white shadow-[0_20px_50px_-30px_rgba(6,28,39,0.6)] sm:p-9">
              <span className="rounded-full bg-[#2fb8b8]/15 px-3 py-1 text-xs font-bold text-[#7fe0e0]">Com a Elunia</span>
              <p className="mt-5 text-[18px] leading-[1.6] text-white/85">
                A secretária com IA responde na hora, mostra os horários livres e deixa a consulta marcada. De manhã, a equipe vê o que entrou.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 3 · O que ela faz */}
      <section id="funcoes" className="bg-white">
        <Container className="py-20 sm:py-[120px]">
          <div className="max-w-[760px]">
            <Rotulo>Tudo conectado</Rotulo>
            <h2 data-surge className="font-sans text-[clamp(32px,4vw,52px)] leading-[1.08] font-extrabold tracking-[-1px]">Da primeira mensagem à próxima consulta, tudo junto.</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {funcoes.map((f, i) => (
              <div key={f.titulo} data-surge style={atraso(i * 100)} className="rounded-3xl border border-[#dbe8eb] bg-[#f6fafb] p-7 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(6,28,39,0.4)] sm:p-9">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#1f8f9a] to-[#3a7fd0] text-lg font-extrabold text-white">{i + 1}</span>
                <h3 className="font-sans mt-5 text-[22px] font-extrabold">{f.titulo}</h3>
                <p className="mt-2 text-[17px] leading-[1.6] text-[#4a5d66]">{f.texto}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 4 · Você manda na IA */}
      <section className="relative overflow-hidden bg-[#061c27] text-white">
        <Ondas />
        <Container className="relative flex flex-wrap items-center gap-12 py-20 sm:py-28">
          <div className="min-w-0 flex-[1_1_420px]">
            <Rotulo claro>Você define os limites</Rotulo>
            <h2 data-surge className="font-sans text-[clamp(32px,4vw,52px)] leading-[1.08] font-extrabold tracking-[-1px]">Você decide o que a IA pode fazer.</h2>
            <p className="mt-5 max-w-[560px] text-lg leading-[1.6] text-white/75 sm:text-[19px]">
              Você escolhe o horário em que ela atende, o tom das mensagens e o que ela pode fazer. Quando quiser, alguém da sua equipe assume a conversa.
            </p>
          </div>
          <ul data-surge className="grid min-w-0 flex-[1_1_420px] gap-3">
            {controles.map((c) => (
              <li key={c} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-[16px] font-semibold">
                {c}
                <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-gradient-to-r from-[#1f8f9a] to-[#3a7fd0]">
                  <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-white" />
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 5 · Como começa */}
      <section id="como">
        <Container className="py-20 sm:py-[120px]">
          <div className="max-w-[760px]">
            <Rotulo>Implantação</Rotulo>
            <h2 data-surge className="font-sans text-[clamp(32px,4vw,52px)] leading-[1.08] font-extrabold tracking-[-1px]">Uma implantação feita para a rotina da sua clínica.</h2>
            <p className="mt-4 text-lg text-[#4a5d66]">Dá para trazer a base de pacientes por planilha Excel.</p>
          </div>
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {passos.map((passo, i) => (
              <li key={passo.titulo} data-surge style={atraso(i * 120)} className="rounded-3xl bg-white p-7 shadow-[0_20px_50px_-34px_rgba(6,28,39,0.4)]">
                <div className="bg-gradient-to-br from-[#1f8f9a] to-[#3a7fd0] bg-clip-text text-[44px] leading-none font-extrabold text-transparent">{i + 1}</div>
                <h3 className="font-sans mt-3 mb-2 text-xl font-extrabold">{passo.titulo}</h3>
                <p className="leading-[1.55] text-[#4a5d66]">{passo.texto}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 6 · Proposta (sem preço: a proposta é montada para cada clínica) */}
      <section id="proposta" className="bg-white">
        <Container className="py-20 sm:py-[120px]">
          <div data-surge className="relative mx-auto max-w-[860px] overflow-hidden rounded-[32px] bg-gradient-to-br from-[#061c27] via-[#0a2a37] to-[#093842] p-8 text-center text-white sm:p-14">
            <Ondas />
            <div className="relative">
              <h2 className="font-sans text-[clamp(30px,4vw,46px)] leading-[1.08] font-extrabold tracking-[-1px]">Receba uma proposta para a sua clínica.</h2>
              <p className="mx-auto mt-4 max-w-[560px] text-lg leading-[1.6] text-white/75">
                Os recursos mudam conforme o tamanho e a rotina da clínica. Chama no WhatsApp, conta como vocês atendem hoje e você recebe a proposta certa.
              </p>
              <div className="mt-9 flex justify-center">
                <BotaoContato local="proposta" mensagem={mensagens.proposta}>Pedir proposta no WhatsApp</BotaoContato>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 7 · Dúvidas */}
      <section id="duvidas">
        <div className="mx-auto max-w-[820px] px-5 py-20 sm:px-6 sm:py-[120px]">
          <Rotulo>Perguntas frequentes</Rotulo>
          <h2 data-surge className="font-sans mb-8 text-[clamp(32px,4vw,52px)] leading-[1.08] font-extrabold tracking-[-1px]">Dúvidas comuns</h2>
          <Faq itens={faq} />
        </div>
      </section>

      {/* 8 · Fecho */}
      <section id="contato" className="relative overflow-hidden bg-[#061c27] text-white">
        <Ondas />
        <div className="relative mx-auto flex max-w-[900px] flex-col items-center px-5 py-20 text-center sm:px-6 sm:py-[120px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/elunia/logo-elunia.png" alt="Elunia" width={184} height={48} className="h-12 w-auto" />
          <p className="mt-8 max-w-[720px] font-sans text-[clamp(30px,4.4vw,54px)] leading-[1.08] font-extrabold tracking-[-1px]">
            Quer ver a Elunia funcionando <span className="elu-degrade">na sua clínica?</span>
          </p>
          <p className="mt-6 mb-9 max-w-[640px] text-lg text-white/70">Chama no WhatsApp que a equipe da Elunia te mostra.</p>
          <BotaoContato local="fecho">Chamar no WhatsApp</BotaoContato>
          <p className="mt-6 text-xs text-white/45">Página de indicação da Cria. Não é o site oficial da Elunia.</p>
        </div>
      </section>

      {/* Materiais */}
      <section id="materiais">
        <Container className="py-20 sm:py-[120px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[760px]">
              <Rotulo>Materiais grátis</Rotulo>
              <h2 data-surge className="font-sans text-[clamp(28px,3.4vw,44px)] leading-[1.1] font-extrabold tracking-[-1px]">Ainda não é a hora? Leve uma estratégia de graça.</h2>
              <p className="mt-3 text-lg text-[#4a5d66]">Cada vídeo da Cria vira um material prático para a sua clínica.</p>
            </div>
            <Link href="/material" className="text-base font-bold text-[#1f8f9a] underline">Ver todos os materiais</Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {materiais.slice(0, 3).map((m, i) => (
              <CartaoMaterial key={m.slug} m={resumo(m)} botao="Baixar grátis" indice={i} />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
