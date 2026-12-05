# Trilha original (sem direitos de terceiros): lo-fi suave de "dia de jogo".
# Apito no começo, piano elétrico com acordes C–G–Am–F, baixo, batida leve,
# chocalho, melodia de sininho e um "murmúrio de torcida" bem baixo ao fundo.
import numpy as np, wave, sys
SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 21.0
BPM = 92
beat = 60 / BPM
N = int(SR * DUR)
out = np.zeros(N)
rng = np.random.default_rng(7)

def add(sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    out[i:i + len(sig)] += sig * gain

def note(f, d, kind="ep"):
    t = np.arange(int(d * SR)) / SR
    if kind == "ep":  # piano elétrico: seno + harmônicos com decaimento
        s = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*3) + 0.12*np.sin(2*np.pi*3*f*t)*np.exp(-t*5)
        env = np.minimum(1, t / 0.012) * np.exp(-t * 1.4)
    elif kind == "bell":
        s = np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*2.01*f*t)*np.exp(-t*4)
        env = np.minimum(1, t / 0.005) * np.exp(-t * 3.2)
    elif kind == "bass":
        s = np.sin(2*np.pi*f*t) + 0.2*np.sin(2*np.pi*2*f*t)
        env = np.minimum(1, t / 0.01) * np.exp(-t * 2.2)
    return s * env

def kick(t0):
    t = np.arange(int(0.35 * SR)) / SR
    f = 45 + 70 * np.exp(-t * 28)
    add(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 9), t0, 0.55)

def hat(t0, g):
    t = np.arange(int(0.06 * SR)) / SR
    n = rng.standard_normal(len(t)); n = np.diff(np.concatenate([[0], n]))  # passa-alta simples
    add(n * np.exp(-t * 70), t0, g)

def whistle(t0, d):
    t = np.arange(int(d * SR)) / SR
    f = 2900 + 60 * np.sin(2*np.pi*42*t)  # trinado do apito
    s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, t/0.02) * np.minimum(1, (d - t)/0.05)
    add(s, t0, 0.10)

m = lambda n: 440 * 2 ** ((n - 69) / 12)
chords = [[60, 64, 67, 71], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 64]]  # Cmaj7 G Am7 Fmaj7
roots = [48, 43, 45, 41]
melody = [76, 79, 81, 79, 76, 74, 72, 74]  # pentatônica, bem espaçada
bar = 4 * beat
start = 0.55
nb = int((DUR - start) / bar) + 1
for b in range(nb):
    t0 = start + b * bar
    c = chords[b % 4]
    for k in (0, 2):  # acordes nos tempos 1 e 3, levemente "dedilhados"
        for j, n in enumerate(c):
            add(note(m(n), 2.2, "ep"), t0 + k * beat + j * 0.018, 0.085)
    add(note(m(roots[b % 4]), 1.6, "bass"), t0, 0.32)
    add(note(m(roots[b % 4] + 7), 0.9, "bass"), t0 + 2.5 * beat, 0.2)
    if b >= 1:
        kick(t0); kick(t0 + 2 * beat); kick(t0 + 2.75 * beat)
        for h in range(8):
            hat(t0 + h * beat / 2 + 0.01, 0.035 if h % 2 else 0.05)
    if b >= 2 and b % 2 == 0:
        for j in range(4):
            add(note(m(melody[(b * 2 + j) % len(melody)]), 1.2, "bell"), t0 + j * beat * 0.75 + beat, 0.07)

# torcida ao fundo: ruído filtrado com "ondas"
crowd = rng.standard_normal(N)
k = np.ones(400) / 400
crowd = np.convolve(crowd, k, mode="same") - np.convolve(crowd, np.ones(40) / 40, mode="same") * 0.6
tt = np.arange(N) / SR
crowd *= 0.5 + 0.5 * np.sin(2*np.pi*0.18*tt) ** 2
out += crowd / np.max(np.abs(crowd)) * 0.035
whistle(0.08, 0.38)

# fade in/out e normalização
fade = int(1.6 * SR)
out[-fade:] *= np.linspace(1, 0, fade) ** 1.5
out[: int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))
out = out / np.max(np.abs(out)) * 0.82
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", DUR)
