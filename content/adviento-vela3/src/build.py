#!/usr/bin/env python3
"""Monta voz unica + subs.json + datos.json (escenas) + musica. Reel 3a vela (Alegria)."""
import json, os, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,"..","remotion-adviento","src","vela3")
PUB=os.path.join(HERE,"..","remotion-adviento","public")
os.makedirs(OUT,exist_ok=True)
GAP=0.24; V=0.30; N=10
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)
parts=[]; t=0.0; scenes=[]; subs=[]
for i in range(1,N+1):
    mp3=f"voz-{i:02d}.mp3"; w=json.load(open(f"{i:02d}-words.json")); d=dur(mp3)
    a=t; b=t+d; scenes.append({"a":round(a,3),"b":round(b,3)})
    chunk=[];
    for wd in w:
        chunk.append({"t":wd["t"],"a":round(a+wd["a"],3),"b":round(a+wd["b"],3)})
        if len(chunk)>=6: subs.append(chunk); chunk=[]
    if chunk: subs.append(chunk)
    parts.append(mp3); t=b+GAP
fin=round(t-GAP+0.9,3)
sil=os.path.join(HERE,"_sil.mp3")
subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(GAP),"-q:a","9",sil],capture_output=True)
cl=os.path.join(HERE,"_cc.txt")
with open(cl,"w") as f:
    for i,mp3 in enumerate(parts):
        f.write(f"file '{os.path.join(HERE,mp3)}'\n")
        if i<len(parts)-1: f.write(f"file '{sil}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",cl,"-c:a","libmp3lame","-q:a","3",os.path.join(PUB,"voz-vela3.mp3")],capture_output=True)
print("voz", round(dur(os.path.join(PUB,'voz-vela3.mp3')),2),"s")
musrc=os.path.join(PUB,"adviento","musica_suave.mp3")
if os.path.exists(musrc):
    subprocess.run(["ffmpeg","-y","-stream_loop","-1","-i",musrc,"-t",str(fin+1),"-c:a","libmp3lame","-q:a","4",os.path.join(PUB,"vela3-musica.mp3")],capture_output=True)
    print("musica", round(dur(os.path.join(PUB,'vela3-musica.mp3')),2),"s")
json.dump(subs,open(os.path.join(OUT,"subs.json"),"w"),ensure_ascii=False)
json.dump({"V":V,"scenes":scenes,"fin":fin},open(os.path.join(OUT,"datos.json"),"w"),ensure_ascii=False)
print("scenes",len(scenes),"subs",len(subs),"fin",fin)
