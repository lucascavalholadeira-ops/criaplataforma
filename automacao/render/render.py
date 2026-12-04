"""Render de um Reel 3D da Cria a partir de automacao/episodios/<id>.json + automacao/audio/<id>.mp3.

Uso:
  python3 automacao/render/render.py <id>            # vídeo completo
  python3 automacao/render/render.py <id> --previa   # só a folha de contato (rápido)

Saída: public/reels/<id>.mp4, public/reels/<id>.jpg (capa) e /tmp/reel-<id>/folha.jpg
Precisa: ffmpeg, numpy, Pillow, playwright (chromium) e `npm install` nesta pasta (three.js).
"""
import json, math, os, re, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
FPS = 30
SR = 44100
ARGS_GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def sh(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, text=True, **kw)


# ---------------- tempos das frases ----------------
def silencios(wav):
    r = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=noise=-34dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True)
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(ini, fim))


def duracao(arq):
    return float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]).stdout.strip())


def tempos_frases(frases, wav):
    dur = duracao(wav)
    sil = silencios(wav)
    fala_ini = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    fala_fim = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
    pesos = [len(f["texto"]) + 12 for f in frases]
    total = sum(pesos)
    meios = [(a + b) / 2 for a, b in sil if a > fala_ini + 0.2 and b < fala_fim - 0.2]
    limites, acc = [fala_ini], 0
    for p in pesos[:-1]:
        acc += p
        alvo = fala_ini + (fala_fim - fala_ini) * acc / total
        perto = min(meios, key=lambda m: abs(m - alvo)) if meios else alvo
        lim = perto if abs(perto - alvo) < 0.9 and perto > limites[-1] + 0.6 else alvo
        limites.append(lim)
    limites.append(fala_fim)
    for i, f in enumerate(frases):
        f["t0"] = round(max(0.0, limites[i] - (0.12 if i else 0)), 3)
        f["t1"] = round(limites[i + 1], 3)
    return fala_fim


# ---------------- áudio: trilha e efeitos (gerados por código) ----------------
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))


def nota(f, d, tipo="sin", a=0.01, r=0.4, vol=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    if tipo == "saw":
        s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    else:
        s = np.sin(2 * np.pi * f * t)
    return s * env(n, a, r) * vol


def trilha(dur):
    bpm = 100; beat = 60 / bpm
    out = np.zeros(int((dur + 8) * SR))  # folga: o último compasso pode passar do fim
    acordes = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [261.63, 329.63, 392.0], [196.0, 246.94, 293.66]]  # Am F C G
    compasso = beat * 4
    i = 0
    while i * compasso < dur + 1:
        ac = acordes[i % 4]; p = int(i * compasso * SR)
        pad = sum(nota(f, compasso + .4, "saw", a=.25, r=1.6, vol=.05) for f in ac)
        pad = np.convolve(pad, np.ones(30) / 30, mode="same")  # filtro passa-baixa simples
        out[p:p + len(pad)] += pad[: len(out) - p]
        bx = nota(ac[0] / 2, beat * 1.8, a=.01, r=.5, vol=.18)
        for b in (0, 2):
            q = int((i * compasso + b * beat) * SR); out[q:q + len(bx)] += bx[: len(out) - q]
        for b in range(8):  # arpejo leve
            q = int((i * compasso + b * beat / 2) * SR); s = nota(ac[b % 3] * 2, .22, a=.002, r=.12, vol=.045)
            out[q:q + len(s)] += s[: len(out) - q]
        for b in range(4):  # batida
            q = int((i * compasso + b * beat) * SR); n = int(.18 * SR); t = np.arange(n) / SR
            kick = np.sin(2 * np.pi * (110 * np.exp(-t * 25) + 45) * t) * np.exp(-t * 14) * .32
            out[q:q + n] += kick[: len(out) - q]
            h = int((i * compasso + b * beat + beat / 2) * SR); nh = int(.05 * SR)
            hat = np.random.default_rng(b + i).standard_normal(nh) * np.exp(-np.arange(nh) / SR * 70) * .05
            out[h:h + nh] += hat[: len(out) - h]
        i += 1
    fade = int(1.5 * SR); out[int(dur * SR) - fade:int(dur * SR)] *= np.linspace(1, 0, fade); out[int(dur * SR):] = 0
    return out[: int(dur * SR)]


def sfx(nome):
    rng = np.random.default_rng(7)
    if nome == "pop":
        n = int(.14 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (300 + 900 * np.exp(-t * 30)) * t) * np.exp(-t * 28) * .6
    if nome == "sino":
        return sum(nota(f, 1.4, a=.002, r=.55 / (k + 1), vol=.32 / (k + 1)) for k, f in enumerate([1318.5, 1975.5, 2637]))
    if nome == "riser":
        n = int(1.3 * SR); t = np.arange(n) / SR
        ruido = rng.standard_normal(n); ruido = np.convolve(ruido, np.ones(6) / 6, mode="same")
        return (ruido * .25 + np.sin(2 * np.pi * (200 + 900 * t / 1.3) * t) * .2) * (t / 1.3) ** 2
    if nome == "cadeado":
        n = int(.25 * SR); t = np.arange(n) / SR
        return (rng.standard_normal(n) * np.exp(-t * 60) * .6 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 40) * .4)
    if nome == "tecla":
        n = int(.05 * SR); t = np.arange(n) / SR
        return rng.standard_normal(n) * np.exp(-t * 120) * .35
    if nome == "whoosh":
        n = int(.5 * SR); t = np.arange(n) / SR
        r = np.convolve(rng.standard_normal(n), np.ones(12) / 12, mode="same")
        return r * np.sin(np.pi * t / .5) * .5
    return np.zeros(1)


def faixa_efeitos(spec, dur):
    out = np.zeros(int((dur + 8) * SR))  # folga: o último compasso pode passar do fim
    def put(nome, t):
        s = sfx(nome); q = int(max(0, t) * SR); out[q:q + len(s)] += s[: len(out) - q]
    for i, f in enumerate(spec["frases"]):
        if i: put("whoosh", f["t0"] - .1)
        if f["cena"] == "peca":
            if f.get("peca") == len(spec["pecas"]) and not any(x["cena"] == "segredo" for x in spec["frases"]):
                put("riser", f["t0"] - 1.3); put("cadeado", f["t0"] + .45)
            else:
                put("pop", f["t0"] + .35); put("sino", f["t0"] + .5)
        if f["cena"] in ("contraste", "painel"): put("pop", f["t0"] + .3)
        if f["cena"] == "painel": put("sino", f["t0"] + .7)
        if f["cena"] == "segredo": put("riser", f["t0"] - .9); put("cadeado", f["t0"] + .9)
        if f["cena"] == "cta":
            for k in range(len(spec["palavra"])):
                put("tecla", f["t0"] + .4 + k * 1.2 / len(spec["palavra"]))
            put("pop", f["t0"] + 1.9)
    return out[: int(dur * SR)]


def salvar_wav(arq, x):
    x = np.clip(x, -1, 1); d = (x * 32767).astype(np.int16)
    with wave.open(arq, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


# ---------------- frames ----------------
def render_trecho(args):
    spec, ini, fim, saida = args
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS_GL + ["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.add_init_script(f"window.__spec = {json.dumps(spec, ensure_ascii=False)};")
        pg.goto("file://" + os.path.join(AQUI, os.environ.get("REEL_HTML", "estudio.html")))
        pg.wait_for_function("window.__ready === true", timeout=60000)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", saida], stdin=subprocess.PIPE)
        for fr in range(ini, fim):
            pg.evaluate(f"window.__render({fr / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close(); ff.wait(); b.close()
    return saida


def quadros(spec, tempos, pasta):
    from playwright.sync_api import sync_playwright
    arqs = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS_GL + ["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.add_init_script(f"window.__spec = {json.dumps(spec, ensure_ascii=False)};")
        erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto("file://" + os.path.join(AQUI, os.environ.get("REEL_HTML", "estudio.html")))
        pg.wait_for_function("window.__ready === true", timeout=60000)
        for t in tempos:
            pg.evaluate(f"window.__render({t})")
            a = os.path.join(pasta, f"q_{t:06.2f}.jpg"); pg.screenshot(path=a, type="jpeg", quality=85); arqs.append(a)
        b.close()
        if erros: print("ERROS NA PÁGINA:", erros)
    return arqs


def folha(arqs, saida, cols=5, legenda=None):
    from PIL import Image, ImageDraw
    w, h = 270, 480
    linhas = math.ceil(len(arqs) / cols)
    s = Image.new("RGB", (w * cols, h * linhas), "black"); d = ImageDraw.Draw(s)
    for i, a in enumerate(arqs):
        im = Image.open(a).resize((w, h)); x, y = (i % cols) * w, (i // cols) * h; s.paste(im, (x, y))
        d.text((x + 6, y + 6), os.path.basename(a)[2:-4] + "s", fill="yellow")
    s.save(saida, quality=80)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ep_id = sys.argv[1]; previa = "--previa" in sys.argv
    spec = json.load(open(os.path.join(RAIZ, "automacao", "episodios", f"{ep_id}.json")))
    if "--sem-validar" not in sys.argv:
        sys.path.insert(0, os.path.join(RAIZ, "automacao", "scripts")); import validar
        _, erros, _ = validar.validar(spec)
        if erros: sys.exit("Roteiro fora da fórmula (automacao/scripts/validar.py):\n- " + "\n- ".join(erros))
    mp3 = os.path.join(RAIZ, "automacao", "audio", f"{ep_id}.mp3")
    tmp = f"/tmp/reel-{ep_id}"; os.makedirs(tmp, exist_ok=True)

    voz = os.path.join(tmp, "voz.wav")
    sh(["ffmpeg", "-y", "-i", mp3, "-af", "atempo=1.2", "-ac", "1", "-ar", str(SR), voz])
    fala_fim = tempos_frases(spec["frases"], voz)
    dur = round(fala_fim + 0.7, 2)  # sem silêncio no fim (derruba a retenção)
    spec["dur"] = dur
    spec.setdefault("painel", [["CONFIRMOU", 8], ["SEM RESPOSTA", 3], ["FALTOU", 1]])
    json.dump([(f["t0"], f["t1"], f["manchete"]) for f in spec["frases"]], open(os.path.join(tmp, "tempos.json"), "w"), ensure_ascii=False, indent=0)
    print(f"duração {dur}s; frases:", [(f["t0"], f["manchete"]) for f in spec["frases"]])

    tempos = [round(f["t0"] + ((f["t1"] - f["t0"]) * .85 if f["cena"] == "peca" else min(1.0, (f["t1"] - f["t0"]) / 2)), 2) for f in spec["frases"]] + [round(dur - .3, 2)]
    arqs = quadros(spec, tempos, tmp)
    folha(arqs, os.path.join(tmp, "folha.jpg"))
    print("folha:", os.path.join(tmp, "folha.jpg"))
    if previa:
        return

    # áudio
    salvar_wav(os.path.join(tmp, "musica.wav"), trilha(dur))
    salvar_wav(os.path.join(tmp, "efeitos.wav"), faixa_efeitos(spec, dur))

    # frames em paralelo
    n = int(dur * FPS); partes = max(1, min(os.cpu_count() or 1, 4))
    cortes = [round(n * k / partes) for k in range(partes + 1)]
    trechos = [(spec, cortes[k], cortes[k + 1], os.path.join(tmp, f"parte{k}.mp4")) for k in range(partes)]
    video = os.path.join(tmp, "video.mp4")
    if "--so-mix" not in sys.argv:
      with ProcessPoolExecutor(partes) as ex:
        saidas = list(ex.map(render_trecho, trechos))
      lista = os.path.join(tmp, "lista.txt")
      open(lista, "w").write("".join(f"file '{s}'\n" for s in saidas))
      sh(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", video])

    os.makedirs(os.path.join(RAIZ, "public", "reels"), exist_ok=True)
    final = os.path.join(RAIZ, "public", "reels", f"{ep_id}.mp4")
    filtro = ("[1:a]volume=1.0,asplit=2[v][vk];[2:a]volume=0.9[m];[3:a]volume=0.8[e];"
              "[m][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
              "[v][md][e]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
    sh(["ffmpeg", "-y", "-i", video, "-i", voz, "-i", os.path.join(tmp, "musica.wav"), "-i", os.path.join(tmp, "efeitos.wav"),
        "-filter_complex", filtro, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-t", str(dur), "-movflags", "+faststart", final])

    # capa: quadro da primeira manchete
    capa = os.path.join(RAIZ, "public", "reels", f"{ep_id}.jpg")
    sh(["ffmpeg", "-y", "-ss", str(spec["frases"][0]["t0"] + 1.0), "-i", final, "-frames:v", "1", "-q:v", "3", capa])

    # conferência
    info = sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration,size", "-of", "json", final]).stdout
    det = subprocess.run(["ffmpeg", "-i", final, "-vf", "blackdetect=d=0.3:pix_th=0.05,freezedetect=n=0.001:d=1.5", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    probs = re.findall(r"(black_start:[\d.]+|freeze_start: [\d.]+)", det)
    fs = [os.path.join(tmp, f"f_{i:02d}.jpg") for i in range(15)]
    for i, a in enumerate(fs):
        sh(["ffmpeg", "-y", "-ss", str(dur * (i + .5) / 15), "-i", final, "-frames:v", "1", "-q:v", "4", a])
    folha([a for a in fs], os.path.join(tmp, "folha_final.jpg"))
    print(json.dumps({"mp4": final, "capa": capa, "ffprobe": json.loads(info), "problemas": probs, "folha_final": os.path.join(tmp, "folha_final.jpg")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
