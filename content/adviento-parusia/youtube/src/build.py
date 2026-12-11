#!/usr/bin/env python3
"""Monta voz unica + subs.json + datos.json (10 escenas) + musica. YouTube Parusia 16:9."""
import json, os, subprocess
from gen import LINEAS, J, C
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,"..","remotion-adviento","src","parusiayt")
PUB=os.path.join(HERE,"..","remotion-adviento","public")
os.makedirs(OUT,exist_ok=True)
GAP=0.32; V=0.4
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)

# escena por linea (1-indexed rangos)
RANGES=[("intro",1,4),("dos",5,7),("cuando",8,13),("senales",14,17),("reconocer",18,22),
        ("resurrec",23,24),("juicio",25,27),("mundonuevo",28,29),("cierre",30,33),("despedida",34,37)]
def scene_of(i):
    for k,a,b in RANGES:
        if a<=i<=b: return k
    return "intro"

N=len(LINEAS)
t=0.0; parts=[]; line_spans=[]; subs=[]
for idx in range(1,N+1):
    mp3=f"voz-{idx:02d}.mp3"; w=json.load(open(f"{idx:02d}-words.json"))
    d=dur(mp3); a=t; b=t+d
    line_spans.append((idx,a,b)); parts.append(mp3)
    chunk=[]
    for wd in w:
        chunk.append({"t":wd["t"],"a":round(a+wd["a"],3),"b":round(a+wd["b"],3)})
        if len(chunk)>=7: subs.append(chunk); chunk=[]
    if chunk: subs.append(chunk)
    t=b+GAP
fin=round(t-GAP+1.2,3)

# escenas agregadas: a = inicio 1a linea del grupo, b = fin ultima linea
scenes=[]
for k,lo,hi in RANGES:
    seg=[(i,a,b) for (i,a,b) in line_spans if lo<=i<=hi]
    if not seg: continue
    scenes.append({"key":k,"a":round(seg[0][1],3),"b":round(seg[-1][2],3)})

# voz unica con silencios
sil=os.path.join(HERE,"_sil.mp3")
subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(GAP),"-q:a","9",sil],capture_output=True)
cl=os.path.join(HERE,"_cc.txt")
with open(cl,"w") as f:
    for i,mp3 in enumerate(parts):
        f.write(f"file '{os.path.join(HERE,mp3)}'\n")
        if i<len(parts)-1: f.write(f"file '{sil}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",cl,"-c:a","libmp3lame","-q:a","3",os.path.join(PUB,"voz-parusiayt.mp3")],capture_output=True)
print("voz", round(dur(os.path.join(PUB,'voz-parusiayt.mp3')),2),"s")

# musica (loop del tema suave)
musrc=os.path.join(PUB,"adviento","musica_suave.mp3")
if os.path.exists(musrc):
    subprocess.run(["ffmpeg","-y","-stream_loop","-1","-i",musrc,"-t",str(fin+1),"-c:a","libmp3lame","-q:a","4",os.path.join(PUB,"parusiayt-musica.mp3")],capture_output=True)
    print("musica", round(dur(os.path.join(PUB,'parusiayt-musica.mp3')),2),"s")

json.dump(subs,open(os.path.join(OUT,"subs.json"),"w"),ensure_ascii=False)
json.dump({"V":V,"scenes":scenes,"fin":fin},open(os.path.join(OUT,"datos.json"),"w"),ensure_ascii=False)
print("scenes",[s["key"] for s in scenes]); print("n subs",len(subs),"fin",fin)
