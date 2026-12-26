"""Puxa as métricas dos últimos posts do @criadigitals e salva em automacao/metricas.json.
Roda no GitHub Action "Métricas Instagram" (segredo IG_ACCESS_TOKEN)."""
import json, os, sys, urllib.request, urllib.parse
from datetime import datetime, timezone

IG = "17841417644872607"
API = "https://graph.facebook.com/v24.0"
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()
if TOKEN.lower().startswith("bearer "):
    TOKEN = TOKEN[7:].strip()
if not TOKEN:
    sys.exit("Falta o segredo IG_ACCESS_TOKEN")


def get(path, **params):
    params["access_token"] = TOKEN
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {"error": json.loads(e.read() or b"{}").get("error", {}).get("message", str(e))}


perfil = get(IG, fields="username,followers_count,media_count")
media = get(f"{IG}/media", fields="id,caption,timestamp,media_type,media_product_type,permalink,like_count,comments_count", limit=100)
if "error" in media:
    sys.exit("Erro ao listar posts: " + media["error"])

posts = []
for m in media.get("data", []):
    ins = get(f"{m['id']}/insights", metric="views,reach,saved,shares,total_interactions,follows")
    if "error" in ins:  # métrica "follows" não existe para todo tipo de post
        ins = get(f"{m['id']}/insights", metric="views,reach,saved,shares,total_interactions")
    val = {i["name"]: (i.get("values") or [{}])[0].get("value", i.get("total_value", {}).get("value")) for i in ins.get("data", [])}
    cap = (m.get("caption") or "").strip()
    palavra = ""
    for w in cap.replace("\n", " ").split():
        if w.isupper() and len(w) > 3 and w.isalpha():
            palavra = w
            break
    posts.append({
        "data": m["timestamp"][:16].replace("T", " "),
        "tipo": m.get("media_product_type") or m.get("media_type"),
        "palavra": palavra,
        "inicio_legenda": cap[:90],
        "views": val.get("views"), "alcance": val.get("reach"),
        "curtidas": m.get("like_count"), "comentarios": m.get("comments_count"),
        "salvos": val.get("saved"), "compart": val.get("shares"), "seguidores": val.get("follows"),
        "link": m.get("permalink"),
    })

out = {"atualizado": datetime.now(timezone.utc).isoformat(timespec="minutes"),
       "seguidores": perfil.get("followers_count"), "posts_total": perfil.get("media_count"), "posts": posts}
os.makedirs("automacao", exist_ok=True)
json.dump(out, open("automacao/metricas.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(posts)} posts salvos; seguidores={out['seguidores']}")
