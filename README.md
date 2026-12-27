# Cria — site (criaplataforma)

Site da Cria: Painel de Orçamentos e WhatsApp para pequenos negócios.
Reconstrução fiel do site original (sitecria.vercel.app), agora com o código-fonte versionado.

## Páginas

- `/` — home (calculadora, botões que abrem o WhatsApp do Lucas, materiais, dúvidas)
- `/painel` — apresentação do Painel de Orçamentos (com demonstração interativa no celular)
- `/material` — lista de materiais gratuitos com filtro por nicho
- `/material/[slug]` — página de cada material (carrossel das páginas + quiz de 6 perguntas que libera o PDF)
- `/privacidade` — política de privacidade
- `/admin` — painel com os contatos que baixaram materiais (protegido por senha)

## Tecnologias

Next.js (App Router) + TypeScript + Tailwind CSS v4. Contatos salvos no Upstash Redis.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha ADMIN_PASSWORD (e o Redis, se quiser testar o /admin)
npm run dev
```

## Onde mudar as coisas

| O quê | Arquivo |
| --- | --- |
| WhatsApp, Instagram, e-mail, IDs do Google Analytics / Meta Pixel | `lib/site.ts` |
| Materiais (título, páginas, PDF, tópicos) | `lib/materiais.ts` + arquivos em `public/materiais/` |
| Textos da calculadora e do quiz da home | `lib/textos.ts` |
| Dados de exemplo do painel | `lib/painel.ts` |
| Cores e fontes | `app/globals.css` (`@theme`) e `app/layout.tsx` |

### Adicionar um material novo

1. Coloque as imagens das páginas em `public/materiais/<pasta>/01.jpg, 02.jpg...` e o PDF em `public/materiais/<pasta>.pdf`.
2. Coloque a imagem de compartilhamento (1200×630) em `public/og/<slug>.png`.
3. Adicione um item em `lib/materiais.ts`. A página, a lista, a home e o sitemap se atualizam sozinhos.

## Variáveis de ambiente (Vercel)

| Variável | Para quê |
| --- | --- |
| `ADMIN_PASSWORD` | Senha do `/admin` |
| `TELEGRAM_BOT_TOKEN` | Robô do Telegram que avisava as respostas do quiz de contato (tirado em 27/12; `/admin/clinia` ainda mostra as respostas antigas) |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Banco Upstash Redis (criadas automaticamente ao conectar o Upstash em Storage) |
| `NEXT_PUBLIC_SITE_URL` | Opcional. Endereço público (padrão `https://criaplataforma.vercel.app`) |

O `/admin` também permite baixar os contatos em planilha (CSV).

## Automação diária de Reels

Um agendado do Claude roda todo dia às 5h40 e usa este repositório como ponte:

1. Escreve os 2 roteiros e salva a narração em `automacao/roteiros/<id>.json` (`{"id","narracao"}`).
2. O GitHub Action `Voz Fish Audio` gera `automacao/audio/<id>.mp3` (segredo `FISH_AUDIO_API_KEY`).
   - Desde 26/12: modelo `s3-pro-free` com direção de fala calma (o Lucas reprovou voz que soa gritada). A direção fica no próprio Action; o roteiro não leva tag.
3. O Claude renderiza o MP4 e salva em `public/reels/<id>.mp4` (link público no site).
4. Coloca cada vídeo em `public/automacao/fila.json` com `"aprovado": false`.
5. Gera o material e publica em `/material/<slug>`; a palavra entra em `public/automacao/palavras.json` (`palavras.PALAVRA = link` e `nomes.PALAVRA = "estratégia do ..."`). O n8n das DMs lê esse arquivo sozinho.
6. Depois que o Predestinado aprova, `aprovado` vira `true` e o n8n ("Publicar Reels", 9h e 15h) posta a partir do horário `quando`, até 24h depois.

O Vercel está ligado a este repositório: todo push na `main` publica o site.

Item da fila: `{"id","quando":"AAAA-MM-DD 09:00","video","capa","palavra","legenda","aprovado"}`.

### Postar na hora ou às 18h (Action "Postar Reel", desde 05/12/2026)
O n8n só posta às 9h e às 15h. Para postar fora disso, o Action `.github/workflows/postar-reel.yml` publica direto pela Graph API (segredo IG_ACCESS_TOKEN):
- Agora: `gh api -X POST repos/lucascavalholadeira-ops/criaplataforma/actions/workflows/postar-reel.yml/dispatches -f ref=main -f inputs[id]=<id>`
- Todo dia às 18h02 ele posta sozinho o item aprovado cujo `quando` já chegou (use `"quando": "AAAA-MM-DD 18:00"`).
- Só posta `aprovado: true` e não repete legenda já publicada (o n8n também pula o que o Action já postou).

### Fórmula obrigatória (desde 04/12/2026)

Todo episódio segue o guia "como criar um roteiro viral da Cria" (resumo no doc do projeto `claude/padrao-reels-3d-cria.md`). O modelo pronto é `automacao/episodios/_modelo-dentista.json` (adaptação do viral DENTISTA).

- `python3 automacao/scripts/validar.py <id>` confere: 300 a 330 palavras, gancho "Se eu fosse [profissão] hoje…", contraste "da outra rua", paradoxo "Menos X, mais Y", título "Estratégia pro…", "o primeiro passo não é", 7 peças no ritmo objeção → "Então você…" → "Essa é a…", peça 6 = Painel ("…com aviso de quem esfriou"), segredo como frase extra (cena `segredo`), CTA com "de graça" + "Curta e siga…", capa em pergunta, valor verde positivo, legenda com "Manda pra…", nome de personagem novo.
- `render.py` roda o validador e recusa o roteiro fora da fórmula (`--sem-validar` só para teste).
- Cena padrão: `automacao/render/estudio.html` (padrão do EP. 39: plataformas no quadro 0, consultório rosa isométrico, placas, painel na parede, confete, cadeado, caixa de comentário). Textos das plataformas em `estudio` (`esq`, `dir`, `nao_e`, `ganho`); objetos das peças: retrato, calendario, programa, parcela, celular, microfone, fila, relogio, painel, renovacao (campo `texto` opcional).
- Ordem das cenas: contraste → dinheiro → contraste (outra rua + paradoxo) → diorama (título) → diorama (não é) → 7 peças → painel (volta e alívio) → segredo → cta.
- O vídeo termina 0,7 s depois da última palavra (sem silêncio no fim).

### Sincronia e áudio (desde 10/12/2026)
- Cenas, legendas e efeitos usam o instante real de cada palavra (`automacao/scripts/alinhar.py`, reconhecimento de fala; o modelo de ~460 MB é baixado do GitHub na primeira vez e fica em `~/.cache/cria-asr`). Não voltar a estimar pelo tamanho do texto.
- O render para se menos de 80% das palavras do roteiro forem reconhecidas na locução (voz com defeito: gerar o MP3 de novo).
- Efeito sonoro só quando algo muda na tela, no instante da animação, bem abaixo da voz.
- Voz acelerada com `rubberband` (sem os engasgos do `atempo`) e volume final fixo com limitador (sem `loudnorm` dinâmico).

### Plano até 31/01/2027 (desde 15/12/2026)
Relatório e plano: https://claude.ai/artifact/4ShQ2HmsdveQjYgFjAmd4w

- **1 post por dia, às 9h** (antes eram 2). Calendário pelo dia do post:
  - Segunda: remake de um viral (DENTISTA, SORRISO ou ANUAL/ROSTO, em rodízio) com ângulo novo.
  - Terça: harmonizadora, só com tema de modelo de cobrança (botox avulso, avaliação grátis, sessão avulsa, por seringa), de preferência remake do ângulo de DURAR, ANUAL ou DESCANSO. Sexta passou para dentista em 23/12 (ver "Lições de 23/12").
  - Quarta: vídeo de venda da ClinIA (`"tipo": "venda"`, palavra **CLINIA**, sem material; CTA "Comenta CLINIA que eu monto a sua de graça pra você testar sete dias"; legenda com "Fica do lado do sistema que você já usa. São só 3 vagas de fundador até janeiro").
  - Quinta, sexta, sábado e domingo: dentista.
- **Tema:** atacar como a profissão cobra ou trabalha (avulso x programa, grátis x pago, todo mundo x filtrado). Temas de processo (falta, retorno, indicação, manutenção) compartilham menos: no máximo 1 por semana.
- **Gancho variado:** o validador recusa a mesma abertura nos 3 últimos episódios. Modelos: "Se eu fosse [profissão] hoje…", "[Profissão], [número] … e só [número] …", "Dois [profissionais], mesma rua, mesmo preço…", "Toda [profissão] já ouviu…", "O doutor [nome] / A doutora [nome] …". A primeira frase sempre chama a profissão pelo nome.
- **Capa:** alternar o modelo a cada semana ("A OU B?", "[NÚMERO] [COISA]: X OU Y?", "QUEM FATURA MAIS?"), sempre em pergunta.
- **Cena `clinia` obrigatória** logo depois do painel: uma frase com "eu monto" (ex.: "E esse painel existe. Se chama Clínia, e eu monto na sua clínica com os seus pacientes."). Mostra a tela "Hoje" da ClinIA; se existir `automacao/render/clinia.jpg` (print real 1440×900), usa o print. Campo opcional `clinia` no episódio: `{"nums": [[valor, rótulo, "v"?]x4], "linhas": [[iniciais, nome, motivo, valor]x3], "selo": "…"}`.
- **DM do material** (n8n) termina com a pergunta "De cada 10 pacientes que pedem orçamento aí, quantos fecham?"; **CLINIA** recebe só texto, sem link, com o diagnóstico: "Me conta quantos orçamentos você passou no último mês e quantos fecharam, que eu te mostro na sua tela da ClinIA quanto está parado. Depois eu monto a sua de graça pra você testar 7 dias…".

### Oferta de fundador e estudo de concorrentes (15/12/2026)
- **Fundador (3 vagas até janeiro):** 7 dias grátis + R$ 248 de implantação + R$ 100/mês, em troca de depoimento com nome e print. Nos vídeos, só "testar sete dias" e "3 vagas de fundador"; preço só na conversa.
- **Posicionamento:** "A ClinIA mostra todo dia quem pediu orçamento e esfriou, e te diz o que mandar." Fica do lado do sistema que a clínica já usa (não substitui agenda nem prontuário). Os sistemas grandes cobram perto de R$ 350/mês; a ClinIA, R$ 100.
- **Banco de ganchos de venda (quarta):** "Dentista: tem R$ 40 mil parados no seu WhatsApp e ninguém na clínica sabe."; "Dentista: se o paciente pediu orçamento e sumiu, o problema não é o preço."; "Harmonizadora: a paciente que pediu valor no WhatsApp tem 3 dias…". Sempre com a mensagem em dois celulares.
- **Evitar "vou pensar" como tema central** (já saturado); pode aparecer como uma das 5 peças.
- **Métrica principal: envios ÷ views.** Virais ficaram entre 5,7% e 6,7%; fracos, entre 0,9% e 2,2%. Abaixo de 2% em 24 h, o tema não volta.
- **Ainda não:** vídeo com a "secretária" (teste para depois de fechar o 1º cliente).

### Formato conversa (padrão desde 15/12/2026, EP. 59 em diante)
Pesquisa de dezembro: o maior vídeo do Willian no mês (18,3 mil, 159 comentários) abre com a mensagem real da cliente e dois celulares, a mesma mensagem respondida de dois jeitos; o do parceiro da WaSeller (246 mil) abre com o alerta do WhatsApp. Episódio com `"formato": "conversa"` (o validador e o render usam as regras abaixo; episódios antigos seguem o formato de 7 peças).

- **Gancho (cena `gancho`, até 32 palavras, ~8 s):** a mensagem que a profissional recebe todo dia aparece em dois celulares ("SÓ RESPONDE" x "FECHA"). Bloco `gancho`: `mensagem`, `errado`, `certo` (texto da tela pode ter R$ e números). Fala: "[Profissão], essa mensagem chegou pra duas clínicas no mesmo dia. Uma respondeu só o preço e nunca mais viu a paciente. A outra fechou [valor]."
- **Conta (cenas `dinheiro` + `contraste`, até 36 palavras, até 10 s):** plataformas com os números, personagem com nome novo, "da outra rua", "Menos X, mais Y".
- **Título (`diorama`):** "Estratégia pra [profissão] parar de…: cinco respostas." Sem a frase "o primeiro passo não é".
- **5 peças (até 30 palavras cada):** "Ela diz [objeção]. A doutora [nome] responde [errado], e [perde]. Então você [certo]. Essa é a [peça]." Cada item de `pecas` tem `chat` com `paciente`, `errado`, `certo` (balões; o errado leva ✗ e risco, o certo ✓). Manchete = a objeção entre aspas ("“VOU PENSAR”"). Uma peça é o painel: `"objeto": "painel", "clinia": true` (mostra a tela da ClinIA) e a fala "…num painel, com aviso de quem esfriou. Esse é o painel."
- **Fechamento:** `painel` (volta à conta), `clinia` ("E esse painel existe. Se chama Clínia, e eu monto na sua clínica…"), `segredo` (uma frase), `cta`.
- **Total:** 240 a 285 palavras (~70 s). Na tela, só a peça atual; manchete pula a cada frase; zoom a cada frase.
- **CTA de conteúdo:** "Comenta PALAVRA que eu te mando as respostas prontas de graça, passo a passo. Curta e siga para mais conteúdos sobre o seu negócio." Venda (quarta): "Comenta CLINIA que eu monto a sua de graça pra você testar sete dias. Curta e siga…".
- Modelo: `automacao/episodios/2026-12-16-v1.json`.

### Referências dos concorrentes (desde 17/12/2026)
Todo episódio é a adaptação de um vídeo que já viralizou (90% inspiração). O Action "Referências dos concorrentes" (18h17, antes da automação) lê os Reels dos perfis em `automacao/concorrentes.txt`, calcula curtidas ÷ mediana do próprio perfil e salva os que saíram da curva em `automacao/referencias/concorrentes.json`, com `folha.jpg` (12 quadros) e `transcricao.txt` por vídeo. As referências já usadas ficam em `automacao/referencias/usadas.json`. Desde 22/12/2026 a lista inclui 7 perfis estrangeiros do mesmo público (donos de clínica odonto e de harmonização, em inglês e espanhol); a transcrição detecta o idioma e o estudo guarda os 10 Reels que mais saíram da curva.

### Lições de 23/12/2026 (queda do VERAO e da CLINIA)
Os dois Reels de 22 e 23/12 caíram por causa do tema, não do formato: Molde B, ~95-100 s, 9h e 7 peças, igual a COMPLETO (1.424) e DESCANSO (1.220). VERAO fez 155 views em 28 h, e CLINIA (23/12) fez 181 em 4 h, os dois com zero compartilhamentos. Todo vídeo acima de mil teve 11 ou mais compartilhamentos.

- **Nada de data ou estação no tema:** dor de um mês que ainda vai chegar não prende. JANEIRO (551), PRESENTE (239) e VERAO (155) foram os piores. A abertura fala de uma dor que acontece hoje ("almoça em pé", "o print da clínica do shopping"). O validador recusa mês, verão, Natal, fim de ano e afins na abertura e na capa.
- **Tema campeão = paciente que não volta / avulso x plano:** ANUAL (4.401), DURAR (2.535), TERMINAR (2.236), SEMESTRE (1.436), COMPLETO (1.424). Na dúvida, é este.
- **Venda da ClinIA (quarta) dentro do tema campeão:** orçamento no WhatsApp como gancho rende pouco (FECHAR 380, MARCAR 437, CLINIA 329 em 16/12 e 181 em 23/12). Abrir pela dor do paciente que não volta e mostrar a ClinIA no painel (6ª peça) e na cena `clinia`, como no COMPLETO. Palavra CLINIA e CTA de venda continuam iguais. O banco de ganchos de venda acima fica para quando a ClinIA tiver caso real. O validador avisa quando a venda abre por orçamento ou WhatsApp.
- **Mais dentista:** de 7 a 22/12 a mediana foi 1.248 views no dentista e 531 na harmonizadora. Harmonizadora só na terça.
- **Fim de ano (23/12 a ~10/01):** muitas clínicas em recesso, então o alcance cai para todo mundo. Comparar cada vídeo só com os da mesma semana e não descartar um tema campeão por um número baixo nessas semanas. Meta continua 3 mil views por vídeo (cerca de um contato no WhatsApp a cada 3 mil).

### Skill com juiz (desde 26/12/2026)
Pedido do Lucas: os vídeos oscilavam porque a rotina trocava de procedimento a cada dia (tema nichado, mediana ~630 views) em vez de ficar nos temas amplos (mediana ~1.870). Desde 26/12 a rotina diária segue `automacao/aprendizado/SKILL.md`:

- **Estudo:** antes de criar, lê `automacao/aprendizado/historico.csv` (todo post com tema e amplitude), `licoes.md` e `ancoras.md`.
- **Mente criadora:** 3 pautas de tema amplo (`temas.md`), uma delas remake de ROSTO, DENTISTA ou SORRISO.
- **Juiz:** subagente separado que lê só o roteiro, `juiz.md`, `temas.md`, `ancoras.md` e `precos.md`. 7 portões (ClinIA com a mensagem automática é obrigatória) e 7 notas com pesos fixos. Aprova com 72 (tema cinza, 78).
- **Previsão travada** em `previsoes.jsonl` antes do post e **conferência de 48 h** em `historico.csv` e `licoes.md`.
- O juiz, os temas e as âncoras só mudam com o ok do Lucas.
- `validar.py` agora recusa tema barrado (bruxismo, canal, coroa, prótese, cirurgia, faceta...) na abertura e na capa, e avisa tema cinza.
- `metricas.py` puxa os 100 últimos posts.
