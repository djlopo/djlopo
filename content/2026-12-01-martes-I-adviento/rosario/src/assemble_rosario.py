#!/usr/bin/env python3
"""Ensambla el Rosario completo (Dolorosos) reutilizando los bloques, con pausas,
y calcula los tiempos de cada sección (para rótulos y capítulos)."""
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE, "manifest.json")))

def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)
def sil(name, t):
    p=os.path.join(HERE, name)
    subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(t),"-c:a","libmp3lame","-q:a","9",p],capture_output=True)
    return p
SILD={g:sil(f"_s{int(g*10):02d}.mp3",g) for g in (0.4,0.5,0.6,0.8,1.0)}

MIST=[("m1","1.º · Oración en el Huerto"),("m2","2.º · La Flagelación"),("m3","3.º · La Coronación de espinas"),
      ("m4","4.º · Camino del Calvario"),("m5","5.º · La Crucifixión y Muerte")]

seq=[]  # (clip_key, gap_after)
def add(k,g): seq.append((k,g))
# --- intro ---
add("senal",0.5); add("ofrec",0.8); add("credo",0.6); add("padre",0.5)
add("ave",0.4); add("ave",0.4); add("ave",0.5); add("gloria",1.0)
# --- misterios ---
sect=[("Introducción",0.0)]
for mk,_ in MIST:
    add(mk,0.5); add("padre",0.5)
    for i in range(10): add("ave",0.4)
    add("gloria",0.5); add("fatima",1.0)
# --- cierre ---
add("salve",0.6); add("cierre",0.0)

# construir lista concat + tiempos
lst=os.path.join(HERE,"_concat.txt")
t=0.0; marks=[]; seen_mk=0
with open(lst,"w") as f:
    for k,g in seq:
        clip=os.path.join(HERE,f"r_{k}.mp3")
        if k in ("m1","m2","m3","m4","m5"):
            marks.append((k, round(t,2)))
        f.write(f"file '{clip}'\n")
        t+=M[k]
        if g>0:
            f.write(f"file '{SILD[g]}'\n"); t+=g
out=os.path.join(HERE,"rosario_voz.mp3")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",lst,"-c:a","libmp3lame","-q:a","2",out],capture_output=True)
total=dur(out)

# secciones (para rótulos y capítulos): intro -> hasta m1; cada misterio hasta el siguiente; m5 hasta salve
sections=[]
intro_end=marks[0][1]
sections.append({"label":"Introducción (Credo y primeras cuentas)","start":0.0,"end":intro_end})
for idx,(mk,st) in enumerate(marks):
    end = marks[idx+1][1] if idx+1<len(marks) else None
    sections.append({"label":MIST[idx][1],"start":st,"end":end})
# salve/cierre: desde fin del último misterio... aproximamos: último misterio dura hasta total - (salve+cierre+pausas)
salve_len = M["salve"]+0.6+M["cierre"]
salve_start = round(total - salve_len,2)
sections[-1]["end"]=salve_start
sections.append({"label":"Salve y despedida","start":salve_start,"end":round(total,2)})

json.dump({"total":round(total,2),"sections":sections},open(os.path.join(HERE,"sections.json"),"w"),ensure_ascii=False,indent=1)
mm=int(total//60); ss=int(total%60)
print(f"ROSARIO total: {total:.1f}s = {mm}:{ss:02d}")
for s in sections:
    a=s["start"]; print(f"  {int(a//60)}:{int(a%60):02d}  {s['label']}")
