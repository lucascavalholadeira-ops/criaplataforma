---
name: "roteiro-com-juiz-cria"
description: "Escreve o roteiro do Reel do dia do @criadigitals com duas mentes: a criadora propõe temas e roteiros, e um juiz separado, com regras e pesos fixos, aprova ou barra antes de renderizar. Usa o histórico dos posts e um arquivo de lições que cresce a cada vídeo. Use em todo roteiro de Reel da Cria, na rotina diária ou à mão."
---

# Roteiro com juiz (@criadigitals)

## Por que esta skill existe

Feito à mão (nov até 09/12), quase todo vídeo falava de uma situação que TODO dentista ou harmonizadora vive toda semana: avaliação grátis, limpeza avulsa, botox que não volta, tratamento que para no meio, falta, indicação. Resultado previsível: tema amplo teve mediana de ~1.870 views, e só 2 de 18 ficaram abaixo de 1.000.

Com a rotina criando sozinha, ela passou a trocar o procedimento a cada vídeo para não repetir: aparelho, implante, bioestimulador, preenchimento, canal, placa de bruxismo. Procedimento nichado teve mediana de ~630 views, e 7 de 9 ficaram abaixo de 900. Tema de data (JANEIRO, PRESENTE, VERAO) teve mediana de 240. A fórmula do vídeo era a mesma: o que mudou foi o TEMA.

Faltavam três coisas, que esta skill resolve:
1. **Estudar antes de criar:** o histórico de todos os posts, com o tema classificado, lido antes de qualquer ideia.
2. **Um juiz que não muda de humor:** outra mente, com regras e pesos fixos, que lê só o roteiro e barra o que não serve ao público.
3. **Memória:** cada post gera uma previsão antes e uma conferência depois, e o que se confirma vira lição.

Regra-mãe: **o tema é sempre atrair mais pacientes ou manter os que a clínica já tem, numa situação que quase toda a profissão vive toda semana.** O formato e a voz continuam os das skills `reels-3d-virais-cria` e `copy-cria`.

## Onde fica cada coisa

Tudo em `automacao/aprendizado/` no repositório criaplataforma (público: só dados de conteúdo, nunca lead, cliente ou conversa).

| Arquivo | O que guarda | Quem escreve |
| --- | --- | --- |
| `historico.csv` | Uma linha por post: data, palavra, profissão, tema, amplitude (A/B/C), procedimento, molde, tipo de gancho, views 24 h e 48 h, envios ÷ views, salvos, comentários, nota do juiz, faixa prevista, acertou? | Etapa 1 e 7 |
| `ancoras.md` | 4 vencedores e 3 perdedores com o roteiro inteiro e as views. O juiz compara com eles. | Só com ok do Lucas |
| `juiz.md` | A rubrica do juiz (a seção "O juiz" abaixo), com número de versão. | Só com ok do Lucas |
| `licoes.md` | Lições confirmadas, uma linha cada, com o número que sustenta e a data. Máximo 25 linhas. | Etapa 7 |
| `previsoes.jsonl` | A previsão travada de cada post, gravada antes de postar. Nunca editar uma linha antiga. | Etapa 6 |
| `temas.md` | A lista de temas amplos, cinza e barrados (seção "Temas" abaixo). | Só com ok do Lucas |

## Etapas

### 1. Atualizar os dados
- Rodar o Action de métricas e dar `git pull`.
- Para cada post novo em `automacao/metricas.json`, acrescentar a linha em `historico.csv` (classificar tema e amplitude pela seção "Temas").
- Para cada post que já completou 48 h, preencher views 48 h e fazer a etapa 7 (conferência).

### 2. Estudar (antes de qualquer ideia)
Ler, nesta ordem: `licoes.md`, `historico.csv` inteiro, `ancoras.md`, os 3 últimos roteiros postados e `temas.md`.

Escrever 5 linhas, para uso próprio, antes de seguir:
1. Mediana dos últimos 10 posts e dos 10 anteriores.
2. Os 3 temas que mais renderam no histórico e há quantos dias cada um foi usado.
3. Os 3 piores e o que têm em comum.
4. O que `licoes.md` manda fazer ou evitar hoje.
5. Profissão do dia pelo calendário (seg a dom) e se é dia de venda da ClinIA.

### 3. Criar pautas (mente criadora)
A mente criadora pode ser criativa na cena que dói, no personagem, no ângulo, no objeto e nas frases. Não pode mudar o público, o formato nem o tema-mãe.

- Propor **3 pautas**, cada uma com: tema (da lista ampla), situação concreta de hoje, gancho falado (1ª frase), capa, referência que será adaptada (nossa ou de concorrente) e por quê.
- Pelo menos 1 pauta é remake de um dos 3 virais (ROSTO, DENTISTA, SORRISO) com cena nova, mesmo que o viral tenha sido usado há menos de 21 dias. **Tema amplo repetido com cena nova vale mais que tema novo e nichado.**
- Referência de concorrente só entra se a adaptação cair num tema amplo. Se a dor da referência só vira um procedimento nichado (ex.: massagem → placa de bruxismo), descartar a referência, não o tema.

### 4. Juiz de pauta
Chamar o juiz (ver "Como chamar o juiz") só com as 3 pautas. Ele aplica os portões 1 a 3 e dá a nota de Amplitude e Gancho. Seguir só com a pauta mais bem avaliada que passou nos portões. Se nenhuma passou, voltar à etapa 3 uma vez; se de novo nenhuma passar, usar o remake de viral.

### 5. Escrever o roteiro e passar no juiz
- Escrever o roteiro completo com a skill `reels-3d-virais-cria` e os filtros da `copy-cria`, e rodar `python3 automacao/scripts/validar.py <id>` até 0 erros.
- Chamar o juiz com o roteiro completo.
- **Aprovado:** todos os portões ok e nota 72 ou mais (tema cinza precisa de 78 ou mais). Seguir para o render.
- **Reprovado:** a mente criadora reescreve só o que o juiz apontou e chama o juiz de novo. No máximo 2 reescritas. Se ainda reprovar, voltar à etapa 3 com outra pauta. Se o dia acabar sem aprovado, usar o roteiro de maior nota e avisar o Lucas na mensagem: "o juiz não aprovou nenhum, este teve X".
- Nunca editar a nota do juiz, nunca pular o juiz e nunca chamar o juiz mais de 4 vezes por dia (evita "pescar" nota).

### 6. Previsão travada
Antes do render, gravar em `previsoes.jsonl` uma linha: `{"id", "data", "palavra", "tema", "amplitude", "nota_juiz", "faixa_prevista", "ancora_mais_parecida", "versao_juiz"}`. Faixas: `ate_500`, `500_1500`, `1500_3000`, `3000_mais`. A faixa sai da nota: abaixo de 60 = ate_500, 60 a 71 = 500_1500, 72 a 84 = 1500_3000, 85+ = 3000_mais. (Calibrado em 26/12 com 9 posts reais; revisar na etapa 8.) Essa linha não é editada depois.

Mandar ao Lucas, junto com o link do vídeo: tema, amplitude, nota do juiz com as 7 notas, faixa prevista e a âncora mais parecida.

### 7. Conferência (48 h depois do post)
- Comparar views 48 h com a faixa prevista e marcar `acertou` em `historico.csv`.
- Escrever em `licoes.md` só o que os números sustentam: uma linha com data, o que aconteceu, o número e o que fazer na próxima. Uma lição nova só entra se pelo menos 2 posts apontam a mesma coisa. Lição que os dados desmentirem sai do arquivo.
- Semanas de 23/12 a ~10/01 (recesso das clínicas): comparar só com posts da mesma semana e não tirar lição de um número baixo sozinho.

### 8. Mudar o juiz (raro e com o Lucas)
O juiz só muda quando errou 3 vezes seguidas na mesma direção (ex.: previu 1.500+ e veio abaixo de 500 três vezes). Aí:
1. Escrever a mudança proposta (qual peso ou portão, por quê, com os 3 casos).
2. Dar nota de novo, às cegas, aos últimos 15 posts com a rubrica nova e com a antiga.
3. A nova só vale se ordenar melhor os 15 posts pelas views reais.
4. Mandar ao Lucas e só gravar `juiz.md` com o ok dele, subindo a versão.

## O juiz

### Como chamar o juiz
- Sempre um **subagente novo** (ferramenta Agent), sem a conversa da mente criadora.
- O juiz recebe só: o texto desta seção ("O juiz"), a seção "Temas", `ancoras.md`, `virais-concorrentes.md`, a tabela "Preços de referência" do cérebro e o roteiro (ou as pautas). Não recebe o raciocínio da criadora, a referência usada, as views de nenhum post novo nem a opinião de ninguém.
- Trocar a palavra-chave do CTA por PALAVRA antes de mandar.
- Pedir a resposta neste JSON e nada mais:
  `{"portoes": {"P1": "ok|falhou: motivo", ...}, "notas": {"amplitude": n, "gancho": n, "dor": n, "storytelling": n, "cta": n, "viral": {"linguagem": n, "hook": n, "historia": n, "cta": n}, "compartilhar": n}, "soma": n, "total": n, "ancora_mais_parecida": "NOME", "veredito": "aprovado|reprovado", "corrigir": ["até 3 mudanças concretas"]}`

### Portões (qualquer um que falhar = reprovado, sem nota)
- **P1 Tema-mãe:** o vídeo é sobre a clínica ter mais pacientes ou manter os que já tem (agenda, retorno, fechamento, indicação, faturamento). Dito já na 1ª frase.
- **P2 Amplitude:** a situação da 1ª frase acontece com pelo menos 8 de cada 10 dentistas (ou harmonizadoras) todo mês. Tema da lista "Barrados" falha aqui.
- **P3 Hoje, não em data:** o tema, a promessa e a capa não dependem de mês, estação, Natal, fim de ano ou data futura. Um mês citado de passagem numa frase da conta ("em dezembro, metade some", como no ROSTO) não reprova.
- **P4 Fórmula:** `validar.py` com 0 erros (a mente criadora confirma antes de chamar o juiz).
- **P5 Conta que fecha:** os números da abertura e do fim batem entre si e os preços estão dentro de "Preços de referência" do cérebro (mandar essa tabela junto ao juiz).
- **P6 Regras CFO e CDC:** sem antes e depois de paciente, sem "plano odontológico", sem promessa de resultado.
- **P7 Produto obrigatório (pedido do Lucas, 26/12; Elúnia desde 29/12):** o sistema do vídeo (campo `produto` do episódio: ClinIA quando vazio, Elúnia quando "elunia") aparece como o que resolve uma peça e o roteiro mostra a parte automática dele. ClinIA: avisa quem esfriou, deixa pronta a mensagem pra chamar de volta e tem a frase "eu monto na sua clínica". Elúnia: responde no WhatsApp na hora, mostra horários, marca na agenda ou lembra, "só do jeito que você deixar", sem "eu monto". Sem isso, reprovado.

### Notas (versão 3 de 31/12: soma de 110 pontos, total = soma ÷ 1,1, arredondado)
Pedido do Lucas (31/12): o critério de parecer com os nossos virais (Proximidade, 10) saiu. Entrou **Qualidade viral (20)**, calibrada nos 20 Reels mais virais dos concorrentes do nicho (lista em `virais-concorrentes.md`). Os outros seis critérios ficam com os mesmos pesos. Como a soma vai a 110, o total é convertido para 0 a 100, e o corte de 72 e as faixas de previsão continuam os mesmos.

| Critério | Peso | O que vale nota alta | O que vale nota baixa |
| --- | --- | --- | --- |
| Amplitude | 25 | Situação que todo dentista vive toda semana (avaliação, limpeza, orçamento, falta, retorno, tratamento parado, indicação; botox na harmonização) | Procedimento que só parte da profissão faz ou faz pouco (cinza: 10 a 15; barrado nem chega aqui) |
| Gancho | 20 | Em 1 segundo e sem som dá para entender a profissão e a decisão (ex.: "Se eu fosse dentista hoje, eu não fazia mais avaliação de graça") | Precisa de 2 frases para entender; abre por objeto ou termo técnico |
| Dor de hoje | 15 | Perda concreta em R$ ou pacientes, dos dois lados da conta, numa cena que a profissional viveu esta semana | Dor vaga, futura ou que só um especialista sente |
| Storytelling e copy | 15 | Um fio só do gancho ao fim: personagem, perda, virada, peças ligadas por "mas / então", frases curtas e simples, sem cara de IA (filtros da copy-cria) | Frases soltas, troca de assunto entre 4 e 12 s, jargão, frase copiada de outro vídeo |
| CTA | 10 | Dá vontade de comentar a palavra, seguir o perfil e chamar no contato: a promessa do segredo é concreta e a entrega parece valer a pena | CTA genérico, promessa vaga, nada que faça querer o material |
| **Qualidade viral** | **20** | Linguagem, hook, história e CTA no nível dos 20 virais dos concorrentes (régua abaixo) | Texto de "aula" ou de anúncio, sem cena, sem frase real de cliente |
| Vontade de mandar pra colega | 5 | Uma frase de virada que uma dentista mandaria pra outra | Nenhuma frase que alguém repetiria |

### Qualidade viral: régua dos concorrentes (4 partes de 5 pontos)
Os 20 virais da régua são os 20 Reels com maior múltiplo da mediana do próprio perfil nos últimos 45 dias de `referencias/concorrentes.json` (leitura de 31/12): 8 do Willian Muller na série "como é por dentro" (tatuador 72×, lash 55×, dentista 44×, cabeleireira 35×, designer de sobrancelha 15×, barbeiro 14×, trancista 14×, manicure 12×), 3 do Gabriel Tomaz (vídeo sem fala 186×, "Comenta GAME" 89× com 3 mil comentários, tier list 10×), 4 do Dental CEO Podcast (12× a 54×, perfil pequeno), 2 da Gracie Chavez (15× e 28×), Terri Ross (18×), Marco Lamaia (13×) e MedSpa Magic (10×). O que os de cima têm em comum:

| Parte | 5 pontos (nível Willian / Gabriel) | 2 a 3 pontos | 0 a 1 ponto |
| --- | --- | --- | --- |
| Linguagem | Fala de conversa, frases de 4 a 12 palavras, nada abstrato: corpo, objeto, hora e número físico ("às seis da tarde o pé já não cabe no tênis"; "o motorzinho gira quatrocentas mil vezes por minuto"). Usa as palavras que o profissional usa no dia. | Simples, mas com frases de lista ou de explicação ("Esse é o X. Então você Y.") repetidas sem variar | Jargão, termo de marketing, frase longa, cara de IA |
| Hook | A 1ª frase já é uma cena estranha ou curiosa que o profissional reconhece e quer ver o fim ("Você monta uma pessoa pra passar o dia inteiro trabalhando dentro de uma boca"; "O El Gato tá sofrendo ao vivo…"). Promessa de lista ou de virada na mesma frase ou na seguinte. | Profissão e tema claros, mas sem estranhamento: dá para adivinhar o resto | Abre por contexto, número solto ou pergunta genérica |
| História | Uma linha do tempo concreta (manhã, tarde, noite, ou etapa por etapa), cada frase puxa a próxima com "Só que", "Então", "Aí"; termina numa virada com a frase real que o cliente diz, entre aspas ("Meu primo faz por cinquenta"; "Nada contra você, doutor, mas eu odeio dentista"). | Tem fio e personagem, mas as peças parecem passos de manual | Lista de dicas soltas ou explicação |
| CTA | O fim vira identidade e motivo para mandar ("Agora você sabe como é um dentista por dentro"; legenda "Manda pro dentista que já ouviu…") ou palavra-chave com entrega concreta e curiosa ("Comenta GAME que eu te mando"). | Palavra-chave com promessa razoável | Pedido genérico de curtir e seguir, sem motivo |

Notas de calibração: Willian dentista = 20; Willian cabeleireira ou Gabriel Hormozi = 15 a 17; Gracie Chavez (lista "here's everything we do") = 10; Dental CEO (fala de podcast) = 5; os nossos ROSTO e DENTISTA ficam por volta de 12 a 14 (hook e conta fortes, peças com cara de manual). O roteiro não precisa copiar o formato "por dentro": vale a qualidade da escrita, não o molde.

### Comparação com as âncoras (só informativa desde 31/12)
Depois das notas, o juiz diz de qual âncora o roteiro está mais perto. Desde a versão 3 isso não reprova sozinho: serve para calibrar Amplitude e Dor. O veredito é só portões + total.

### Como o juiz decide uma nota
- Cada nota é dada comparando com as âncoras, não no vazio: "a amplitude deste é igual à do SORRISO (25), à do DURAR (20) ou à de um bioestimulador (8)?" A Qualidade viral é comparada com a régua dos concorrentes, não com as âncoras.
- Texto mais longo não ganha ponto.
- Na dúvida entre duas notas, a menor.

## Temas

**Amplos (prioridade):** avaliação grátis × paga · limpeza ou consulta avulsa × programa do ano · paciente que não volta depois do tratamento · tratamento que para no meio · falta e remarcação · paciente que pediu valor e sumiu (como peça, não como gancho de venda) · indicação e família · restauração avulsa × tratamento completo · clareamento avulso × programa · harmonização: botox avulso × plano do ano, botox que não volta no 4º mês, preço comparado com outra clínica.

**Cinza (no máximo 1 por semana, e só se a nota passar):** implante, aparelho, lente, bioestimulador, preenchimento, protocolo de pele.

**Barrados:** procedimento de especialista ou eventual como tema central: placa de bruxismo, canal e coroa, prótese, cirurgia, fio, skinbooster e afins. Tema de data ou estação. Orçamento no WhatsApp como gancho de abertura.

**Calendário:** continua o do README (segunda remake de viral, terça harmonizadora, quarta venda da ClinIA, resto dentista). Na quarta, a venda entra dentro de um tema amplo (paciente que não volta), com o painel na 6ª peça.

## O que esta skill não faz
- Não posta nem aprova post. O "aprovado" continua sendo do Lucas.
- Não muda o juiz, as âncoras nem a lista de temas sem o ok do Lucas.
- Não grava no repositório nada de lead, cliente ou conversa.
