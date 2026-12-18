"""Baixa os nossos Reels (os de mais views e os mais recentes) e salva, para cada um,
gancho.jpg (8 quadros dos primeiros 4 s), folha.jpg (12 quadros do vídeo todo) e transcricao.txt.
Saída: automacao/referencias/proprios/<codigo>/ + proprios.json. Usa IG_ACCESS_TOKEN."""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
IG = "17841417644872607"; API = "https://graph.facebook.com/v24.0"
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip().removeprefix("Bearer ").strip()
if not TOKEN: sys.exit("Falta IG_ACCESS_TOKEN")
OUT = "automacao/referencias/proprios"; os.makedirs(OUT, exist_ok=True)

def get(path, **p):
    p["access_token"] = TOKEN
    with urllib.request.urlopen(f"{API}/{path}?{urllib.parse.urlencode(p)}", timeout=60) as r:
        return json.load(r)

media = get(f"{IG}/media", fields="id,caption,timestamp,media_product_type,permalink,media_url", limit=60)["data"]
reels = []
for m in media:
    if m.get("media_product_type") != "REELS": continue
    try: v = get(f"{m['id']}/insights", metric="views,shares")
    except Exception: continue
    val = {i["name"]: i["values"][0]["value"] for i in v.get("data", [])}
    reels.append({**m, "views": val.get("views", 0), "compart": val.get("shares", 0)})
top = sorted(reels, key=lambda r: r["views"], reverse=True)[:6]
recentes = reels[:6]
escolhidos = {r["id"]: r for r in top + recentes}.values()

def quadros(mp4, tempos, destino, colunas):
    fs = []
    for i, s in enumerate(tempos):
        q = f"/tmp/q_{i:02d}.jpg"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{max(0,s):.2f}", "-i", mp4, "-frames:v", "1", "-vf",
                        f"scale=270:480:force_original_aspect_ratio=increase,crop=270:480,drawtext=text='{s:.1f}s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6", q], check=True)
        fs.append(q)
    ent = sum([["-i", q] for q in fs], [])
    lay = "|".join(f"{(i % colunas) * 270}_{(i // colunas) * 480}" for i in range(len(fs)))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ent, "-filter_complex", f"xstack=inputs={len(fs)}:layout={lay}", "-q:v", "4", destino], check=True)

from faster_whisper import WhisperModel
import numpy as np
modelo = WhisperModel("small", device="cpu", compute_type="int8")
saida = []
for r in escolhidos:
    cod = re.search(r"/reel/([^/]+)", r["permalink"]).group(1)
    pasta = f"{OUT}/{cod}"; os.makedirs(pasta, exist_ok=True)
    info = {"codigo": cod, "data": r["timestamp"][:10], "views": r["views"], "compart": r["compart"],
            "legenda": (r.get("caption") or "")[:200], "link": r["permalink"]}
    saida.append(info)
    if os.path.exists(f"{pasta}/gancho.jpg") or not r.get("media_url"): continue
    mp4 = f"/tmp/{cod}.mp4"; urllib.request.urlretrieve(r["media_url"], mp4)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).strip())
    info["duracao"] = round(dur, 1)
    quadros(mp4, [0.1, 0.5, 1.0, 1.5, 2.0, 2.5, 3.2, 4.0], f"{pasta}/gancho.jpg", 4)
    quadros(mp4, [0.5, 1.5, 3] + [3 + (dur - 3.5) * i / 9 for i in range(1, 10)], f"{pasta}/folha.jpg", 6)
    wav = f"/tmp/{cod}.raw"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-ac", "1", "-ar", "16000", "-f", "s16le", wav], check=True)
    audio = np.frombuffer(open(wav, "rb").read(), dtype=np.int16).astype(np.float32) / 32768.0
    segs, _ = modelo.transcribe(audio, language="pt", vad_filter=True)
    open(f"{pasta}/transcricao.txt", "w").write("\n".join(f"[{s.start:5.1f}s] {s.text.strip()}" for s in segs))
json.dump(saida, open(f"{OUT}/proprios.json", "w"), ensure_ascii=False, indent=1)
print(len(saida), "reels")
