"""Gera o material gratuito (estilo Neon noturno) a partir de automacao/episodios/<id>.json.

Uso: python3 automacao/scripts/material.py <id>
Saída: public/materiais/<pasta>/01.jpg..NN.jpg (1013x1267), public/materiais/<pasta>.pdf, public/og/<slug>.png (1200x630)
"""
import html, json, os, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W, H = 1013, 1267
WHATS = "(98) 98883-9841"

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{background:#000;font-family:Inter,sans-serif}
.pg{width:1013px;height:1267px;position:relative;overflow:hidden;color:#fff;padding:78px 76px;
 background:radial-gradient(circle at 85% 8%,rgba(198,255,61,.16),transparent 38%),radial-gradient(circle at 0% 100%,rgba(58,123,255,.22),transparent 45%),linear-gradient(160deg,#0f1838 0%,#0a1028 55%,#070b1d 100%)}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:64px}
.pill{border:2px solid #c6ff3d;color:#c6ff3d;border-radius:999px;padding:10px 22px;font:800 20px Inter;letter-spacing:2px}
.logo{font:900 44px "Inter Display",Inter;letter-spacing:-2px;color:#fff}.logo i{color:#c6ff3d;font-style:normal}
h1{font:900 88px/0.98 "Inter Display",Inter;letter-spacing:-3px}
h1 em{font-style:normal;color:#c6ff3d;display:block}
h2{font:900 64px/1.02 "Inter Display",Inter;letter-spacing:-2px;margin-bottom:26px}
h2 em{font-style:normal;color:#c6ff3d}
p{font:500 30px/1.42 Inter;color:#d6dcf0}
p b,li b{color:#c6ff3d}
.num{font:900 230px/0.8 "Inter Display",Inter;color:#c6ff3d;letter-spacing:-10px;margin-bottom:18px}
.rot{color:#c6ff3d;font:800 24px Inter;letter-spacing:4px;margin-bottom:14px}
.card{background:rgba(255,255,255,.06);border:2px solid rgba(198,255,61,.35);border-radius:28px;padding:30px 34px;margin-top:34px}
.card .lb{font:800 18px Inter;letter-spacing:3px;color:#c6ff3d;margin-bottom:10px}
.card .tx{font:600 31px/1.38 Inter;color:#fff}
.dica{position:absolute;left:76px;right:76px;bottom:120px;display:flex;gap:24px;align-items:center}
.mascote{width:96px;height:96px;flex:none;border-radius:26px;background:#c6ff3d;position:relative}
.mascote:before,.mascote:after{content:"";position:absolute;top:32px;width:12px;height:16px;border-radius:6px;background:#0a1028}
.mascote:before{left:28px}.mascote:after{right:28px}
.mascote i{position:absolute;left:28px;right:28px;bottom:22px;height:18px;border:5px solid #0a1028;border-top:none;border-radius:0 0 30px 30px}
.balao{background:#fff;color:#0a1028;border-radius:22px;padding:20px 26px;font:700 25px/1.35 Inter}
.rod{position:absolute;left:76px;right:76px;bottom:46px;display:flex;justify-content:space-between;font:600 19px Inter;color:#8792b8}
.cols{display:flex;gap:24px;margin-top:40px}
.col{flex:1;border-radius:28px;padding:30px;background:rgba(255,255,255,.05);border:2px solid rgba(255,255,255,.12)}
.col.bom{border-color:#c6ff3d;background:rgba(198,255,61,.08)}
.col .lb{font:800 20px Inter;letter-spacing:3px;margin-bottom:20px;color:#ff6b86}.col.bom .lb{color:#c6ff3d}
.col .v{font:900 62px "Inter Display",Inter;letter-spacing:-2px}.col .d{font:500 22px Inter;color:#aab3d4;margin-bottom:18px}
ul{list-style:none;margin-top:30px}
li{font:600 29px/1.35 Inter;padding:18px 0 18px 58px;position:relative;border-bottom:1px solid rgba(255,255,255,.08)}
li:before{content:"";position:absolute;left:0;top:20px;width:34px;height:34px;border-radius:10px;background:#c6ff3d}
li.x:before{background:#ff6b86}
li.ck:before{background:transparent;border:3px solid #c6ff3d}
.painel{display:flex;gap:16px;margin-top:34px}
.painel div{flex:1;border-radius:22px;padding:24px;background:#141f4a}
.painel .n{font:900 70px "Inter Display",Inter}.painel .l{font:800 18px Inter;letter-spacing:2px}
.btn{display:inline-block;margin-top:40px;background:#c6ff3d;color:#0a1028;border-radius:999px;padding:28px 44px;font:900 34px Inter}
.nota{font:500 20px/1.4 Inter;color:#8792b8;margin-top:26px}
.og{width:1200px;height:630px;padding:70px 80px}
.og h1{font-size:96px}
"""


def e(s):
    return html.escape(str(s), quote=False).replace("&lt;b&gt;", "<b>").replace("&lt;/b&gt;", "</b>")


def mascote(txt):
    return f'<div class="dica"><div class="mascote"><i></i></div><div class="balao">{e(txt)}</div></div>'


def pagina(selo, corpo, publico, n, dica=None):
    return (f'<div class="pg"><div class="top"><div class="pill">{selo}</div><div class="logo">cria<i>.</i></div></div>'
            f'{corpo}{mascote(dica) if dica else ""}<div class="rod"><span>{e(publico)}</span><span>@criadigitals · {n}</span></div></div>')


def paginas(ep):
    m = ep["material"]; pub = m["publico"]; P = []
    P.append(("MATERIAL GRATUITO", f'<h1>{e(m["titulo_a"])}<em>{e(m["titulo_b"])}</em></h1><p style="margin-top:40px">{e(m["subtitulo"])}</p>', m.get("aviso_inicio")))
    c = m["contraste"]
    def col(d, bom):
        linhas = "".join(f'<div class="v">{e(v)}</div><div class="d">{e(t)}</div>' for v, t in d["linhas"])
        return f'<div class="col{" bom" if bom else ""}"><div class="lb">{e(d["rotulo"])}</div>{linhas}</div>'
    P.append(("A CONTA", f'<h2>{e(c["titulo_a"])} <em>{e(c["titulo_b"])}</em></h2><div class="cols">{col(c["esq"], 0)}{col(c["dir"], 1)}</div>'
              f'<p style="margin-top:34px">{e(c["rodape"])}</p><div class="nota">{e(c["nota"])}</div>', None))
    tot = len(m["passos"])
    for i, s in enumerate(m["passos"], 1):
        P.append((f"PASSO {i} DE {tot}", f'<div class="num">{i}</div><div class="rot">{e(s["rotulo"])}</div><h2>{e(s["titulo"])}</h2><p>{e(s["texto"])}</p>'
                  f'<div class="card"><div class="lb">{e(s["caixa"])}</div><div class="tx">{e(s["fala"])}</div></div>', s.get("dica")))
    cr = m["cria"]
    P.append(("ONDE FURA", f'<h2>{e(cr["titulo_a"])} <em>{e(cr["titulo_b"])}</em></h2><p>{e(cr["texto"])}</p><ul>' + "".join(f'<li class="x">{e(x)}</li>' for x in cr["itens"]) + "</ul>", None))
    pn = m["painel"]; cores = ["#2fbf71", "#ffb02e", "#ff6b86"]
    P.append((pn.get("selo", "PAINEL DA CRIA"), f'<h2>{e(pn["titulo_a"])} <em>{e(pn["titulo_b"])}</em></h2><p>{e(pn["texto"])}</p><div class="painel">'
              + "".join(f'<div><div class="n" style="color:{cores[k]}">{e(v)}</div><div class="l" style="color:{cores[k]}">{e(n)}</div></div>' for k, (n, v) in enumerate(pn["colunas"]))
              + '</div><ul>' + "".join(f'<li>{e(x)}</li>' for x in pn["itens"]) + "</ul>", None))
    v = m["video"]
    P.append(("RESUMO DO VÍDEO", f'<h2>{e(v["titulo_a"])} <em>{e(v["titulo_b"])}</em></h2><p>{e(v["texto"])}</p><ul>' + "".join(f'<li><b>{k}.</b> {e(x)}</li>' for k, x in enumerate(v["resumo"], 1)) + "</ul>", None))
    P.append(("CHECKLIST", '<h2>Marque o que <em>você já faz</em></h2><ul>' + "".join(f'<li class="ck">{e(x)}</li>' for x in m["checklist"]) + "</ul>", None))
    P.append(("ATÉ A PRÓXIMA", f'<h1>Obrigado por ler <em>até aqui</em></h1><p style="margin-top:40px">{e(m["final_pergunta"])} {e(m.get("final_convite", "Me chama no WhatsApp que eu te mostro o Painel funcionando."))}</p>'
              f'<div class="btn">{e(m.get("final_botao", f"WhatsApp {WHATS} · Lucas, da Cria"))}</div>', None))
    return [pagina(s, c_, pub, i, d) for i, (s, c_, d) in enumerate(P, 1)]


def main():
    ep_id = sys.argv[1]
    ep = json.load(open(os.path.join(RAIZ, "automacao", "episodios", f"{ep_id}.json")))
    m = ep["material"]
    pasta = os.path.join(RAIZ, "public", "materiais", m["pasta"]); os.makedirs(pasta, exist_ok=True)
    pgs = paginas(ep)
    doc = f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(pgs)}</body></html>'
    og = (f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="pg og"><div class="top" style="margin-bottom:40px"><div class="pill">MATERIAL GRATUITO · {e(ep["nicho"])}</div>'
          f'<div class="logo">cria<i>.</i></div></div><h1>{e(m["titulo_a"])}<em>{e(m["titulo_b"])}</em></h1></div></body></html>')
    from playwright.sync_api import sync_playwright
    from PIL import Image
    arqs = []
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": W, "height": H})
        pg.set_content(doc); pg.evaluate("document.fonts.ready")
        for i, el in enumerate(pg.query_selector_all(".pg"), 1):
            a = os.path.join(pasta, f"{i:02d}.jpg"); el.screenshot(path=a, type="jpeg", quality=90); arqs.append(a)
        pg.set_viewport_size({"width": 1200, "height": 630}); pg.set_content(og); pg.evaluate("document.fonts.ready")
        os.makedirs(os.path.join(RAIZ, "public", "og"), exist_ok=True)
        pg.query_selector(".pg").screenshot(path=os.path.join(RAIZ, "public", "og", f'{m["slug"]}.png'))
        b.close()
    ims = [Image.open(a).convert("RGB") for a in arqs]
    ims[0].save(pasta + ".pdf", save_all=True, append_images=ims[1:], resolution=120)
    print(json.dumps({"paginas": len(arqs), "pasta": pasta, "pdf": pasta + ".pdf"}))


if __name__ == "__main__":
    main()
