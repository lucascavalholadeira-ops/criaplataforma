"""Confere se o episódio segue a fórmula viral da Cria antes de gerar voz e vídeo.

Uso: python3 automacao/scripts/validar.py <id>      (sai com código 1 se houver erro)
Regras: guia "como criar um roteiro viral" (doc do projeto claude/padrao-reels-3d-cria.md).
"""
import json, os, re, sys, unicodedata

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NOMES_USADOS = ["marcelo", "rafael", "carla", "renata", "paula", "andre", "juliana", "fernanda", "patricia",
                "thiago", "mariana", "gustavo", "larissa", "bruno", "caio", "henrique", "bianca"]
CTA_FIXO = "curta e siga para mais conteudos sobre o seu negocio"


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


def anteriores_eps(ep_id, n):
    pasta = os.path.join(RAIZ, "automacao", "episodios")
    ids = sorted(a[:-5] for a in os.listdir(pasta) if a.endswith(".json") and not a.startswith("_") and a[:-5] < ep_id)
    return [json.load(open(os.path.join(pasta, f"{i}.json"))) for i in ids[-n:]]


# Tema (23/12/2026): dor de data ou de estação na abertura derruba o alcance (JANEIRO 551, PRESENTE 239,
# VERAO 155 views). A abertura fala de uma dor que acontece hoje, sem mês nem data. README, seção "Lições de 23/12".
SAZONAL = re.compile(r"\b(verao|natal|reveillon|ano novo|fim de ano|final de ano|carnaval|ferias|black friday|"
                     r"janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b")


# Temas (26/12/2026, skill roteiro-com-juiz-cria, automacao/aprendizado/temas.md): procedimento de especialista ou
# eventual como tema central derruba o alcance (procedimento nichado: mediana ~630 views; tema amplo: ~1.870).
BARRADOS = re.compile(r"\b(bruxismo|placas? de bruxismo|placa noturna|canal|canais|coroas?|proteses?|protocolo de protese|"
                      r"cirurgias?|extracao|siso|fios? de pdo|fios? de sustentacao|skinbooster|facetas?|lentes? de contato)\b")
CINZA = re.compile(r"\b(implantes?|aparelhos?|alinhador(es)?|bioestimulador(es)?|preenchimentos?|lentes?)\b")


def checar_tema(ep):
    erros, avisos = [], []
    F = ep["frases"]
    it = next((i for i, f in enumerate(F) if "estrategia pr" in norm(f["texto"])), 4)
    abertura = " ".join(f.get("texto", "") + " " + f.get("manchete", "") for f in F[:max(it, 1) + 1])
    m = SAZONAL.search(norm(abertura + " " + str(ep.get("capa", ""))))
    if m:
        erros.append(f'abertura ou capa com data/estação ("{m.group(0)}"): use uma dor que acontece hoje, sem mês nem data')
    mb = BARRADOS.search(norm(abertura + " " + str(ep.get("capa", ""))))
    if mb:
        erros.append(f'tema barrado na abertura ou capa ("{mb.group(0)}"): procedimento de especialista ou eventual. '
                     'Use um tema amplo de automacao/aprendizado/temas.md')
    mc = CINZA.search(norm(abertura + " " + str(ep.get("capa", ""))))
    if mc:
        avisos.append(f'tema cinza ("{mc.group(0)}"): no máximo 1 por semana e o juiz precisa dar 78 ou mais')
    if ep.get("tipo") == "venda" and re.search(r"orcamento|passa o valor|passar o valor|whatsapp", norm(F[0]["texto"])):
        avisos.append("venda com gancho de orçamento/WhatsApp rende pouco (FECHAR 380, CLINIA 329 e 181): "
                      "abra pela dor do paciente que não volta e mostre a ClinIA no painel")
    return erros, avisos


def validar_conversa(ep):
    """Formato "conversa" (dez/2026): gancho com a mensagem do paciente em dois celulares, plataformas até 10 s,
    5 peças em forma de conversa (paciente, resposta errada, resposta certa). README, seção "Formato conversa"."""
    erros, avisos = [], []
    F = ep["frases"]
    narr = " ".join(f["texto"] for f in F)
    n = len(narr.split()); nn = norm(narr)
    ref = ep.get("referencia") or {}
    lim_max, lim_peca = (350, 40) if ref.get("codigo") else (285, 30)  # referência longa (>90 s): duração ±15% da referência
    if not 240 <= n <= lim_max:
        erros.append(f"narração com {n} palavras (formato conversa: 240 a {lim_max}, uns 70 s)")
    if "..." in narr or "…" in narr:
        erros.append("narração com reticências (o Fish Audio falha)")
    if re.search(r"\d|R\$|%", narr):
        erros.append("números, R$ ou % na narração: escreva por extenso")
    g = ep.get("gancho") or {}
    if not all(g.get(k) for k in ("mensagem", "errado", "certo")):
        erros.append("falta o bloco 'gancho' com mensagem, errado e certo (os dois celulares)")
    gan = [f for f in F if f["cena"] == "gancho"]
    if not gan or F[0]["cena"] != "gancho":
        erros.append("o vídeo abre com a cena 'gancho' (a mensagem do paciente nos dois celulares)")
    for c, lim in (("gancho", 32), ("dinheiro", 36)):
        w = sum(len(f["texto"].split()) for f in F if f["cena"] == c or (c == "dinheiro" and f["cena"] == "contraste"))
        if w > lim:
            erros.append(f"tela de '{c}' com {w} palavras: máximo {lim} (cada tela antes da sala fica até 10 s)")
    prof = norm(ep.get("profissao", ""))[:6]
    if gan and prof and prof not in norm(gan[0]["texto"]):
        erros.append("a primeira frase chama a profissão pelo nome")
    pecas = [f for f in F if f["cena"] == "peca"]
    P = ep.get("pecas", [])
    if len(pecas) != 5 or len(P) != 5:
        erros.append("formato conversa usa 5 frases de peça e 5 itens em 'pecas'")
    for f in pecas:
        t = norm(f["texto"])
        if "entao voce" not in t or not re.search(r"\bess[ae] e\b", t):
            erros.append(f'peça {f.get("peca")} sem "Então você…" → "Essa é a / Esse é o…"')
        if len(f["texto"].split()) > lim_peca:
            erros.append(f'peça {f.get("peca")} com mais de {lim_peca} palavras')
    pain = [p for p in P if p.get("objeto") == "painel"]
    if len(pain) != 1 or not pain[0].get("clinia"):
        erros.append("uma peça é o painel, com \"objeto\": \"painel\" e \"clinia\": true (mostra a tela da ClinIA)")
    for p in P:
        if p.get("objeto") != "painel" and not all((p.get("chat") or {}).get(k) for k in ("paciente", "errado", "certo")):
            erros.append(f'peça {p.get("n")} sem "chat" com paciente, errado e certo')
    fp = next((f for f in pecas if pain and f.get("peca") == pain[0].get("n")), None)
    if fp and ("painel" not in norm(fp["texto"]) or "esfri" not in norm(fp["texto"])):
        erros.append('a peça do painel diz "…num painel, com aviso de quem esfriou. Esse é o painel."')
    ic = [f for f in F if f["cena"] == "clinia"]
    if not ic or "eu monto" not in norm(ic[0]["texto"]):
        erros.append('falta a cena "clinia" com "eu monto" depois do fechamento')
    if ep.get("tipo") == "venda" and norm(ep["palavra"]) != "clinia":
        erros.append("episódio de venda usa sempre a palavra CLINIA")
    if "da outra rua" not in nn and "da outra esquina" not in nn:
        avisos.append('contraste sem "da outra rua"')
    if not re.search(r"\bmenos\b[^.]*,[^.]*\bmais\b", nn):
        avisos.append('sem o paradoxo "Menos X, mais Y."')
    if "de graca" not in nn or CTA_FIXO not in nn:
        erros.append('CTA precisa de "…de graça… Curta e siga para mais conteúdos sobre o seu negócio."')
    if f"comenta {norm(ep['palavra'])}" not in nn:
        erros.append("CTA sem 'Comenta PALAVRA'")
    nomes = [x for x in NOMES_USADOS if re.search(rf"\b{x}\b", nn)]
    if nomes:
        erros.append(f"personagem com nome já usado: {', '.join(nomes)}")
    for c in ("gancho", "dinheiro", "contraste", "diorama", "painel", "segredo", "cta"):
        if c not in [f["cena"] for f in F]:
            erros.append(f"falta a cena '{c}'")
    if not ep.get("capa", "").strip().endswith("?"):
        erros.append("capa precisa ser pergunta")
    e = ep.get("estudio", {})
    if not (e.get("esq", {}).get("valor") and e.get("dir", {}).get("valor")):
        erros.append("faltam os valores das plataformas em 'estudio' (esq e dir)")
    if "manda pra" not in norm(ep.get("legenda", "")):
        erros.append('legenda sem a linha "Manda pra um(a) [profissão] que ainda…"')
    return n, erros, avisos


def _validar(ep):
    if ep.get("formato") == "conversa":
        return validar_conversa(ep)
    erros, avisos = [], []
    F = ep["frases"]
    narr = " ".join(f["texto"] for f in F)
    n = len(narr.split())
    if not 260 <= n <= 335:
        erros.append(f"narração com {n} palavras (260 a 335; não encha linguiça para chegar no mínimo)")
    # abertura enxuta (storytelling, 19/12): até o título falado no máximo 65 palavras (~17 s em 1.2x);
    # os virais chegam ao título entre 9 s (Willian) e 17 s (ROSTO). Frase longa na abertura perde gente entre 4 e 12 s.
    it = next((i for i, f in enumerate(F) if "estrategia pr" in norm(f["texto"])), None)
    if it is not None:
        antes = F[:it] + [{"texto": F[it]["texto"].split("Estratégia")[0]}]
        w = sum(len(f["texto"].split()) for f in antes)
        if w > 65:
            erros.append(f"{w} palavras antes do título: corte para no máximo 65 (ROSTO tinha 63, DENTISTA 53; o título chega até uns 17 s)")
        elif w > 50:
            avisos.append(f"{w} palavras antes do título: DENTISTA tinha 53 e o Willian chega com uns 30")
        for f in F[:it]:
            if len(f["texto"].split()) > 24:
                erros.append(f'frase da abertura com {len(f["texto"].split())} palavras: no máximo 24 ("{f["texto"][:40]}…")')
    if "..." in narr or "…" in narr:
        erros.append("narração com reticências (o Fish Audio falha)")
    if re.search(r"\d|R\$|%", narr):
        erros.append("números, R$ ou % na narração: escreva por extenso")
    nn = norm(narr)
    g = norm(F[0]["texto"])
    prof = norm(ep.get("profissao", ""))[:6]
    if prof and prof not in g and "doutor" not in g:
        erros.append("o gancho (primeira frase) precisa chamar a profissão pelo nome")
    abre = lambda e: " ".join(norm(e["frases"][0]["texto"]).split()[:3])
    anteriores = anteriores_eps(ep["id"], 2)
    if len(anteriores) == 2 and all(abre(a) == abre(ep) for a in anteriores):
        erros.append(f'abertura "{abre(ep)}…" repetida nos 3 últimos episódios: use outro modelo de gancho (lista no README)')
    if ep.get("tipo") == "venda" and norm(ep["palavra"]) != "clinia":
        erros.append("episódio de venda usa sempre a palavra CLINIA")
    ic = [i for i, f in enumerate(F) if f["cena"] == "clinia"]
    if not ic:
        erros.append('falta a cena "clinia" depois do painel: "E esse painel existe. Se chama Clínia, e eu monto na sua clínica…"')
    elif ep.get("produto") == "elunia":
        # Vídeo que promove a Elúnia (Nexxi) no lugar da ClinIA (pedido do Lucas, 29/12): a cena nomeia a Elúnia, sem "eu monto".
        if "elunia" not in norm(F[ic[0]]["texto"]):
            erros.append('a cena "clinia" de um vídeo da Elúnia precisa dizer "Elúnia"')
    elif "eu monto" not in norm(F[ic[0]]["texto"]):
        erros.append('a cena "clinia" precisa dizer "eu monto" (é a oferta da Cria)')
    if "da outra rua" not in nn and "da outra esquina" not in nn:
        avisos.append('contraste sem "da outra rua"')
    if not re.search(r"\bmenos\b[^.]*,[^.]*\bmais\b", nn):
        # Molde B (duelo do Willian) não tem o paradoxo: a virada vem na frase final ("Você vende o ano, não a aplicação.")
        (avisos if ep.get("molde") == "B" else erros).append('falta o paradoxo falado "Menos X, mais Y."')
    if "estrategia pr" not in nn:
        erros.append('falta o título falado "Estratégia pro/pra [profissão] sair de / parar de…"')
    if "o primeiro passo nao e" not in nn:
        erros.append('falta "E o primeiro passo não é…"')
    if re.search(r"\bpeca (um|dois|tres|quatro|cinco|seis|sete)\b", nn):
        erros.append('não narrar "Peça um/dois…": use objeção → "Então você…" → "Essa é a…"')
    if "deixei no material" in nn:
        erros.append("a peça 7 vai inteira no vídeo; o segredo é uma frase extra no final")
    if "de graca" not in nn or CTA_FIXO not in nn:
        erros.append('CTA precisa de "…a estratégia de graça, passo a passo. Curta e siga para mais conteúdos sobre o seu negócio."')
    if f"comenta {norm(ep['palavra'])}" not in nn:
        erros.append("CTA sem 'Comenta PALAVRA'")
    nomes = [x for x in NOMES_USADOS if re.search(rf"\b{x}\b", nn)]
    if nomes:
        erros.append(f"personagem com nome já usado: {', '.join(nomes)}")

    pecas = [f for f in F if f["cena"] == "peca"]
    if len(pecas) != 7 or len(ep.get("pecas", [])) != 7:
        erros.append("precisa de 7 frases de peça e 7 itens em 'pecas'")
    for f in pecas:
        t = norm(f["texto"])
        if "entao voce" not in t or not re.search(r"\bess[ae] e\b", t):
            erros.append(f'peça {f.get("peca")} sem o ritmo "Então você…" → "Essa é a / Esse é o…"')
    p6 = next((f for f in pecas if f.get("peca") == 6), None)
    if not p6 or "painel" not in norm(p6["texto"]) or "esfri" not in norm(p6["texto"]):
        erros.append('a peça 6 é sempre o Painel: "…entra num painel, com aviso de quem esfriou. Esse é o painel."')
    if ep.get("pecas") and len(ep["pecas"]) >= 6 and ep["pecas"][5]["objeto"] != "painel":
        erros.append("o objeto da peça 6 precisa ser 'painel'")
    cenas = [f["cena"] for f in F]
    for c in ("contraste", "diorama", "painel", "segredo", "cta"):
        if c not in cenas:
            erros.append(f"falta a cena '{c}' (contraste → diorama título → diorama não é → 7 peças → painel/fechamento → segredo → cta)")
    if not ep.get("capa", "").strip().endswith("?"):
        erros.append('capa precisa ser pergunta "A OU B?"')
    if not ep.get("manchete_abertura", F[0]["manchete"]).strip().endswith("?"):
        avisos.append('manchete da abertura melhor em pergunta ("12 FALTAS OU 2?")')
    e = ep.get("estudio", {})
    if not (e.get("esq", {}).get("valor") and e.get("dir", {}).get("valor")):
        erros.append("faltam os valores das plataformas em 'estudio' (esq e dir)")
    elif e["dir"]["valor"].strip().startswith("-"):
        erros.append('valor verde não pode ser negativo: use o ganho ("+R$ 8 MIL")')
    leg = ep.get("legenda", "")
    if "manda pra" not in norm(leg):
        erros.append('legenda sem a linha "Manda pra um(a) [profissão] que ainda…"')
    return n, erros, avisos



def validar(ep):
    n, erros, avisos = _validar(ep)
    e2, a2 = checar_tema(ep)
    return n, erros + e2, avisos + a2


if __name__ == "__main__":
    ep = json.load(open(os.path.join(RAIZ, "automacao", "episodios", f"{sys.argv[1]}.json")))
    n, erros, avisos = validar(ep)
    print(json.dumps({"palavras": n, "erros": erros, "avisos": avisos}, ensure_ascii=False, indent=1))
    sys.exit(1 if erros else 0)
