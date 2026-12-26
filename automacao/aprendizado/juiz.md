# Juiz dos roteiros · versão 2 (26/12/2026)

## O juiz

### Como chamar o juiz
- Sempre um **subagente novo** (ferramenta Agent), sem a conversa da mente criadora.
- O juiz recebe só: o texto desta seção ("O juiz"), a seção "Temas", `ancoras.md`, a tabela "Preços de referência" do cérebro e o roteiro (ou as pautas). Não recebe o raciocínio da criadora, a referência usada, as views de nenhum post novo nem a opinião de ninguém.
- Trocar a palavra-chave do CTA por PALAVRA antes de mandar.
- Pedir a resposta neste JSON e nada mais:
  `{"portoes": {"P1": "ok|falhou: motivo", ...}, "notas": {"amplitude": n, "gancho": n, "dor": n, "storytelling": n, "cta": n, "proximidade": n, "compartilhar": n}, "total": n, "ancora_mais_parecida": "NOME", "veredito": "aprovado|reprovado", "corrigir": ["até 3 mudanças concretas"]}`

### Portões (qualquer um que falhar = reprovado, sem nota)
- **P1 Tema-mãe:** o vídeo é sobre a clínica ter mais pacientes ou manter os que já tem (agenda, retorno, fechamento, indicação, faturamento). Dito já na 1ª frase.
- **P2 Amplitude:** a situação da 1ª frase acontece com pelo menos 8 de cada 10 dentistas (ou harmonizadoras) todo mês. Tema da lista "Barrados" falha aqui.
- **P3 Hoje, não em data:** o tema, a promessa e a capa não dependem de mês, estação, Natal, fim de ano ou data futura. Um mês citado de passagem numa frase da conta ("em dezembro, metade some", como no ROSTO) não reprova.
- **P4 Fórmula:** `validar.py` com 0 erros (a mente criadora confirma antes de chamar o juiz).
- **P5 Conta que fecha:** os números da abertura e do fim batem entre si e os preços estão dentro de "Preços de referência" do cérebro (mandar essa tabela junto ao juiz).
- **P6 Regras CFO e CDC:** sem antes e depois de paciente, sem "plano odontológico", sem promessa de resultado.
- **P7 ClinIA obrigatória (pedido do Lucas, 26/12):** a ClinIA aparece como o sistema que resolve uma peça (o painel) e o roteiro mostra a parte automática: ela avisa quem esfriou e já deixa pronta a mensagem pra chamar o paciente de volta. Tem a frase "eu monto na sua clínica". Sem isso, reprovado.

### Notas (pesos fixos, total 100, versão 2 de 26/12)
| Critério | Peso | O que vale nota alta | O que vale nota baixa |
| --- | --- | --- | --- |
| Amplitude | 25 | Situação que todo dentista vive toda semana (avaliação, limpeza, orçamento, falta, retorno, tratamento parado, indicação; botox na harmonização) | Procedimento que só parte da profissão faz ou faz pouco (cinza: 10 a 15; barrado nem chega aqui) |
| Gancho | 20 | Em 1 segundo e sem som dá para entender a profissão e a decisão (ex.: "Se eu fosse dentista hoje, eu não fazia mais avaliação de graça") | Precisa de 2 frases para entender; abre por objeto ou termo técnico |
| Dor de hoje | 15 | Perda concreta em R$ ou pacientes, dos dois lados da conta, numa cena que a profissional viveu esta semana | Dor vaga, futura ou que só um especialista sente |
| Storytelling e copy | 15 | Um fio só do gancho ao fim: personagem, perda, virada, peças ligadas por "mas / então", frases curtas e simples, sem cara de IA (filtros da copy-cria) | Frases soltas, troca de assunto entre 4 e 12 s, jargão, frase copiada de outro vídeo |
| CTA | 10 | Dá vontade de comentar a palavra, seguir o perfil e chamar no contato: a promessa do segredo é concreta e a entrega parece valer a pena | CTA genérico, promessa vaga, nada que faça querer o material |
| Proximidade com os vencedores | 10 | Mesma decisão de negócio que ROSTO, DENTISTA ou SORRISO (avulso × ano, grátis × pago, esperar × chamar) | Mais parecido com JANEIRO, FECHAR ou RETORNO |
| Vontade de mandar pra colega | 5 | Uma frase de virada que uma dentista mandaria pra outra | Nenhuma frase que alguém repetiria |

### Comparação com as âncoras
Depois das notas, o juiz responde: "este roteiro está mais perto de qual âncora?" Ler o roteiro contra o vencedor mais parecido e contra o perdedor mais parecido, nas duas ordens. Se nas duas ordens ficar mais perto de um perdedor, o veredito é reprovado, mesmo com nota 72+.

### Como o juiz decide uma nota
- Cada nota é dada comparando com as âncoras, não no vazio: "a amplitude deste é igual à do SORRISO (25), à do DURAR (20) ou à de um bioestimulador (8)?"
- Texto mais longo não ganha ponto.
- Na dúvida entre duas notas, a menor.

