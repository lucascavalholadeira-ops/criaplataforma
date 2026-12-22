"""Acha os Reels dos concorrentes que foram MUITO acima da média do próprio perfil
(curtidas ÷ mediana de curtidas dos últimos 30 posts) e baixa os melhores para estudo.
Saída: automacao/referencias/concorrentes.json + <shortcode>/folha.jpg (12 quadros)
+ <shortcode>/transcricao.txt. Roda no Action "Referências dos concorrentes" (IG_ACCESS_TOKEN)."""
import json, os, re, statistics, subprocess, sys, urllib.parse, urllib.request
from datetime import datetime, timezone, timedelta

IG = "17841417644872607"
API = "https://graph.facebook.com/v24.0"
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip().removeprefix("Bearer ").strip()
if not TOKEN:
    sys.exit("Falta o segredo IG_ACCESS_TOKEN")
DIAS = int(os.environ.get("DIAS", "45"))
TOP = int(os.environ.get("TOP", "10"))
OUT = "automacao/referencias"
os.makedirs(OUT, exist_ok=True)


def get(path, **params):
    params["access_token"] = TOKEN
    try:
        with urllib.request.urlopen(f"{API}/{path}?{urllib.parse.urlencode(params)}", timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {"error": json.loads(e.read() or b"{}").get("error", {}).get("message", str(e))}


contas = [l.strip().lstrip("@") for l in open("automacao/concorrentes.txt") if l.strip() and not l.startswith("#")]
limite = datetime.now(timezone.utc) - timedelta(days=DIAS)
todos, erros = [], {}
for u in contas:
    campos = ("business_discovery.username(%s){username,followers_count,media.limit(30)"
              "{caption,like_count,comments_count,timestamp,permalink,media_type,media_product_type,media_url}}" % u)
    r = get(IG, fields=campos)
    if "error" in r:
        erros[u] = r["error"][:160]
        continue
    bd = r["business_discovery"]
    media = bd.get("media", {}).get("data", [])
    curt = [m.get("like_count") or 0 for m in media]
    med = statistics.median(curt) if curt else 0
    for m in media:
        if (m.get("media_product_type") != "REELS"):
            continue
        quando = datetime.fromisoformat(m["timestamp"].replace("+0000", "+00:00"))
        if quando < limite:
            continue
        lk = m.get("like_count") or 0
        todos.append({
            "perfil": u, "seguidores": bd.get("followers_count"), "data": m["timestamp"][:10],
            "curtidas": lk, "comentarios": m.get("comments_count"), "mediana_perfil": med,
            "razao": round(lk / med, 1) if med else 0, "link": m.get("permalink"),
            "codigo": (re.search(r"/(?:reel|p)/([^/]+)", m.get("permalink", "")) or [None, None])[1],
            "legenda": (m.get("caption") or "")[:600], "_url": m.get("media_url"),
        })

todos.sort(key=lambda x: (x["razao"], x["comentarios"] or 0), reverse=True)
escolhidos = [t for t in todos if t["razao"] >= 2 and t["curtidas"] >= 100][:TOP] or todos[:TOP]

modelo = None
for t in escolhidos:
    pasta = f"{OUT}/{t['codigo']}"
    os.makedirs(pasta, exist_ok=True)
    url = t.pop("_url", None)
    if os.path.exists(f"{pasta}/folha.jpg") and os.path.exists(f"{pasta}/transcricao.txt"):
        continue
    mp4 = f"/tmp/{t['codigo']}.mp4"
    try:
        if url:
            urllib.request.urlretrieve(url, mp4)
        else:  # a API não entrega o vídeo de Reels com música: tenta pelo link público
            subprocess.run(["yt-dlp", "-q", "-f", "mp4/best", "-o", mp4, t["link"]], check=True, timeout=120)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                             "-of", "csv=p=0", mp4]).strip() or 0)
        t["duracao"] = round(dur, 1)
        # 12 quadros: 0,5 s, 1,5 s, 3 s e o resto espalhado = folha 6x2
        tempos = [0.5, 1.5, 3] + [3 + (dur - 3.5) * i / 9 for i in range(1, 10)]
        quadros = []
        for i, s in enumerate(tempos):
            q = f"/tmp/{t['codigo']}_{i:02d}.jpg"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{max(0, s):.2f}", "-i", mp4, "-frames:v", "1",
                            "-vf", f"scale=270:480:force_original_aspect_ratio=increase,crop=270:480,"
                                   f"drawtext=text='{s:.1f}s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6",
                            q], check=True)
            quadros.append(q)
        entradas = sum([["-i", q] for q in quadros], [])
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *entradas, "-filter_complex",
                        "xstack=inputs=12:layout=" + "|".join(f"{(i % 6) * 270}_{(i // 6) * 480}" for i in range(12)),
                        "-q:v", "4", f"{pasta}/folha.jpg"], check=True)
        if modelo is None:
            from faster_whisper import WhisperModel
            modelo = WhisperModel("small", device="cpu", compute_type="int8")
        wav = f"/tmp/{t['codigo']}.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-ac", "1", "-ar", "16000", "-f", "s16le", wav], check=True)
        import numpy as np
        audio = np.frombuffer(open(wav, "rb").read(), dtype=np.int16).astype(np.float32) / 32768.0
        segs, _ = modelo.transcribe(audio, language=os.environ.get("IDIOMA") or None, vad_filter=True)  # detecta o idioma: há perfis em inglês e espanhol
        linhas = [f"[{s.start:5.1f}s] {s.text.strip()}" for s in segs]
        open(f"{pasta}/transcricao.txt", "w").write("\n".join(linhas) or "(sem fala)")
    except Exception as e:  # um vídeo com problema não derruba o resto
        t["erro_download"] = str(e)[:200]
for t in todos:
    t.pop("_url", None)

json.dump({"atualizado": datetime.now(timezone.utc).isoformat(timespec="minutes"), "dias": DIAS,
           "erros_perfis": erros, "escolhidos": escolhidos, "todos": todos[:60]},
          open(f"{OUT}/concorrentes.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(todos)} reels lidos; {len(escolhidos)} escolhidos; perfis com erro: {list(erros)}")
