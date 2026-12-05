"""Publica um Reel da fila direto no Instagram (sem esperar o n8n das 9h/15h).

Roda no GitHub Action "Postar Reel" com o segredo IG_ACCESS_TOKEN.
  python3 automacao/scripts/postar_ig.py            → posta o item aprovado mais recente cujo horário já chegou (até 24h)
  python3 automacao/scripts/postar_ig.py <id>       → posta esse item (precisa estar aprovado)
Nunca posta item com aprovado=false e não repete legenda já publicada (o n8n faz a mesma checagem).
"""
import json, os, sys, time, urllib.request, urllib.parse
from datetime import datetime, timedelta, timezone

IG = "17841417644872607"
API = "https://graph.facebook.com/v24.0"
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SP = timezone(timedelta(hours=-3))
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()
if TOKEN.lower().startswith("bearer "):
    TOKEN = TOKEN[7:].strip()
if not TOKEN:
    sys.exit("Falta o segredo IG_ACCESS_TOKEN")


def chamar(metodo, path, **params):
    params["access_token"] = TOKEN
    dados = urllib.parse.urlencode(params).encode()
    url = f"{API}/{path}"
    req = urllib.request.Request(url + ("?" + dados.decode() if metodo == "GET" else ""), data=None if metodo == "GET" else dados, method=metodo)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        msg = json.loads(e.read() or b"{}").get("error", {}).get("message", str(e))
        sys.exit(f"Erro do Instagram em {path}: {msg}")


def inicio(txt):
    return " ".join((txt or "").split())[:80]


fila = json.load(open(os.path.join(RAIZ, "public", "automacao", "fila.json")))
agora = datetime.now(SP)
alvo = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
if alvo:
    item = next((x for x in fila if x["id"] == alvo), None)
    if not item:
        sys.exit(f"{alvo} não está na fila")
else:
    vencidos = []
    for x in fila:
        q = datetime.strptime(x["quando"], "%Y-%m-%d %H:%M").replace(tzinfo=SP)
        if x.get("aprovado") and q <= agora <= q + timedelta(hours=24):
            vencidos.append((q, x))
    if not vencidos:
        print("Nada aprovado para postar agora."); sys.exit(0)
    item = max(vencidos, key=lambda v: v[0])[1]
if not item.get("aprovado"):
    sys.exit(f"{item['id']} não está aprovado. Só posta depois do 'aprovado' do Lucas.")

recentes = chamar("GET", f"{IG}/media", fields="caption,permalink", limit=15).get("data", [])
if any(inicio(m.get("caption")) == inicio(item["legenda"]) for m in recentes):
    print(f"{item['id']} já foi publicado. Nada a fazer."); sys.exit(0)

print(f"Postando {item['id']} ({item['palavra']})")
cont = chamar("POST", f"{IG}/media", media_type="REELS", video_url=item["video"], cover_url=item.get("capa", ""),
              caption=item["legenda"], share_to_feed="true")["id"]
for _ in range(60):  # até 10 min
    st = chamar("GET", cont, fields="status_code,status").get("status_code")
    print("status:", st)
    if st == "FINISHED":
        break
    if st in ("ERROR", "EXPIRED"):
        sys.exit(f"O Instagram recusou o vídeo: {st}")
    time.sleep(10)
else:
    sys.exit("O vídeo não ficou pronto em 10 minutos")
pub = chamar("POST", f"{IG}/media_publish", creation_id=cont)
link = chamar("GET", pub["id"], fields="permalink").get("permalink")
print(json.dumps({"publicado": item["id"], "media_id": pub["id"], "link": link}, ensure_ascii=False))
