/** Quiz de contato da ClinIA: perguntas, textos e regras usadas no site e no servidor. */

export const perguntas = [
  { id: "tipo", rotulo: "Tipo", pergunta: "Sua clínica é de quê?", opcoes: ["Odontologia", "Estética", "Outra"] },
  { id: "pedidos", rotulo: "Pedidos por semana", pergunta: "Quantas pessoas pedem valor por semana?", opcoes: ["Até 10", "10 a 30", "Mais de 30"] },
  { id: "dor", rotulo: "O que mais pesa", pergunta: "O que mais pesa hoje?", opcoes: ["Pedem valor e somem", "Faltam na consulta", "Não voltam para manutenção"] },
  { id: "quem", rotulo: "Quem responde", pergunta: "Quem responde o WhatsApp da clínica?", opcoes: ["O próprio dentista ou profissional", "A recepção", "Ninguém fixo"] },
] as const;

export type PerguntaId = (typeof perguntas)[number]["id"];
export type Respostas = Record<PerguntaId, string>;

export type DadosQuiz = Respostas & { nome: string; clinica: string; whatsapp: string };
export type RespostaQuiz = DadosQuiz & { id: string; data: string };

export const textosQuiz = {
  contato: "Para eu te chamar:",
  nome: "Seu nome",
  clinica: "Nome da clínica",
  whatsapp: "WhatsApp",
  whatsappExemplo: "(11) 98765-4321",
  enviar: "Enviar",
  enviando: "Enviando...",
  uso: "Usamos seus dados só para entrar em contato sobre a ClinIA.",
  erroNome: "Escreva o seu nome.",
  erroClinica: "Escreva o nome da clínica.",
  erroWhatsapp: "Confira o número: DDD e 9 dígitos.",
  erroEnvio: "Não consegui salvar agora. Toque em Enviar de novo.",
  erroLimite: "Recebi vários envios seguidos daqui. Espere alguns minutos e tente de novo.",
  obrigadoTitulo: "Recebi suas respostas.",
  obrigadoTexto: "Vou te chamar no WhatsApp em breve para mostrar como a ClinIA pode ajudar a sua clínica.",
};

/** 10 ou mais pedidos por semana: chamar primeiro. */
export const chamarPrimeiro = (r: Pick<Respostas, "pedidos">) => r.pedidos === "10 a 30" || r.pedidos === "Mais de 30";

const DDDS = new Set(
  "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "),
);

/** Só os dígitos do celular, sem o 55 do país. */
export function digitosCelular(valor: string) {
  let d = valor.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return d.slice(0, 11);
}

/** Máscara (11) 98765-4321, montada enquanto a pessoa digita. */
export function mascaraCelular(valor: string) {
  const d = digitosCelular(valor);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function celularValido(valor: string) {
  const d = digitosCelular(valor);
  return d.length === 11 && DDDS.has(d.slice(0, 2)) && d[2] === "9" && !/^(\d)\1+$/.test(d.slice(2));
}

/** Confere tudo o que chega do site. Devolve null se algo estiver faltando ou fora das opções. */
export function lerDadosQuiz(corpo: Record<string, unknown>): DadosQuiz | null {
  const texto = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  const dados = {
    nome: texto(corpo.nome, 80),
    clinica: texto(corpo.clinica, 100),
    whatsapp: digitosCelular(texto(corpo.whatsapp, 30)),
  } as DadosQuiz;
  if (dados.nome.length < 2 || dados.clinica.length < 2 || !celularValido(dados.whatsapp)) return null;
  for (const p of perguntas) {
    const r = corpo[p.id];
    if (typeof r !== "string" || !(p.opcoes as readonly string[]).includes(r)) return null;
    dados[p.id] = r;
  }
  return dados;
}
