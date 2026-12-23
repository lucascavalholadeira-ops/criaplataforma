/** Textos e dados da página da ClinIA (home). */

export const vsl = {
  /** Troque para true quando /public/vsl/clinia.mp4 existir. */
  disponivel: true,
  src: "/vsl/clinia.mp4",
  /** Primeiro quadro do vídeo, mostrado enquanto ele carrega. */
  poster: "/vsl/clinia.jpg",
  duracao: "1:51",
};

export const mensagens = {
  diagnostico:
    "Oi, Lucas! Vi o vídeo da ClinIA e quero ver como ela funciona na minha clínica. No último mês passamos ___ orçamentos e fecharam ___.",
  cabecalho: "Oi, Lucas! Vim pelo site da ClinIA e quero conversar.",
  oferta: "Oi, Lucas! Quero uma das vagas de fundador da ClinIA. No último mês passamos ___ orçamentos e fecharam ___.",
  lucas: "Oi, Lucas! Vim pelo site da ClinIA e tenho uma dúvida.",
};

export const oferta = {
  vagas: 3,
  prazo: "até janeiro",
  diasGratis: 7,
  implantacao: "R$ 248",
  mensal: "R$ 100",
  inclui: [
    "ClinIA com o nome, os tratamentos e os valores da sua clínica",
    "Acesso para a dona ou o dono e para a secretária",
    "Mensagens prontas para cada motivo (valor, pacote parado, falta, retorno)",
    "Confirmação automática das consultas de amanhã",
    "Treinamento de 30 minutos com a sua equipe",
    "Eu do seu lado nos primeiros dias",
  ],
};

export const faq = [
  {
    p: "Preciso trocar o sistema que a clínica já usa?",
    r: "Não. A ClinIA fica do lado do que você já usa para agenda e prontuário. Ela cuida de uma coisa só: quem pediu o valor, quem parou no meio e quem precisa ser chamado hoje.",
  },
  {
    p: "Preciso trocar o número de WhatsApp?",
    r: "Não. As mensagens saem pelo número que a clínica já usa.",
  },
  {
    p: "O WhatsApp da clínica pode ser bloqueado?",
    r: "A ClinIA não dispara propaganda em massa. Ela deixa a mensagem pronta e a sua equipe envia uma por uma, como já faz hoje. Para o paciente, só uma mensagem sai sozinha: a pergunta se ele vem na consulta de amanhã, e só para quem já está marcado.",
  },
  {
    p: "Minha secretária vai conseguir usar?",
    r: "Se ela usa WhatsApp, usa a ClinIA. Ela abre a tela Hoje, lê a frase de cada paciente e toca em “Chamar no WhatsApp”. O treinamento é uma chamada de 30 minutos.",
  },
  {
    p: "Serve para odontologia e para estética?",
    r: "Sim. Eu monto com os seus tratamentos: implante, aparelho e clareamento, ou protocolo, botox e pacote de sessões.",
  },
  {
    p: "A ClinIA traz paciente novo?",
    r: "Não, e prefiro ser honesto. Ela recupera quem já pediu o valor, quem parou no meio e quem faltou. Se você precisa de mais gente chegando, a gente conversa sobre isso separado.",
  },
  {
    p: "Como funcionam os 7 dias grátis?",
    r: "Eu monto a ClinIA com os pacientes e valores da sua clínica e vocês usam 7 dias sem pagar nada. Se fizer sentido, aí entram a implantação e a mensalidade. Se não fizer, você não paga.",
  },
  {
    p: "Funciona no computador e no celular?",
    r: "Sim. Abre no navegador, sem instalar nada. A secretária costuma usar no computador e a dona olha os números pelo celular.",
  },
  {
    p: "Os dados dos pacientes ficam seguros?",
    r: "Cada clínica tem a sua ClinIA, separada das outras. Só a sua equipe vê os seus pacientes.",
  },
];

export const passos = [
  { titulo: "Uma conversa de 20 minutos", texto: "Você me conta quantos orçamentos passa e quantos fecham. Eu te mostro onde eles estão parando." },
  { titulo: "Eu monto a sua ClinIA", texto: "Com os seus tratamentos, valores e pacientes. Nada de sistema genérico." },
  { titulo: "30 minutos com a secretária", texto: "Numa chamada, ela aprende a abrir a tela Hoje e chamar quem está esperando." },
  { titulo: "7 dias usando, sem pagar", texto: "Vocês veem na tela quanto estava parado. Depois decidem se continuam." },
];

export const calculadora = {
  titulo: "Quanto está esperando resposta na sua clínica?",
  subtitulo: "Coloque os números do último mês. Leva 10 segundos e só você vê.",
  campos: {
    orcamentos: "Orçamentos passados por mês",
    ticket: "Valor médio de um tratamento",
    somem: "De cada 10, quantos somem depois do valor?",
  },
  resultadoAntes: "Todo mês, cerca de",
  resultadoDepois: "ficam esperando alguém chamar de volta.",
  recuperar: (mes: string, ano: string) => `Se a sua clínica recuperar só 1 a cada 5, são ${mes} a mais no mês. Em um ano, ${ano}.`,
  botao: "Quero ver quem são esses pacientes",
  aviso: "Estimativa feita só com os números que você colocou. Não é promessa de resultado.",
  mensagem: (orcamentos: number, ticket: string, parado: string) =>
    `Oi, Lucas! Fiz a conta no site da ClinIA: passamos ${orcamentos} orçamentos por mês, com valor médio de ${ticket}, e uns ${parado} ficam parados. Quero ver como a ClinIA funciona na minha clínica.`,
};

const fraseClinica: Record<string, string> = {
  Odontologia: "uma clínica odontológica",
  Estética: "uma clínica de estética",
  "As duas": "uma clínica de odontologia e estética",
};

const fraseQuem: Record<string, string> = {
  "Eu mesma(o)": "eu mesma(o) cuido do WhatsApp",
  "A secretária": "a secretária cuida do WhatsApp",
  "Mais de uma pessoa": "mais de uma pessoa cuida do WhatsApp",
  "Ninguém fixo": "ninguém fixo cuida do WhatsApp",
};

export const quiz = {
  titulo: "Vamos ver se a ClinIA serve para a sua clínica?",
  subtitulo:
    "3 perguntas, 20 segundos. A conversa já chega no meu WhatsApp com as suas respostas, e eu te respondo pessoalmente.",
  progresso: (atual: number, total: number) => `Pergunta ${atual} de ${total}`,
  voltar: "Voltar",
  perguntas: [
    { id: "clinica", pergunta: "Sua clínica é de…", opcoes: ["Odontologia", "Estética", "As duas"] },
    { id: "volume", pergunta: "Quantos orçamentos vocês passam por mês?", opcoes: ["Até 10", "10 a 30", "30 a 60", "Mais de 60"] },
    { id: "quem", pergunta: "Quem cuida do WhatsApp hoje?", opcoes: ["Eu mesma(o)", "A secretária", "Mais de uma pessoa", "Ninguém fixo"] },
  ],
  final: {
    titulo: "Pronto. Toque abaixo e a conversa já vai com as suas respostas.",
    botao: "Enviar no WhatsApp",
    refazer: "Refazer",
  },
  mensagem: (r: Record<string, string>) =>
    `Oi, Lucas! Vim pelo site da ClinIA. Tenho ${fraseClinica[r.clinica] ?? "uma clínica"}, passamos ${(r.volume ?? "").toLowerCase()} orçamentos por mês e ${fraseQuem[r.quem] ?? "o WhatsApp é dividido"}. Quero ver como a ClinIA funciona na minha clínica.`,
};
