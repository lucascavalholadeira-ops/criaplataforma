import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { linkWhatsapp } from "@/lib/site";
import { BotaoLink, Container, TituloSecao } from "@/components/ui";
import { Marca } from "@/components/Logo";
import { IconeWhatsapp } from "@/components/icones";
import Faq from "@/components/home/Faq";
import CartaoMaterial from "@/components/material/CartaoMaterial";
import { materiais, resumo } from "@/lib/materiais";
import { controles, faq, funcoes, mensagens, passos } from "@/lib/elunia";

// Página da Elúnia (Nexxi), indicada pela Cria (29/12/2026). A página da ClinIA antiga está no histórico do git.
const titulo = "Elúnia | Sua clínica respondendo no WhatsApp na hora";
const descricao =
  "Secretária com IA no WhatsApp, agenda, lembretes e financeiro para clínicas e consultórios. Elúnia, indicação da Cria.";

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

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4 shrink-0 text-fechou-ponto">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function BotaoContato({ local, children, variante = "preto", mensagem = mensagens.principal }: { local: string; children?: ReactNode; variante?: "preto" | "creme"; mensagem?: string }) {
  return (
    <BotaoLink href={linkWhatsapp(mensagem)} externo evento="whatsapp_click" params={{ local }} variante={variante} className="w-full !px-4 !text-[16px] sm:w-auto sm:!px-6 sm:!text-[17px]">
      <IconeWhatsapp /> {children ?? "Ver a Elúnia na minha clínica"}
    </BotaoLink>
  );
}

export default function Home() {
  return (
    <>
      {/* 1 · Topo */}
      <section id="topo">
        <Container className="pt-10 pb-16 text-center sm:pt-16 lg:pb-24">
          <p className="mb-4 inline-block rounded-full bg-black px-4 py-1.5 text-[13px] font-bold tracking-wide text-creme uppercase">Indicação da Cria</p>
          <h1 className="mx-auto max-w-[920px] text-[clamp(38px,5.4vw,72px)] leading-[1.02] font-bold tracking-[-1.2px]">
            Sua clínica respondendo no WhatsApp na hora,{" "}
            <span className="relative inline-block whitespace-nowrap">
              mesmo às dez da noite
              <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="hero-risco absolute -bottom-[0.1em] left-0 h-[0.26em] w-full text-duvida-ponto">
                <path d="M4 16 C 60 6, 120 4, 180 10 S 270 18, 296 8" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>
          <p className="mx-auto mt-6 max-w-[640px] text-lg leading-[1.55] text-texto-2 sm:text-xl">
            A Elúnia junta secretária com IA no WhatsApp, agenda, lembretes e financeiro num lugar só. A IA só faz o que a sua clínica deixar.
          </p>
          <div className="mx-auto mt-8 flex max-w-[420px] flex-col items-center gap-2">
            <BotaoContato local="topo" />
            <p className="text-center text-sm text-suave">Você fala comigo no WhatsApp e eu te mostro como ela funciona.</p>
          </div>
        </Container>
      </section>

      {/* 2 · A mesma mensagem, dois finais */}
      <section className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao titulo="A mesma mensagem. Dois finais." subtitulo="Uma paciente pergunta o valor da avaliação às 22h17." />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div data-surge className="overflow-hidden rounded-4xl bg-black text-creme">
              <Image src="/home/noite.webp" alt="Dona de clínica sozinha na recepção à noite, olhando o celular" width={1672} height={941} sizes="(max-width: 768px) 100vw, 580px" className="h-56 w-full object-cover object-[70%_center]" />
              <div className="p-7 sm:p-8">
                <p className="text-[13px] font-bold tracking-wide text-[#ff8f86] uppercase">Sem a Elúnia</p>
                <p className="mt-4 text-[17px] leading-[1.55] text-claro">
                  Ninguém vê até as 8h. Quando a recepção responde, ela já marcou na clínica que respondeu primeiro.
                </p>
              </div>
            </div>
            <div data-surge style={atraso(140)} className="overflow-hidden rounded-4xl border border-black/8 bg-papel">
              <Image src="/home/manha.webp" alt="A mesma dona de clínica de manhã, tomando café com a agenda em dia" width={1672} height={941} sizes="(max-width: 768px) 100vw, 580px" className="h-56 w-full object-cover" />
              <div className="p-7 sm:p-8">
                <p className="text-[13px] font-bold tracking-wide text-fechou uppercase">Com a Elúnia</p>
                <p className="mt-4 text-[17px] leading-[1.55] text-texto-2">
                  A secretária com IA responde na hora, mostra os horários livres e deixa a consulta marcada. De manhã, a equipe vê o que entrou.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3 · O que ela faz */}
      <section id="funcoes">
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao titulo="Da primeira mensagem à próxima consulta, tudo junto." subtitulo="Conversa, agenda e gestão na mesma plataforma." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {funcoes.map((f, i) => (
              <div key={f.titulo} data-surge style={atraso(i * 100)} className="rounded-4xl border border-black/8 bg-papel p-7 sm:p-9">
                <div className="font-display text-[40px] leading-none font-bold">{i + 1}</div>
                <h3 className="mt-3 text-[24px] font-bold">{f.titulo}</h3>
                <p className="mt-2 text-[17px] leading-[1.55] text-texto-2">{f.texto}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 4 · Você manda na IA */}
      <section className="bg-black text-creme">
        <Container className="flex flex-wrap items-center gap-12 py-20 sm:py-28">
          <div className="min-w-0 flex-[1_1_420px]">
            <h2 data-surge className="titulo-secao">Você decide o que a IA pode fazer.</h2>
            <p className="mt-5 max-w-[560px] text-lg leading-[1.6] text-claro sm:text-[19px]">
              Você escolhe o horário em que ela atende, o tom das mensagens e o que ela pode fazer. Quando quiser, alguém da sua equipe assume a conversa.
            </p>
          </div>
          <ul data-surge className="grid min-w-0 flex-[1_1_420px] gap-3">
            {controles.map((c) => (
              <li key={c} className="flex items-center gap-3 rounded-3xl bg-noite-2 px-6 py-4 text-[17px] font-semibold">
                <Check />
                {c}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 5 · Como começa */}
      <section id="como">
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao titulo="Uma implantação feita para a rotina da sua clínica." subtitulo="Dá para trazer a base de pacientes por planilha Excel." />
          <ol className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4">
            {passos.map((passo, i) => (
              <li key={passo.titulo} data-surge style={atraso(i * 120)} className="border-t-2 border-black pt-7 pr-6 pb-8 lg:pb-0">
                <div className="font-display text-[44px] leading-none font-bold">{i + 1}</div>
                <h3 className="mt-3 mb-2 font-sans text-xl font-bold">{passo.titulo}</h3>
                <p className="leading-[1.55] text-texto-2">{passo.texto}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 6 · Proposta (sem preço: a proposta é montada para cada clínica) */}
      <section id="proposta" className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <div data-surge className="mx-auto max-w-[760px] rounded-5xl border-2 border-black bg-papel p-7 text-center sm:p-10">
            <h2 className="font-display text-[clamp(30px,4vw,46px)] leading-[1.05] font-bold">Receba uma proposta para a sua clínica.</h2>
            <p className="mx-auto mt-4 max-w-[540px] text-lg leading-[1.55] text-texto-2">
              Os recursos mudam conforme o tamanho e a rotina da clínica. Chama no WhatsApp, conta como vocês atendem hoje e você recebe a proposta certa.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3">
              <BotaoContato local="proposta" mensagem={mensagens.proposta}>Pedir proposta no WhatsApp</BotaoContato>
            </div>
          </div>
        </Container>
      </section>

      {/* 7 · Dúvidas */}
      <section id="duvidas">
        <div className="mx-auto max-w-[820px] px-5 py-20 sm:px-6 sm:py-[120px]">
          <h2 data-surge className="titulo-secao mb-8">Dúvidas comuns</h2>
          <Faq itens={faq} />
        </div>
      </section>

      {/* 8 · Fecho */}
      <section id="contato" className="bg-black text-creme">
        <div className="mx-auto flex max-w-[900px] flex-col items-center px-5 py-20 text-center sm:px-6 sm:py-[120px]">
          <Marca className="h-20 w-20" traco={6} />
          <p className="mt-8 max-w-[720px] font-display text-[clamp(30px,4.4vw,54px)] leading-[1.08] font-bold">
            Quer ver a Elúnia funcionando <span className="text-[#ffd60a]">na sua clínica?</span>
          </p>
          <p className="mt-6 mb-9 max-w-[640px] text-lg text-claro-2">Me chama no WhatsApp que eu te mostro.</p>
          <BotaoContato local="fecho" variante="creme">Chamar no WhatsApp</BotaoContato>
        </div>
      </section>

      {/* Materiais */}
      <section id="materiais" className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <TituloSecao titulo="Ainda não é a hora? Leve uma estratégia de graça." subtitulo="Cada vídeo da Cria vira um material prático para a sua clínica." />
            <Link href="/material" className="text-base font-bold underline">Ver todos os materiais</Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {materiais.slice(0, 3).map((m, i) => (
              <CartaoMaterial key={m.slug} m={resumo(m)} botao="Baixar grátis" indice={i} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
