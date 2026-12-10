"""Descobre o instante real de cada palavra da locução (para cenas e efeitos não saírem fora de hora).

Uso: python3 automacao/scripts/alinhar.py <id>
Saída: automacao/audio/<id>.words.json = {"mp3_bytes": n, "palavras": [[palavra, segundo no mp3], ...]}
Usa o reconhecedor Parakeet (sherpa-onnx), baixado do GitHub na primeira vez (~460 MB, não vai pro repositório).
"""
import json, os, re, subprocess, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NOME = "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8"
URL = f"https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NOME}.tar.bz2"
CACHE = os.path.expanduser("~/.cache/cria-asr")


def reconhecedor():
    try:
        import sherpa_onnx
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "sherpa-onnx", "--break-system-packages"], check=True)
        import sherpa_onnx
    d = os.path.join(CACHE, NOME)
    if not os.path.exists(os.path.join(d, "tokens.txt")):
        os.makedirs(CACHE, exist_ok=True)
        arq = os.path.join(CACHE, "modelo.tar.bz2")
        subprocess.run(["curl", "-sfL", "-o", arq, URL], check=True)
        subprocess.run(["tar", "xjf", arq, "-C", CACHE], check=True)
        os.remove(arq)
    return sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=f"{d}/encoder.int8.onnx", decoder=f"{d}/decoder.int8.onnx", joiner=f"{d}/joiner.int8.onnx",
        tokens=f"{d}/tokens.txt", model_type="nemo_transducer", num_threads=2)


def alinhar(ep_id):
    import numpy as np
    mp3 = os.path.join(RAIZ, "automacao", "audio", f"{ep_id}.mp3")
    saida = mp3[:-4] + ".words.json"
    if os.path.exists(saida):
        d = json.load(open(saida))
        if d.get("mp3_bytes") == os.path.getsize(mp3):
            return d["palavras"]
    rec = reconhecedor()
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                     capture_output=True, check=True).stdout, np.float32)
    r = subprocess.run(["ffmpeg", "-i", mp3, "-af", "silencedetect=noise=-34dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
    meios = [(float(a) + float(b)) / 2 for a, b in zip(re.findall(r"silence_start: ([\d.]+)", r), re.findall(r"silence_end: ([\d.]+)", r))]
    cortes, fim = [0.0], len(x) / 16000
    while fim - cortes[-1] > 22:  # blocos curtos, cortados em pausas
        c = [m for m in meios if cortes[-1] + 8 < m <= cortes[-1] + 22]
        cortes.append(c[-1] if c else cortes[-1] + 22)
    cortes.append(fim)
    palavras = []
    for a, b in zip(cortes, cortes[1:]):
        s = rec.create_stream(); s.accept_waveform(16000, x[int(a * 16000):int(b * 16000)]); rec.decode_stream(s)
        novo = True
        for tok, t in zip(s.result.tokens, s.result.timestamps):
            if tok.startswith((" ", "\u2581")) or novo:
                palavras.append([tok.strip(" \u2581"), round(float(t) + a, 3)])
            else:
                palavras[-1][0] += tok
            novo = False
    json.dump({"mp3_bytes": os.path.getsize(mp3), "palavras": palavras}, open(saida, "w"), ensure_ascii=False)
    return palavras


if __name__ == "__main__":
    p = alinhar(sys.argv[1])
    print(len(p), "palavras:", " ".join(w for w, _ in p))
