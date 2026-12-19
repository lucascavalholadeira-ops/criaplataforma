"""Estuda Reels de um link: baixa (yt-dlp), transcreve e faz a folha de quadros.
Também lê o perfil de quem postou (business_discovery) e estuda os Reels dele que saíram da curva.
Entrada: URLS (links separados por espaço), TOP (Reels por perfil, padrão 8). Saída: automacao/referencias/estudos/."""
import json, os, re, statistics, subprocess, sys, urllib.parse, urllib.request
IG = "17841417644872607"; API = "https://graph.facebook.com/v24.0"
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip().removeprefix("Bearer ").strip()
URLS = os.environ.get("URLS", "").split()
TOP = int(os.environ.get("TOP", "8"))
OUT = "automacao/referencias/estudos"; os.makedirs(OUT, exist_ok=True)
modelo = None

def get(path, **p):
    p["access_token"] = TOKEN
    try:
        with urllib.request.urlopen(f"{API}/{path}?{urllib.parse.urlencode(p)}", timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e: return {"error": json.loads(e.read() or b"{}").get("error", {}).get("message", str(e))}

def estudar(link, url_video=None):
    global modelo
    cod = re.search(r"/(?:reel|p)/([^/?]+)", link).group(1)
    pasta = f"{OUT}/{cod}"; os.makedirs(pasta, exist_ok=True)
    info = {"codigo": cod, "link": link}
    if os.path.exists(f"{pasta}/transcricao.txt") and not os.environ.get("REFAZER"):
        return json.load(open(f"{pasta}/info.json")) if os.path.exists(f"{pasta}/info.json") else info
    mp4 = f"/tmp/{cod}.mp4"
    try:
        if url_video: urllib.request.urlretrieve(url_video, mp4)
        else:
            meta = json.loads(subprocess.check_output(["yt-dlp", "-q", "-j", "--no-warnings", link], timeout=120))
            info.update({"perfil": meta.get("channel") or meta.get("uploader_id") or meta.get("uploader"),
                         "legenda": (meta.get("description") or "")[:800], "curtidas": meta.get("like_count")})
            subprocess.run(["yt-dlp", "-q", "-f", "mp4/best", "-o", mp4, link], check=True, timeout=180)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).strip())
        info["duracao"] = round(dur, 1)
        tempos = [0.5, 1.5, 3] + [3 + (dur - 3.5) * i / 9 for i in range(1, 10)]
        qs = []
        for i, s in enumerate(tempos):
            q = f"/tmp/q{i:02d}.jpg"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{s:.2f}", "-i", mp4, "-frames:v", "1", "-vf",
                            f"scale=270:480:force_original_aspect_ratio=increase,crop=270:480,drawtext=text='{s:.1f}s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6", q], check=True)
            qs.append(q)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *sum([["-i", q] for q in qs], []), "-filter_complex",
                        "xstack=inputs=12:layout=" + "|".join(f"{(i % 6) * 270}_{(i // 6) * 480}" for i in range(12)), "-q:v", "4", f"{pasta}/folha.jpg"], check=True)
        raw = f"/tmp/{cod}.raw"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-ac", "1", "-ar", "16000", "-f", "s16le", raw], check=True)
        import numpy as np
        from faster_whisper import WhisperModel
        if modelo is None: modelo = WhisperModel("small", device="cpu", compute_type="int8")
        audio = np.frombuffer(open(raw, "rb").read(), dtype=np.int16).astype(np.float32) / 32768.0
        segs, _ = modelo.transcribe(audio, language=os.environ.get("IDIOMA") or None, vad_filter=True)
        open(f"{pasta}/transcricao.txt", "w").write("\n".join(f"[{s.start:5.1f}s] {s.text.strip()}" for s in segs) or "(sem fala)")
    except Exception as e:
        info["erro"] = str(e)[:200]
    json.dump(info, open(f"{pasta}/info.json", "w"), ensure_ascii=False, indent=1)
    return info

resultado = {"links": [], "perfis": {}}
for u in URLS:
    resultado["links"].append(estudar(u))
for perfil in {x.get("perfil") for x in resultado["links"] if x.get("perfil")}:
    r = get(IG, fields=f"business_discovery.username({perfil}){{followers_count,media.limit(40){{caption,like_count,comments_count,timestamp,permalink,media_product_type,media_url}}}}")
    if "error" in r: resultado["perfis"][perfil] = {"erro": r["error"][:200]}; continue
    bd = r["business_discovery"]; media = [m for m in bd.get("media", {}).get("data", []) if m.get("media_product_type") == "REELS"]
    med = statistics.median([m.get("like_count") or 0 for m in media]) if media else 0
    media.sort(key=lambda m: m.get("like_count") or 0, reverse=True)
    lista = []
    for m in media[:TOP]:
        i = estudar(m["permalink"], m.get("media_url"))
        i.update({"curtidas": m.get("like_count"), "comentarios": m.get("comments_count"), "data": m["timestamp"][:10],
                  "razao": round((m.get("like_count") or 0) / med, 1) if med else None, "legenda": (m.get("caption") or "")[:500]})
        json.dump(i, open(f"{OUT}/{i['codigo']}/info.json", "w"), ensure_ascii=False, indent=1)
        lista.append(i)
    resultado["perfis"][perfil] = {"seguidores": bd.get("followers_count"), "mediana_curtidas": med, "reels": lista}
json.dump(resultado, open(f"{OUT}/ultimo.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({k: [x.get("codigo") for x in v] if isinstance(v, list) else list(v) for k, v in resultado.items()}))
