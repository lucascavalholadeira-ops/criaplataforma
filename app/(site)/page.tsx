import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { linkWhatsapp } from "@/lib/site";
import { BotaoLink, Container, ItemCheck, TituloSecao } from "@/components/ui";
import { Marca } from "@/components/Logo";
import { IconeWhatsapp } from "@/components/icones";
import Calculadora from "@/components/home/Calculadora";
import Faq from "@/components/home/Faq";
import Quiz from "@/components/home/Quiz";
import Vsl from "@/components/clinia/Vsl";
import { TelaHoje, TelaMensagem, TelaPacientes, TelaQuemVolta, TelaResultados } from "@/components/clinia/Telas";
import CartaoMaterial from "@/components/material/CartaoMaterial";
import { materiais, resumo } from "@/lib/materiais";
import { faq, mensagens, oferta, passos } from "@/lib/clinia";

const titulo = "ClinIA | Nenhum paciente esquecido depois do \"vou pensar\"";
const descricao =
  "A ClinIA mostra todo dia, para a secretária da sua clínica, quem pediu o valor e esfriou, quem parou no meio e quem precisa confirmar. A mensagem já vem pronta.";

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

function BotaoDiagnostico({ local, children, variante = "preto" }: { local: string; children?: ReactNode; variante?: "preto" | "creme" }) {
  return (
    <BotaoLink href={linkWhatsapp(mensagens.diagnostico)} externo evento="whatsapp_click" params={{ local }} variante={variante} className="w-full !px-4 !text-[16px] sm:w-auto sm:!px-6 sm:!text-[17px]">
      <IconeWhatsapp /> {children ?? "Ver como funciona na minha clínica"}
    </BotaoLink>
  );
}

function Tela({
  id,
  selo,
  titulo,
  texto,
  pontos,
  tela,
  inverter,
}: {
  id?: string;
  selo: string;
  titulo: string;
  texto: string;
  pontos: string[];
  tela: ReactNode;
  inverter?: boolean;
}) {
  return (
    <div id={id} className={`flex flex-wrap items-center gap-10 lg:gap-16 ${inverter ? "lg:flex-row-reverse" : ""}`}>
      <div data-surge className="min-w-0 flex-[1_1_600px]">
        {tela}
      </div>
      <div data-surge style={atraso(120)} className="min-w-0 flex-[1_1_320px]">
        <p className="text-[13px] font-bold tracking-wide text-duvida uppercase">{selo}</p>
        <h3 className="mt-2 text-[clamp(28px,3vw,38px)] leading-[1.08] font-bold">{titulo}</h3>
        <p className="mt-4 text-lg leading-[1.55] text-texto-2">{texto}</p>
        <ul className="mt-6 flex flex-col gap-3 text-[16px]">
          {pontos.map((p) => (
            <li key={p} className="flex items-start gap-2.5">
              <span className="mt-1"><Check /></span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* 1 · Título + VSL */}
      <section id="topo">
        <Container className="grid items-center gap-10 pt-10 pb-16 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-24">
          <div className="min-w-0 text-center lg:text-left">
            <p className="mb-4 text-[13px] font-bold tracking-wide text-duvida uppercase sm:text-[15px]">Para clínicas de odontologia e estética</p>
            <h1 className="text-[clamp(38px,5.4vw,72px)] leading-[1.02] font-bold tracking-[-1.2px]">
              Nenhum paciente esquecido depois do{" "}
              <span className="relative inline-block whitespace-nowrap">
                &ldquo;vou pensar&rdquo;
                <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="hero-risco absolute -bottom-[0.1em] left-0 h-[0.26em] w-full text-duvida-ponto">
                  <path d="M4 16 C 60 6, 120 4, 180 10 S 270 18, 296 8" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>
            <p className="mx-auto mt-6 max-w-[560px] text-lg leading-[1.55] text-texto-2 sm:text-xl lg:mx-0">
              Todo dia, a ClinIA mostra para a sua secretária quem pediu o valor e esfriou, quem parou no meio e quem precisa confirmar. A mensagem já vem pronta.
            </p>
            <ul className="mx-auto mt-7 hidden max-w-[560px] flex-col gap-2.5 text-[16px] font-semibold text-texto-2 lg:mx-0 lg:flex">
              <li className="flex items-center gap-2"><Check />Fica do lado do sistema que você já usa</li>
              <li className="flex items-center gap-2"><Check />Usa o WhatsApp de sempre da clínica</li>
              <li className="flex items-center gap-2"><Check />Montada com os seus tratamentos e valores</li>
            </ul>
            <p className="mt-8 hidden text-[15px] text-suave lg:block">
              Assista ao vídeo ao lado. Ou{" "}
              <a href="#calculadora" className="font-bold text-black underline">faça a conta da sua clínica</a>.
            </p>
          </div>
          <div className="min-w-0">
            <Vsl />
            <div className="mx-auto mt-5 flex max-w-[380px] flex-col items-center gap-2">
              <BotaoDiagnostico local="vsl" />
              <p className="text-center text-sm text-suave">Abre o WhatsApp do Lucas. Você responde 2 números e eu te mostro onde estão os pacientes parados.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* 2 · Era uma lista */}
      <section className="bg-black text-creme">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto max-w-[780px] text-center">
            <p data-surge className="text-[15px] font-semibold text-claro-3">Não era um dentista melhor. Não era um preço menor.</p>
            <h2 data-surge style={atraso(100)} className="mt-3 font-display text-[clamp(48px,8vw,104px)] leading-none font-bold text-[#ffd60a]">
              Era uma lista.
            </h2>
            <p data-surge style={atraso(200)} className="mx-auto mt-6 max-w-[620px] text-lg leading-[1.6] text-claro sm:text-xl">
              Esta é a primeira tela que a secretária vê ao abrir o computador: quanto ainda pode voltar esta semana e quem chamar hoje. Cada pessoa é uma frase, e cada frase tem um botão.
            </p>
          </div>
          <div data-surge className="relative mx-auto mt-14 max-w-[980px] text-black">
            <TelaHoje />
            <div className="pointer-events-none absolute -top-5 right-4 hidden rotate-2 rounded-2xl bg-[#ffd60a] px-4 py-2.5 text-sm font-bold text-black shadow-lg sm:block">
              O Seu Antônio, do vídeo, no topo da lista
            </div>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ["Quanto ainda pode voltar", "O valor de quem pediu orçamento e não respondeu, num número só. Aqui, os R$ 8.400 do Seu Antônio."],
              ["O motivo, em uma frase", "“Pediu o valor há 3 dias”, “está na sessão 4 de 10”, “faltou ontem”. Ela lê e já sabe o que falar."],
              ["Um toque, a mensagem pronta", "A conversa abre com o texto certo para aquele paciente. Ela ajusta e envia."],
            ].map(([t, d], i) => (
              <div key={t} data-surge style={atraso(i * 120)} className="rounded-3xl bg-noite-2 p-6">
                <div className="font-display text-xl font-bold">{t}</div>
                <p className="mt-2 text-[15px] leading-[1.55] text-claro-2">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 3 · A mesma terça-feira */}
      <section className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao titulo={<>A mesma <span className="whitespace-nowrap">terça-feira</span>. Dois finais.</>} subtitulo="O mesmo paciente, o mesmo valor, o mesmo “vou pensar”. A diferença é se alguém lembra de chamar." />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div data-surge className="overflow-hidden rounded-4xl bg-black text-creme">
              <Image src="/home/noite.webp" alt="Dona de clínica sozinha na recepção à noite, olhando o celular" width={1672} height={941} sizes="(max-width: 768px) 100vw, 580px" className="h-56 w-full object-cover object-[70%_center]" />
              <div className="p-7 sm:p-8">
                <p className="text-[13px] font-bold tracking-wide text-[#ff8f86] uppercase">Sem a ClinIA</p>
                <ol className="mt-4 space-y-3 text-[17px] leading-[1.5] text-claro">
                  <li><b className="text-creme">Terça:</b> pediu o valor dos implantes. Disse “vou pensar e te aviso”.</li>
                  <li><b className="text-creme">À tarde:</b> chegaram mais 23 mensagens e a conversa dele sumiu da tela.</li>
                  <li><b className="text-creme">9 dias depois:</b> fechou os dois implantes na clínica do outro lado da rua.</li>
                </ol>
                <div className="mt-6 font-display text-3xl font-bold text-[#ff8f86] line-through decoration-[3px]">R$ 8.400</div>
              </div>
            </div>
            <div data-surge style={atraso(140)} className="overflow-hidden rounded-4xl border border-black/8 bg-papel">
              <Image src="/home/manha.webp" alt="A mesma dona de clínica de manhã, tomando café e resolvendo os retornos" width={1672} height={941} sizes="(max-width: 768px) 100vw, 580px" className="h-56 w-full object-cover" />
              <div className="p-7 sm:p-8">
                <p className="text-[13px] font-bold tracking-wide text-fechou uppercase">Com a ClinIA</p>
                <ol className="mt-4 space-y-3 text-[17px] leading-[1.5] text-texto-2">
                  <li><b className="text-black">Sexta, 8h:</b> o nome dele aparece na tela da secretária: “perguntou o valor há 3 dias”.</li>
                  <li><b className="text-black">8h02:</b> um toque, a mensagem pronta, uma palavra ajustada, enviada.</li>
                  <li><b className="text-black">8h12:</b> “Bom dia! Pode marcar sim. Quinta de manhã dá?”</li>
                </ol>
                <div className="mt-6 font-display text-3xl font-bold text-fechou">R$ 8.400 na agenda</div>
              </div>
            </div>
          </div>
          <p data-surge className="mx-auto mt-14 max-w-[760px] text-center font-display text-[clamp(26px,3.2vw,40px)] leading-[1.15] font-bold">
            Ninguém perde paciente por atender mal. Perde por esquecer de chamar de volta.
          </p>
        </Container>
      </section>

      {/* 4 · Como funciona (telas) */}
      <section id="telas">
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao
            titulo="O dia da secretária com a ClinIA."
            subtitulo="Ela abre a tela, chama quem está esperando e vê quem confirmou para amanhã. A dona olha os números no fim do mês."
          />
          <div className="mt-16 flex flex-col gap-24">
            <Tela
              selo="1 · Um toque"
              titulo="A mensagem já vem pronta."
              texto="Ao tocar em “Chamar no WhatsApp”, a conversa do paciente abre dentro da ClinIA, com um texto escrito para o motivo dele. A secretária ajusta uma palavra e envia pelo número da clínica."
              pontos={["Um texto para cada motivo: valor, pacote parado, falta, retorno", "Ela lê e ajusta antes de enviar", "Fica registrado quem foi chamado e quando"]}
              tela={<TelaMensagem />}
            />
            <Tela
              inverter
              selo="2 · Pacientes"
              titulo="Quem está mais perto de escapar vem primeiro."
              texto="Todo paciente aparece em uma frase, com o que aconteceu e há quantos dias. A secretária não precisa lembrar de ninguém: ela começa pelo primeiro da lista e desce."
              pontos={["Alguém pediu valor? Nome, telefone e tratamento, e ele já entra na lista para ser chamado no 1º, 3º e 7º dia", "Quem fechou só uma parte do plano aparece com o que falta", "Anotações que ajudam a fechar: “tem medo de agulha”, “só pode à tarde”"]}
              tela={<TelaPacientes />}
            />
            <Tela
              selo="3 · Quem volta"
              titulo="A semana inteira, e quem ainda não tem horário."
              texto="No fim da tarde, a ClinIA pergunta sozinha aos pacientes de amanhã se eles vêm. Quem confirmou, quem quer remarcar e quem não respondeu aparecem na mesma tela."
              pontos={["Os horários livres aparecem, e ela marca com um toque", "Quem faltou volta para a lista de chamar", "Calendário por dia, por semana e por profissional"]}
              tela={<TelaQuemVolta />}
            />
            <Tela
              inverter
              selo="4 · Resultados"
              titulo="No fim do mês, você sabe a verdade."
              texto="A tela abre com uma frase: quanto voltou só porque alguém chamou de novo. Embaixo, quanto ainda espera resposta e quanto ficou parado no meio."
              pontos={["O nome de quem voltou, para você conferir", "O que a equipe fez: quantos chamou e quantos confirmou", "Relatório em PDF para guardar"]}
              tela={<TelaResultados />}
            />
          </div>
          <div data-surge className="mt-20 flex flex-col items-center gap-3 text-center">
            <BotaoDiagnostico local="telas" />
            <p className="text-sm text-suave">Demonstração com pacientes fictícios. A sua é montada com os seus.</p>
          </div>
        </Container>
      </section>

      {/* 5 · Calculadora */}
      <section id="calculadora" className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <Calculadora />
        </Container>
      </section>

      {/* 6 · Odontologia e estética */}
      <section>
        <Container className="py-20 sm:py-[120px]">
          <TituloSecao titulo="Montada para a sua especialidade." subtitulo="Os motivos que aparecem na lista são os da sua clínica." />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {[
              {
                t: "Odontologia",
                img: "/home/dentista.webp",
                itens: ["Perguntou o valor do implante há 3 dias", "Fez a primeira fase do plano e parou", "Manutenção do aparelho atrasada", "Faltou à consulta de ontem"],
              },
              {
                t: "Estética",
                img: null,
                itens: ["Parou o protocolo na sessão 4 de 10", "Fez a avaliação e não fechou", "Retorno do botox vencendo", "Sumiu há 60 dias"],
              },
            ].map((c, i) => (
              <div key={c.t} data-surge style={atraso(i * 120)} className="rounded-4xl border border-black/8 bg-papel p-7 sm:p-9">
                <div className="flex items-center gap-4">
                  {c.img ? (
                    <Image src={c.img} alt="" width={160} height={160} sizes="64px" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-black text-creme"><Marca className="h-8 w-8" /></span>
                  )}
                  <h3 className="text-[28px] font-bold">{c.t}</h3>
                </div>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {c.itens.map((m) => (
                    <li key={m} className="rounded-2xl bg-creme px-4 py-3 text-[16px] font-semibold">{m}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 7 · Do lado do sistema */}
      <section className="bg-black text-creme">
        <Container className="flex flex-wrap items-center gap-12 py-20 sm:py-28">
          <div className="min-w-0 flex-[1_1_420px]">
            <h2 data-surge className="titulo-secao">Você não precisa trocar de sistema.</h2>
            <p className="mt-5 max-w-[560px] text-lg leading-[1.6] text-claro sm:text-[19px]">
              A ClinIA fica do lado do que a clínica já usa para agenda e prontuário. Ela cuida de uma coisa que nenhum deles faz por você: lembrar quem chamar de volta, todo dia.
            </p>
          </div>
          <div data-surge className="grid min-w-0 flex-[1_1_420px] gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-noite-2 p-7">
              <div className="text-[13px] font-bold tracking-wide text-claro-3 uppercase">Sistemas completos</div>
              <div className="mt-3 font-display text-[40px] leading-none font-bold">~R$ 350<span className="text-lg text-claro-3">/mês</span></div>
              <p className="mt-3 text-[15px] leading-[1.5] text-claro-2">Pedem para trocar tudo, migrar pacientes e treinar a equipe de novo.</p>
            </div>
            <div className="rounded-3xl bg-creme p-7 text-black">
              <div className="text-[13px] font-bold tracking-wide text-duvida uppercase">ClinIA</div>
              <div className="mt-3 font-display text-[40px] leading-none font-bold">{oferta.mensal}<span className="text-lg text-suave">/mês</span></div>
              <p className="mt-3 text-[15px] leading-[1.5] text-texto-2">Entra do lado do que você já tem, em 7 dias, com uma chamada de 30 minutos.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* 8 · Quem monta + 7 dias */}
      <section id="como">
        <Container className="py-20 sm:py-[120px]">
          <div className="flex flex-wrap items-center gap-10">
            <span className="grid h-28 w-28 shrink-0 place-items-center rounded-full bg-black text-creme sm:h-36 sm:w-36" aria-hidden>
              <Marca className="h-16 w-16 sm:h-20 sm:w-20" />
            </span>
            <div className="min-w-0 flex-[1_1_480px]">
              <h2 data-surge className="titulo-secao">Quem monta a sua ClinIA sou eu.</h2>
              <p className="mt-5 max-w-[640px] text-lg leading-[1.6] text-texto-2 sm:text-[19px]">
                Oi, eu sou o Lucas, da Cria. Não tem central de atendimento nem robô te respondendo. Sou eu que converso com você, monto a ClinIA com os tratamentos e valores da sua clínica e fico do lado da sua equipe nos primeiros dias.
              </p>
            </div>
          </div>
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

      {/* 9 · Oferta de fundador */}
      <section id="preco" className="bg-creme-2">
        <Container className="py-20 sm:py-[120px]">
          <div data-surge className="mx-auto max-w-[760px] overflow-hidden rounded-5xl border-2 border-black bg-papel">
            <div className="bg-black px-7 py-4 text-center text-sm font-bold tracking-wide text-[#ffd60a] uppercase sm:px-10">
              Condição de fundador · só {oferta.vagas} vagas {oferta.prazo}
            </div>
            <div className="p-7 sm:p-10">
              <h2 className="text-center font-display text-[clamp(30px,4vw,46px)] leading-[1.05] font-bold">
                Use {oferta.diasGratis} dias antes de pagar qualquer coisa.
              </h2>
              <p className="mx-auto mt-4 max-w-[540px] text-center text-lg leading-[1.55] text-texto-2">
                Eu monto a ClinIA com os pacientes e valores da sua clínica. Vocês usam {oferta.diasGratis} dias. Se fizer sentido, continua. Se não, você não paga nada.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl bg-fechou-bg p-5 text-center">
                  <div className="font-display text-[34px] leading-none font-bold text-fechou">R$ 0</div>
                  <div className="mt-2 text-sm font-semibold text-fechou-forte">nos primeiros {oferta.diasGratis} dias</div>
                </div>
                <div className="rounded-3xl bg-creme p-5 text-center">
                  <div className="font-display text-[34px] leading-none font-bold">{oferta.implantacao}</div>
                  <div className="mt-2 text-sm font-semibold text-texto-2">implantação, uma vez</div>
                </div>
                <div className="rounded-3xl bg-creme p-5 text-center">
                  <div className="font-display text-[34px] leading-none font-bold">{oferta.mensal}<span className="text-base text-suave">/mês</span></div>
                  <div className="mt-2 text-sm font-semibold text-texto-2">para ficar no ar, com suporte</div>
                </div>
              </div>
              <ul className="mt-8 flex flex-col gap-3.5 text-[16px]">
                {oferta.inclui.map((i) => (
                  <ItemCheck key={i}>{i}</ItemCheck>
                ))}
              </ul>
              <p className="mt-7 rounded-2xl bg-creme px-5 py-4 text-[15px] leading-[1.5] text-texto-2">
                Por que só {oferta.vagas} vagas? Porque eu monto cada uma pessoalmente e acompanho de perto. Em troca da condição de fundador, peço o seu depoimento depois de usar.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3">
                <BotaoLink href={linkWhatsapp(mensagens.oferta)} externo evento="whatsapp_click" params={{ local: "oferta" }} className="w-full sm:w-auto">
                  <IconeWhatsapp /> Quero uma vaga de fundador
                </BotaoLink>
                <p className="text-center text-sm text-suave">A ClinIA não traz paciente novo. Ela recupera quem já pediu o valor.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 10 · Dúvidas */}
      <section id="duvidas">
        <div className="mx-auto max-w-[820px] px-5 py-20 sm:px-6 sm:py-[120px]">
          <h2 data-surge className="titulo-secao mb-8">Dúvidas comuns</h2>
          <Faq itens={faq} />
        </div>
      </section>

      {/* 11 · Quiz + fecho da VSL */}
      <section id="contato" className="bg-black text-creme">
        <div className="mx-auto flex max-w-[900px] flex-col items-center px-5 py-20 text-center sm:px-6 sm:py-[120px]">
          <Marca className="h-20 w-20" traco={6} />
          <p className="mt-8 max-w-[720px] font-display text-[clamp(30px,4.4vw,54px)] leading-[1.08] font-bold">
            Amanhã alguém vai pedir um orçamento na sua clínica.{" "}
            <span className="text-[#ffd60a]">A pergunta é se alguém vai lembrar de chamar de volta.</span>
          </p>
          <p className="mt-6 mb-9 max-w-[640px] text-lg text-claro-2">
            Responda 3 perguntas. A conversa já chega no meu WhatsApp com as suas respostas, e eu te respondo pessoalmente.
          </p>
          <Quiz />
        </div>
      </section>

      {/* 12 · Materiais */}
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
