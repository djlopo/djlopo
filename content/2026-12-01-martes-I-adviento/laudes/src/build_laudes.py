#!/usr/bin/env python3
"""Ensambla Laudes (bloques + pausas) y monta el vídeo (imagen + música + rótulos)."""
import json, os, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE,"manifest.json")))
IMG = "/home/user/djlopo/assets/images/laudes_vela_biblia.jpg"
MUS = os.path.join(HERE,"..","musica","musica_suave.mp3")
VOZ = os.path.join(HERE,"laudes_voz.mp3")
OUT = os.path.join(HERE,"Laudes-Adviento.mp4")
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIFB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"

ORDEN = [("invit","Invitatorio"),("himno","Himno de Adviento"),("salmo","Salmo 62 · Sed de Dios"),
         ("palabra","Palabra de Dios (Rom 13)"),("benedictus","Cántico de Zacarías · Benedictus"),
         ("preces","Preces"),("padre","Padrenuestro"),("oracion","Oración"),("cierre","Bendición final")]
GAP = {"benedictus":1.0,"padre":1.0}  # pausa mayor antes de estos

def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)
def sil(t):
    p=os.path.join(HERE,f"_s{int(t*10):02d}.mp3")
    if not os.path.exists(p): subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(t),"-c:a","libmp3lame","-q:a","9",p],capture_output=True)
    return p

# --- ensamblar audio + secciones ---
lst=os.path.join(HERE,"_concat.txt"); t=0.0; secs=[]
with open(lst,"w") as f:
    for i,(k,lab) in enumerate(ORDEN):
        if i>0:
            g=GAP.get(k,0.7); f.write(f"file '{sil(g)}'\n"); t+=g
        secs.append({"label":lab,"start":round(t,2)}); f.write(f"file '{os.path.join(HERE,f'l_{k}.mp3')}'\n"); t+=M[k]
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",lst,"-c:a","libmp3lame","-q:a","2",VOZ],capture_output=True)
TOTAL=dur(VOZ)
for i,s in enumerate(secs): s["end"]=secs[i+1]["start"] if i+1<len(secs) else round(TOTAL,2)
json.dump({"total":round(TOTAL,2),"sections":secs},open(os.path.join(HERE,"sections.json"),"w"),ensure_ascii=False,indent=1)

# --- scrim ---
W,H=1920,1080; scrim=Image.new("RGBA",(W,H),(0,0,0,0)); px=scrim.load(); plum=(22,15,43)
for y in range(H):
    a=0
    if y<300: a=int(160*(1-y/300))
    if y>760: a=int(215*((y-760)/(H-760)))
    if a:
        for x in range(W): px[x,y]=(*plum,a)
scrim.save(os.path.join(HERE,"_scrim.png"))

def tf(name,text): p=os.path.join(HERE,name); open(p,"w").write(text); return p
GOLD="0xF4C46A"; MARFIL="0xF8EEDD"; TENUE="0xB9AE97"
b1=tf("_t_b1.txt","LAUDES"); b2=tf("_t_b2.txt","Oración de la mañana · Adviento"); hd=tf("_t_hd.txt","@tuoraciondiariatv")
draw=[f"drawtext=fontfile={SERIFB}:textfile={b1}:fontcolor={GOLD}:fontsize=56:x=(w-text_w)/2:y=56",
      f"drawtext=fontfile={SERIF}:textfile={b2}:fontcolor={MARFIL}:fontsize=34:x=(w-text_w)/2:y=128",
      f"drawtext=fontfile={SERIF}:textfile={hd}:fontcolor={TENUE}:fontsize=30:x=w-text_w-44:y=h-56"]
for i,s in enumerate(secs):
    lab=tf(f"_t_s{i}.txt",s["label"])
    draw.append(f"drawtext=fontfile={SERIFB}:textfile={lab}:fontcolor={MARFIL}:fontsize=56:x=(w-text_w)/2:y=904:"
                f"shadowcolor=black@0.6:shadowx=0:shadowy=3:enable='between(t,{s['start']},{s['end']})'")
vf=("[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1[bg];"
    "[bg][1:v]overlay=0:0[v0];[v0]"+",".join(draw)+"[vout]")
af=f"[3:a]volume=0.085,afade=t=out:st={TOTAL-3}:d=3[m];[2:a][m]amix=inputs=2:duration=first:normalize=0[a]"
cmd=["ffmpeg","-y","-loop","1","-i",IMG,"-i",os.path.join(HERE,"_scrim.png"),"-i",VOZ,"-stream_loop","-1","-i",MUS,
     "-filter_complex",vf+";"+af,"-map","[vout]","-map","[a]","-r","30","-t",str(TOTAL),
     "-c:v","libx264","-preset","veryfast","-crf","21","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT]
print(f"Laudes {int(TOTAL//60)}:{int(TOTAL%60):02d} · render…")
r=subprocess.run(cmd,capture_output=True,text=True)
print("OK" if r.returncode==0 else r.stderr[-1200:])
for s in secs: print(f"  {int(s['start']//60)}:{int(s['start']%60):02d}  {s['label']}")
