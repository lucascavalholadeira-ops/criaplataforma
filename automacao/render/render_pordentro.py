"""Render do formato "por dentro" (adaptação dos virais do willianmuller_): cena 2D em pordentro.html.
Reaproveita de render.py a voz em 1.2x, o alinhamento das palavras, a trilha e a mixagem.

Uso: python3 automacao/render/render_pordentro.py <id> [--previa]
Sem navegador: desenha com @napi-rs/canvas no Node (RN_DIR aponta para a pasta com render-node.js).
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import render as R

RN = os.environ.get("RN_DIR", "/home/claude/rn")
HTML = os.path.join(AQUI, "pordentro.html")


def efeitos(spec, dur):
    out = np.zeros(int((dur + 8) * R.SR))
    def put(nome, t, vol=1.0):
        s = R.sfx(nome) * vol; q = int(max(0, t) * R.SR); out[q:q + len(s)] += s[: len(out) - q]
    for i, f in enumerate(spec["frases"]):
        t0, d = f["t0"], f["t1"] - f["t0"]; c = f["cena"]
        if i == 0: put("whoosh", .1, .8); put("pop", 1.2, .6)
        elif c in ("msg1", "msg2"): put("pop", t0 + .05, .9)
        elif c == "celular": put("pop", t0 + .1, .8)
        elif c == "branca": put("riser", t0); put("cadeado", t0 + d * .45, .8)
        elif c == "nervo": put("whoosh", t0, .6); put("cadeado", t0 + d * .45, .7)
        elif c == "parabens": put("sino", t0 + .05, .5)
        elif c == "conversa":
            for k in range(3): put("pop", t0 + d * (.12 + k * .2), .6)
        elif c == "espera":
            for k in range(3): put("pop", t0 + d * k * .28, .6)
        elif c == "dias":
            for k in range(14): put("tecla", t0 + d * .75 * (k + 1) / 14, .5)
        else: put("whoosh", t0, .45); put("pop", t0 + .35, .5)
    return out[: int(dur * R.SR)]


def quadros(spec_arq, tempos, pasta):
    subprocess.run(["node", os.path.join(RN, "render-node.js"), spec_arq, HTML, "quadros", ",".join(f"{t:.2f}" for t in tempos), pasta], check=True)
    return [os.path.join(pasta, f"q_{t:06.2f}.jpg") for t in tempos]


def trecho(args):
    spec_arq, ini, fim, saida = args
    node = subprocess.Popen(["node", os.path.join(RN, "render-node.js"), spec_arq, HTML, "video", str(ini), str(fim)], stdout=subprocess.PIPE)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(R.FPS), "-c:v", "mjpeg", "-i", "-",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", saida], stdin=node.stdout, check=True)
    node.wait(); return saida


def main():
    ep_id = sys.argv[1]; previa = "--previa" in sys.argv
    spec = json.load(open(os.path.join(R.RAIZ, "automacao", "episodios", f"{ep_id}.json")))
    mp3 = os.path.join(R.RAIZ, "automacao", "audio", f"{ep_id}.mp3")
    tmp = f"/tmp/reel-{ep_id}"; os.makedirs(tmp, exist_ok=True)
    voz = os.path.join(tmp, "voz.wav")
    R.sh(["ffmpeg", "-y", "-i", mp3, "-af", f"rubberband=tempo={R.TEMPO}:formant=preserved:pitchq=quality", "-ac", "1", "-ar", str(R.SR), voz])
    fala_fim, iguais = R.tempos_frases(spec["frases"], voz, ep_id)
    dur = round(fala_fim + 0.6, 2); spec["dur"] = dur
    spec_arq = os.path.join(tmp, "spec.json"); json.dump(spec, open(spec_arq, "w"), ensure_ascii=False)
    print(f"locução {iguais:.0%}; duração {dur}s")
    for f in spec["frases"]: print(f"{f['t0']:6.2f} {f['cena']:10s} {f['texto']}")
    tempos = [round(f["t0"] + (f["t1"] - f["t0"]) * .7, 2) for f in spec["frases"]] + [round(dur - .3, 2)]
    R.folha(quadros(spec_arq, tempos, tmp), os.path.join(tmp, "folha.jpg"), cols=6)
    R.folha(quadros(spec_arq, [0.1, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0], os.path.join(tmp)), os.path.join(tmp, "gancho.jpg"), cols=4)
    print("folha:", os.path.join(tmp, "folha.jpg"))
    if previa: return
    R.salvar_wav(os.path.join(tmp, "musica.wav"), R.trilha(dur))
    R.salvar_wav(os.path.join(tmp, "efeitos.wav"), efeitos(spec, dur))
    n = int(dur * R.FPS); partes = max(1, min(os.cpu_count() or 1, 4))
    cortes = [round(n * k / partes) for k in range(partes + 1)]
    args = [(spec_arq, cortes[k], cortes[k + 1], os.path.join(tmp, f"parte{k}.mp4")) for k in range(partes)]
    with ThreadPoolExecutor(partes) as ex: saidas = list(ex.map(trecho, args))
    lista = os.path.join(tmp, "lista.txt"); open(lista, "w").write("".join(f"file '{s}'\n" for s in saidas))
    video = os.path.join(tmp, "video.mp4"); R.sh(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", video])
    final = os.path.join(R.RAIZ, "public", "reels", f"{ep_id}.mp4")
    filtro = ("[0:a]asplit=2[v][vk];[1:a]volume=0.75[m];[2:a]volume=0.32[e];"
              "[m][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[v][md][e]amix=inputs=3:normalize=0[a]")
    mix = os.path.join(tmp, "mix.wav")
    R.sh(["ffmpeg", "-y", "-i", voz, "-i", os.path.join(tmp, "musica.wav"), "-i", os.path.join(tmp, "efeitos.wav"), "-filter_complex", filtro, "-map", "[a]", "-c:a", "pcm_f32le", mix])
    med = subprocess.run(["ffmpeg", "-i", mix, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    ganho = -14.0 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", med)[-1])
    R.sh(["ffmpeg", "-y", "-i", video, "-i", mix, "-map", "0:v", "-map", "1:a", "-af", f"volume={ganho:.2f}dB,alimiter=limit=0.84:attack=5:release=80:level=disabled",
          "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(dur), "-movflags", "+faststart", final])
    capa = os.path.join(R.RAIZ, "public", "reels", f"{ep_id}.jpg")
    sc = dict(spec, capa=True); capa_arq = os.path.join(tmp, "spec-capa.json"); json.dump(sc, open(capa_arq, "w"), ensure_ascii=False)
    os.makedirs(os.path.join(tmp, "capa"), exist_ok=True); quadros(capa_arq, [0.45], os.path.join(tmp, "capa"))
    R.sh(["ffmpeg", "-y", "-i", os.path.join(tmp, "capa", "q_000.45.jpg"), "-q:v", "3", capa])
    det = subprocess.run(["ffmpeg", "-i", final, "-vf", "blackdetect=d=0.3:pix_th=0.05,freezedetect=n=0.001:d=1.5", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    probs = re.findall(r"(black_start:[\d.]+|freeze_start: [\d.]+)", det)
    fs = [os.path.join(tmp, f"f_{i:02d}.jpg") for i in range(18)]
    for i, a in enumerate(fs): R.sh(["ffmpeg", "-y", "-ss", str(dur * (i + .5) / 18), "-i", final, "-frames:v", "1", "-q:v", "4", a])
    R.folha(fs, os.path.join(tmp, "folha_final.jpg"), cols=6)
    info = R.sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration,size", "-of", "json", final]).stdout
    print(json.dumps({"mp4": final, "capa": capa, "problemas": probs, "ffprobe": json.loads(info)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
