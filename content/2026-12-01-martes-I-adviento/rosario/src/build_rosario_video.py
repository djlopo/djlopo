#!/usr/bin/env python3
"""Vídeo del Rosario: imagen Virgen + scrim + rótulos por misterio + voz + música suave."""
import json, os, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
SC = json.load(open(os.path.join(HERE,"sections.json")))
TOTAL = SC["total"]
IMG = "/home/user/djlopo/assets/images/rosario_dolorosa_bokeh.jpg"
MUS = os.path.join(HERE,"..","musica","musica_suave.mp3")
VOZ = os.path.join(HERE,"rosario_voz.mp3")
OUT = os.path.join(HERE,"Rosario-Dolorosos.mp4")
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIFB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"

# --- scrim (bandas oscuras arriba/abajo para legibilidad) ---
W,H=1920,1080; scrim=Image.new("RGBA",(W,H),(0,0,0,0)); px=scrim.load()
plum=(22,15,43)
for y in range(H):
    a=0
    if y<300: a=int(165*(1-y/300))
    if y>770: a=int(215*((y-770)/(H-770)))
    if a:
        for x in range(W): px[x,y]=(plum[0],plum[1],plum[2],a)
scrim.save(os.path.join(HERE,"_scrim.png"))

def esc(p): return p.replace(":","\\:")
def tf(name,text):
    p=os.path.join(HERE,name); open(p,"w").write(text); return p

GOLD="0xF4C46A"; MARFIL="0xF8EEDD"; TENUE="0xB9AE97"
banner=tf("_t_banner.txt","SANTO ROSARIO")
banner2=tf("_t_banner2.txt","Misterios Dolorosos · martes")
handle=tf("_t_handle.txt","@tuoraciondiariatv")

draw=[]
draw.append(f"drawtext=fontfile={SERIFB}:textfile={banner}:fontcolor={GOLD}:fontsize=54:x=(w-text_w)/2:y=56")
draw.append(f"drawtext=fontfile={SERIF}:textfile={banner2}:fontcolor={MARFIL}:fontsize=34:x=(w-text_w)/2:y=126")
draw.append(f"drawtext=fontfile={SERIF}:textfile={handle}:fontcolor={TENUE}:fontsize=30:x=w-text_w-44:y=h-56")
for i,s in enumerate(SC["sections"]):
    lab=tf(f"_t_s{i}.txt", s["label"])
    end=s["end"] if s["end"] else TOTAL
    draw.append(f"drawtext=fontfile={SERIFB}:textfile={lab}:fontcolor={MARFIL}:fontsize=58:x=(w-text_w)/2:y=902:"
                f"shadowcolor=black@0.6:shadowx=0:shadowy=3:enable='between(t,{s['start']},{end})'")

vf=("[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1[bg];"
    "[bg][1:v]overlay=0:0[v0];[v0]"+",".join(draw)+"[vout]")
af=f"[3:a]volume=0.085,afade=t=out:st={TOTAL-3}:d=3[m];[2:a][m]amix=inputs=2:duration=first:normalize=0[a]"

cmd=["ffmpeg","-y","-loop","1","-i",IMG,"-i",os.path.join(HERE,"_scrim.png"),
     "-i",VOZ,"-stream_loop","-1","-i",MUS,
     "-filter_complex",vf+";"+af,"-map","[vout]","-map","[a]",
     "-r","30","-t",str(TOTAL),"-c:v","libx264","-preset","veryfast","-crf","21",
     "-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT]
print("render…")
r=subprocess.run(cmd,capture_output=True,text=True)
if r.returncode!=0: print(r.stderr[-1500:])
else: print("OK", OUT)
