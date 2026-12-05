import subprocess, sys, os
D = sys.argv[1]
scenes = sorted(f for f in os.listdir(D + "/scenes") if f.endswith(".png"))
dur = {"00-gancho.png": 3.0, "99-final.png": 3.4}
X = 0.4
trans = ["fade", "slideleft", "slideleft", "slideleft", "slideleft", "slideleft", "fadeblack"]
durs = [dur.get(s, 2.6) for s in scenes]
total = sum(durs) - X * (len(scenes) - 1)
subprocess.run(["python3", D + "/music.py", D + "/musica.wav", f"{total + 0.05:.2f}"], check=True)
args = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
for s, d in zip(scenes, durs):
    args += ["-loop", "1", "-framerate", "30", "-t", f"{d}", "-i", f"{D}/scenes/{s}"]
args += ["-i", D + "/musica.wav"]
f = []
for i, d in enumerate(durs):
    n = int(d * 30)
    # zoom bem leve (1,00 → 1,035): dá movimento sem cortar as telas, que têm margem
    f.append(f"[{i}:v]scale=2160:3840,zoompan=z='1+0.035*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1,format=yuv420p[v{i}]")
prev = "v0"; t = durs[0]
for i in range(1, len(durs)):
    off = t - X
    f.append(f"[{prev}][v{i}]xfade=transition={trans[i-1]}:duration={X}:offset={off:.3f}[x{i}]")
    prev = f"x{i}"; t = off + durs[i]
f.append(f"[{len(durs)}:a]afade=t=out:st={total-1.2:.2f}:d=1.2,aformat=channel_layouts=stereo[a]")
args += ["-filter_complex", ";".join(f), "-map", f"[{prev}]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", D + "/prancheta-tiktok.mp4"]
subprocess.run(args, check=True)
print("total", round(total, 2))
