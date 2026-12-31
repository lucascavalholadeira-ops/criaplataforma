# Juiz dos roteiros · versão 3 (31/12/2026)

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

