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


def validar(ep):
    erros, avisos = [], []
    F = ep["frases"]
    narr = " ".join(f["texto"] for f in F)
    n = len(narr.split())
    if not 300 <= n <= 335:
        erros.append(f"narração com {n} palavras (precisa de 300 a 330)")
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
    elif "eu monto" not in norm(F[ic[0]]["texto"]):
        erros.append('a cena "clinia" precisa dizer "eu monto" (é a oferta da Cria)')
    if "da outra rua" not in nn and "da outra esquina" not in nn:
        avisos.append('contraste sem "da outra rua"')
    if not re.search(r"\bmenos\b[^.]*,[^.]*\bmais\b", nn):
        erros.append('falta o paradoxo falado "Menos X, mais Y."')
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


if __name__ == "__main__":
    ep = json.load(open(os.path.join(RAIZ, "automacao", "episodios", f"{sys.argv[1]}.json")))
    n, erros, avisos = validar(ep)
    print(json.dumps({"palavras": n, "erros": erros, "avisos": avisos}, ensure_ascii=False, indent=1))
    sys.exit(1 if erros else 0)
