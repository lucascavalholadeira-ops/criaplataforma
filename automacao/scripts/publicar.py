"""Registra o episódio no site: lib/materiais.ts, palavras.json e fila.json (aprovado=false).

Uso: python3 automacao/scripts/publicar.py <id>
Seguro para rodar de novo: não duplica entradas.
"""
import json, os, sys, unicodedata

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = "https://criaplataforma.vercel.app"


def js(s):
    return json.dumps(s, ensure_ascii=False)


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").upper()


def main():
    ep_id = sys.argv[1]
    ep = json.load(open(os.path.join(RAIZ, "automacao", "episodios", f"{ep_id}.json")))
    venda = ep.get("tipo") == "venda"  # vídeo semanal da ClinIA: sem material; a DM do CLINIA é só texto (n8n)
    m = ep.get("material") or {}; slug = m.get("slug"); data = ep["quando"][:10]
    n = 0 if venda else len([f for f in os.listdir(os.path.join(RAIZ, "public", "materiais", m["pasta"])) if f.endswith(".jpg")])

    # 1) lib/materiais.ts
    ts_arq = os.path.join(RAIZ, "lib", "materiais.ts"); ts = open(ts_arq).read()
    if not venda and f'slug: {js(slug)}' not in ts:
        itens = "\n".join(f"      {{ titulo: {js(i['titulo'])}, texto: {js(i['texto'])} }}," for i in m["itens_site"])
        bloco = (f"  {{\n    slug: {js(slug)},\n    titulo: {js(m['titulo_a'] + ' ' + m['titulo_b'])},\n    nicho: {js(ep['nicho'].title())},\n"
                 f"    subtitulo: {js(m['subtitulo'])},\n    pasta: {js('/materiais/' + m['pasta'])},\n    totalPaginas: {n},\n"
                 f"    pdf: {js('/materiais/' + m['pasta'] + '.pdf')},\n    reel: \"https://www.instagram.com/criadigitals/\",\n"
                 f"    data: {js(data)},\n    itens: [\n{itens}\n    ],\n  }},\n")
        marca = "export const materiais: Material[] = [\n"
        assert marca in ts
        ts = ts.replace(marca, marca + bloco, 1); open(ts_arq, "w").write(ts)

    # 2) palavras.json (DM)
    pal = sem_acento(ep["palavra"])
    pj_arq = os.path.join(RAIZ, "public", "automacao", "palavras.json"); pj = json.load(open(pj_arq))
    if not venda:
        pj.setdefault("palavras", {})[pal] = f"{SITE}/material/{slug}"
        pj.setdefault("nomes", {})[pal] = m["nome_dm"]
        json.dump(pj, open(pj_arq, "w"), ensure_ascii=False, indent=2)

    # 3) fila.json (sempre aprovado=false; só vira true quando o Lucas responder "aprovado")
    fila_arq = os.path.join(RAIZ, "public", "automacao", "fila.json"); fila = json.load(open(fila_arq))
    item = {"id": ep_id, "quando": ep["quando"], "video": f"{SITE}/reels/{ep_id}.mp4", "capa": f"{SITE}/reels/{ep_id}.jpg",
            "palavra": pal, "legenda": ep["legenda"], "aprovado": False}
    velho = next((x for x in fila if x.get("id") == ep_id), None)
    if velho:
        item["aprovado"] = velho.get("aprovado", False); fila[fila.index(velho)] = item
    else:
        fila.append(item)
    json.dump(fila, open(fila_arq, "w"), ensure_ascii=False, indent=2)
    print(json.dumps({"material": None if venda else f"{SITE}/material/{slug}", "palavra": pal, "fila": len(fila), "paginas": n}, ensure_ascii=False))


if __name__ == "__main__":
    main()
