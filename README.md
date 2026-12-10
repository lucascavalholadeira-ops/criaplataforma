# Cria — site (criaplataforma)

Site da Cria: Painel de Orçamentos e WhatsApp para pequenos negócios.
Reconstrução fiel do site original (sitecria.vercel.app), agora com o código-fonte versionado.

## Páginas

- `/` — home (calculadora, quiz que monta a mensagem do WhatsApp, materiais, dúvidas)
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
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Banco Upstash Redis (criadas automaticamente ao conectar o Upstash em Storage) |
| `NEXT_PUBLIC_SITE_URL` | Opcional. Endereço público (padrão `https://criaplataforma.vercel.app`) |

O `/admin` também permite baixar os contatos em planilha (CSV).

## Automação diária de Reels

Um agendado do Claude roda todo dia às 5h40 e usa este repositório como ponte:

1. Escreve os 2 roteiros e salva a narração em `automacao/roteiros/<id>.json` (`{"id","narracao"}`).
2. O GitHub Action `Voz Fish Audio` gera `automacao/audio/<id>.mp3` (segredo `FISH_AUDIO_API_KEY`).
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
