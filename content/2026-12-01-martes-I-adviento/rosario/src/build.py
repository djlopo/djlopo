#!/usr/bin/env python3
"""Ensambla el Rosario (o un preview) a dos voces + vídeo con cuentas, rótulos, subtítulos.
Uso: python3 build.py [preview|full]"""
import json, os, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
MODE = sys.argv[1] if len(sys.argv)>1 else "preview"
M = json.load(open(os.path.join(HERE,"manifest.json")))
IMG = "/home/user/djlopo/assets/images/rosario_dolorosa_bokeh.jpg"
MUS = os.path.join(HERE,"..","musica","musica_suave.mp3")
OUT = os.path.join(HERE, f"Rosario_{MODE}.mp4")
SERIF="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"; SERIFB="/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
MONO="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

MIST=["Oración en el Huerto","La Flagelación","La Coronación de espinas","Camino del Calvario","Crucifixión y Muerte"]
def dur(k): return M[k]
def sil(t):
    p=os.path.join(HERE,f"_s{int(t*100):03d}.mp3")
    if not os.path.exists(p): subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(t),"-c:a","libmp3lame","-q:a","9",p],capture_output=True)
    return p

# --- construir secuencia (lista de (clip, gap_after)) ---
def decade(k):
    s=[(f"m{k}",0.4),(f"p{k}",0.6),("pn_g",0.25),("pn_p",0.5)]
    for i in range(10): s+=[("ave_g",0.22),("ave_p",0.4)]
    s+=[("gloria_g",0.25),("gloria_p",0.5),("fatima",0.8)]
    return s
seq=[("saludo",0.5),("senal",0.4),("contricion",0.4),("abrelabios",0.7)]
mysteries = [1] if MODE=="preview" else [1,2,3,4,5]
for k in mysteries: seq+=decade(k)
if MODE=="full": seq+=[("salve",0.6),("despedida",0.0)]

# --- ensamblar audio + marcar tiempos (cuentas, misterios, subtítulos) ---
lst=os.path.join(HERE,"_concat.txt"); t=0.0
beads=[]      # (start, n_filled)  durante cada decena
decade_spans=[]  # (mystery_idx, start, end)
cues=[]       # subtítulos (start,end,text)
cur_myst=None; cur_decade_start=None; ave_i=0
def add_cue(clip,off):
    ws=json.load(open(os.path.join(HERE,f"{clip}.words.json")))
    chunk=[];
    for w in ws:
        chunk.append(w)
        if len(chunk)>=6 or w["t"][-1:] in ".?!»:;":
            cues.append((round(off+chunk[0]["a"],2),round(off+chunk[-1]["b"],2)," ".join(c["t"] for c in chunk))); chunk=[]
    if chunk: cues.append((round(off+chunk[0]["a"],2),round(off+chunk[-1]["b"],2)," ".join(c["t"] for c in chunk)))
with open(lst,"w") as f:
    for clip,g in seq:
        if clip.startswith("m") and clip[1:].isdigit():
            if cur_myst is not None: decade_spans.append((cur_myst,cur_decade_start,round(t,2)))
            cur_myst=int(clip[1:])-1; cur_decade_start=round(t,2); ave_i=0
        if clip=="ave_g":
            ave_i+=1; beads.append((round(t,2),ave_i))
        add_cue(clip,t)
        f.write(f"file '{os.path.join(HERE,clip+'.mp3')}'\n"); t+=dur(clip)
        if g>0: f.write(f"file '{sil(g)}'\n"); t+=g
    if cur_myst is not None: decade_spans.append((cur_myst,cur_decade_start,round(t,2)))
TOTAL=round(t,2)
VOZ=os.path.join(HERE,f"voz_{MODE}.mp3")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",lst,"-c:a","libmp3lame","-q:a","2",VOZ],capture_output=True)

# --- SRT ---
def ts(x): h=int(x//3600);m=int(x%3600//60);s=x%60; return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".",",")
srt=os.path.join(HERE,f"subs_{MODE}.srt")
with open(srt,"w") as f:
    for i,(a,b,tx) in enumerate(cues,1): f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{tx}\n\n")

# --- scrim ---
W,H=1920,1080; sc=Image.new("RGBA",(W,H),(0,0,0,0)); px=sc.load(); plum=(22,15,43)
for y in range(H):
    a=0
    if y<250: a=int(150*(1-y/250))
    if y>640: a=int(220*((y-640)/(H-640)))
    if a:
        for x in range(W): px[x,y]=(*plum,a)
sc.save(os.path.join(HERE,"_scrim.png"))

def tf(n,txt): p=os.path.join(HERE,n); open(p,"w").write(txt); return p
GOLD="0xF4C46A"; MARFIL="0xF8EEDD"; TENUE="0xB9AE97"; DIM="0x6A5E54"
dr=[f"drawtext=fontfile={SERIFB}:textfile={tf('_b1.txt','SANTO ROSARIO')}:fontcolor={GOLD}:fontsize=50:x=(w-text_w)/2:y=48",
    f"drawtext=fontfile={SERIF}:textfile={tf('_b2.txt','Misterios Dolorosos · martes')}:fontcolor={MARFIL}:fontsize=32:x=(w-text_w)/2:y=112",
    f"drawtext=fontfile={SERIF}:textfile={tf('_hd.txt','@tuoraciondiariatv')}:fontcolor={TENUE}:fontsize=28:x=w-text_w-40:y=h-52"]
# rótulo de misterio por decena
for mi,a,b in decade_spans:
    lab=tf(f"_my{mi}.txt",f"{mi+1}.º misterio doloroso · {MIST[mi]}")
    dr.append(f"drawtext=fontfile={SERIFB}:textfile={lab}:fontcolor={MARFIL}:fontsize=46:x=(w-text_w)/2:y=726:shadowcolor=black@0.6:shadowx=0:shadowy=2:enable='between(t,{a},{b})'")
# cuentas: base 10 + relleno dorado por Avemaría
BX=760; BY=806; FS=52
dr.append(f"drawtext=fontfile={MONO}:text='{'○'*10}':fontcolor={DIM}:fontsize={FS}:x={BX}:y={BY}:enable='{'+'.join([f'between(t,{a},{b})' for _,a,b in decade_spans])}'")
for idx,(a,n) in enumerate(beads):
    b_end = beads[idx+1][0] if idx+1<len(beads) and beads[idx+1][1]>n else next((e for _,s,e in decade_spans if s<=a<e),a+6)
    dr.append(f"drawtext=fontfile={MONO}:text='{'●'*n}':fontcolor={GOLD}:fontsize={FS}:x={BX}:y={BY}:enable='between(t,{a},{b_end})'")

vf=(f"[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1[bg];"
    f"[bg][1:v]overlay=0:0[v0];[v0]"+",".join(dr)+f"[v1];"
    f"[v1]subtitles={srt}:force_style='FontName=DejaVa Serif,Fontsize=17,PrimaryColour=&H00DDEEF8,OutlineColour=&H90200F16,BorderStyle=1,Outline=2,Shadow=0,Alignment=2,MarginV=40'[vout]")
af=f"[3:a]volume=0.07,afade=t=out:st={TOTAL-3}:d=3[m];[2:a][m]amix=inputs=2:duration=first:normalize=0[a]"
FPS = "30" if MODE=="preview" else "15"  # imagen casi fija: 15 fps basta y acelera mucho
cmd=["ffmpeg","-y","-loop","1","-i",IMG,"-i",os.path.join(HERE,"_scrim.png"),"-i",VOZ,"-stream_loop","-1","-i",MUS,
     "-filter_complex",vf+";"+af,"-map","[vout]","-map","[a]","-r",FPS,"-t",str(TOTAL),
     "-c:v","libx264","-preset","ultrafast","-crf","23","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart",OUT]
print(f"{MODE}: {int(TOTAL//60)}:{int(TOTAL%60):02d} · {len(beads)} cuentas · render…")
r=subprocess.run(cmd,capture_output=True,text=True)
print("OK "+OUT if r.returncode==0 else r.stderr[-1400:])
