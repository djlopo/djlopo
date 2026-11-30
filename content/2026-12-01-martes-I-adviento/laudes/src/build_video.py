#!/usr/bin/env python3
"""Vídeo de Laudes: imagen + scrim + banner + rótulo de sección + subtítulos + música."""
import json, os, subprocess
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
M=json.load(open(os.path.join(HERE,"manifest.json")))
IMG="/home/user/djlopo/assets/images/laudes_vela_biblia.jpg"
MUS=os.path.join(HERE,"..","musica","musica_suave.mp3")
VOZ=os.path.join(HERE,"laudes_voz.mp3"); OUT=os.path.join(HERE,"Laudes-martes-I-adviento.mp4")
SERIF="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"; SERIFB="/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
ORDEN=["saludo","apertura","invitatorio","himno","sal1","sal2","sal3","lectura","responsorio","benedictus","preces","padre","oracion","conclusion","despedida"]
ROTULO={"apertura":"Invocación inicial","invitatorio":"Invitatorio · Salmo 94","himno":"Himno de Adviento",
 "sal1":"Salmo 23","sal2":"Cántico de Tobías","sal3":"Salmo 32","lectura":"Lectura breve · Génesis 49",
 "responsorio":"Responsorio","benedictus":"Cántico de Zacarías · Benedictus","preces":"Preces",
 "padre":"Padrenuestro","oracion":"Oración","conclusion":"Bendición"}
GAPBIG={"invitatorio","himno","sal1","sal2","sal3","benedictus","preces","oracion"}
def sil(t):
    p=os.path.join(HERE,f"_s{int(t*100):03d}.mp3")
    if not os.path.exists(p): subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(t),"-c:a","libmp3lame","-q:a","9",p],capture_output=True)
    return p
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)

lst=os.path.join(HERE,"_concat.txt"); t=0.0; secs=[]; cues=[]
def add_cue(k,off):
    ws=json.load(open(os.path.join(HERE,f"{k}.words.json")));ch=[]
    for w in ws:
        ch.append(w)
        if len(ch)>=7 or w["t"][-1:] in ".?!»:;":
            cues.append((round(off+ch[0]["a"],2),round(off+ch[-1]["b"],2)," ".join(c["t"] for c in ch)));ch=[]
    if ch: cues.append((round(off+ch[0]["a"],2),round(off+ch[-1]["b"],2)," ".join(c["t"] for c in ch)))
with open(lst,"w") as f:
    for i,k in enumerate(ORDEN):
        if i>0:
            g=0.8 if k in GAPBIG else 0.45; f.write(f"file '{sil(g)}'\n"); t+=g
        secs.append((k,round(t,2))); add_cue(k,t); f.write(f"file '{os.path.join(HERE,k+'.mp3')}'\n"); t+=M[k]
TOTAL=round(t,2)
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",lst,"-c:a","libmp3lame","-q:a","2",VOZ],capture_output=True)
# spans por sección
spans={}
for i,(k,s) in enumerate(secs): spans[k]=(s, secs[i+1][1] if i+1<len(secs) else TOTAL)
# SRT
def ts(x):h=int(x//3600);m=int(x%3600//60);s=x%60;return f"{h:02d}:{m:02d}:{s:06.3f}".replace('.',',')
srt=os.path.join(HERE,"subs.srt")
open(srt,"w").write("".join(f"{i}\n{ts(a)} --> {ts(b)}\n{tx}\n\n" for i,(a,b,tx) in enumerate(cues,1)))
# scrim
W,H=1920,1080; sc=Image.new("RGBA",(W,H),(0,0,0,0)); px=sc.load();plum=(22,15,43)
for y in range(H):
    a=0
    if y<250:a=int(155*(1-y/250))
    if y>640:a=int(220*((y-640)/(H-640)))
    if a:
        for x in range(W): px[x,y]=(*plum,a)
sc.save(os.path.join(HERE,"_scrim.png"))
def tf(n,txt):p=os.path.join(HERE,n);open(p,"w").write(txt);return p
GOLD="0xF4C46A";MARFIL="0xF8EEDD";TENUE="0xB9AE97"
dr=[f"drawtext=fontfile={SERIFB}:textfile={tf('_b1.txt','LAUDES')}:fontcolor={GOLD}:fontsize=52:x=(w-text_w)/2:y=52",
    f"drawtext=fontfile={SERIF}:textfile={tf('_b2.txt','Oración de la mañana · martes I de Adviento')}:fontcolor={MARFIL}:fontsize=32:x=(w-text_w)/2:y=116",
    f"drawtext=fontfile={SERIF}:textfile={tf('_hd.txt','@tuoraciondiariatv')}:fontcolor={TENUE}:fontsize=28:x=w-text_w-40:y=h-52"]
for k,lab in ROTULO.items():
    a,b=spans[k]; lf=tf(f"_r_{k}.txt",lab)
    dr.append(f"drawtext=fontfile={SERIFB}:textfile={lf}:fontcolor={MARFIL}:fontsize=50:x=(w-text_w)/2:y=842:shadowcolor=black@0.6:shadowx=0:shadowy=2:enable='between(t,{a},{b})'")
vf=(f"[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1[bg];"
    f"[bg][1:v]overlay=0:0[v0];[v0]"+",".join(dr)+f"[v1];"
    f"[v1]subtitles={srt}:force_style='FontName=DejaVu Serif,Fontsize=17,PrimaryColour=&H00DDEEF8,OutlineColour=&H90200F16,BorderStyle=1,Outline=2,Shadow=0,Alignment=2,MarginV=42'[vout]")
af=f"[3:a]volume=0.075,afade=t=out:st={TOTAL-3}:d=3[m];[2:a][m]amix=inputs=2:duration=first:normalize=0[a]"
cmd=["ffmpeg","-y","-loop","1","-i",IMG,"-i",os.path.join(HERE,"_scrim.png"),"-i",VOZ,"-stream_loop","-1","-i",MUS,
     "-filter_complex",vf+";"+af,"-map","[vout]","-map","[a]","-r","15","-t",str(TOTAL),
     "-c:v","libx264","-preset","ultrafast","-crf","24","-pix_fmt","yuv420p","-c:a","aac","-b:a","144k","-movflags","+faststart",OUT]
print(f"Laudes {int(TOTAL//60)}:{int(TOTAL%60):02d} · render…")
r=subprocess.run(cmd,capture_output=True,text=True)
print("OK "+OUT if r.returncode==0 else r.stderr[-1200:])
