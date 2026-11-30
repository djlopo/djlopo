#!/usr/bin/env python3
"""Voces del vídeo largo Evangelio+Reflexión (Lc 10,21-24). Carlota narra / Javi remate."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
JAVI = "aYbngTsp5kp0sibI3Z0T"
# lectura serena para el Evangelio/reflexión
S_C = {"stability": 0.5, "similarity_boost": 0.85, "style": 0.28, "use_speaker_boost": True, "speed": 0.98}
S_J = {"stability": 0.44, "similarity_boost": 0.85, "style": 0.3, "use_speaker_boost": True, "speed": 1.0}

LINEAS = [
 # --- Evangelio (Lc 10,21-24) ---
 (CARLOTA, "En aquel tiempo, Jesús, lleno de la alegría del Espíritu Santo, exclamó:"),
 (CARLOTA, "«Te doy gracias, Padre, Señor del cielo y de la tierra, porque has escondido estas cosas a los sabios y entendidos, y se las has revelado a los pequeños."),
 (CARLOTA, "Sí, Padre, así te ha parecido bien. Todo me lo ha entregado mi Padre, y nadie conoce quién es el Hijo sino el Padre; ni quién es el Padre sino el Hijo, y aquel a quien el Hijo se lo quiera revelar»."),
 (CARLOTA, "Y, volviéndose a los discípulos, les dijo aparte: «Dichosos los ojos que ven lo que vosotros veis."),
 (CARLOTA, "Porque os digo que muchos profetas y reyes quisieron ver lo que vosotros veis, y no lo vieron; y oír lo que oís, y no lo oyeron»."),
 # --- Reflexión ---
 (CARLOTA, "Jesús se estremece de alegría y bendice al Padre por algo sorprendente: las cosas de Dios no las entendieron los sabios ni los poderosos, sino los sencillos."),
 (CARLOTA, "Dios no se revela al que todo lo sabe, sino al que se hace pequeño; al que mira con los ojos limpios de un niño."),
 (CARLOTA, "Y esa es la gracia que más necesitamos en este Adviento. Porque el Señor viene, pero viene callado: en un Niño, en un pesebre, en lo escondido de tu vida de cada día."),
 (CARLOTA, "Si lo buscas entre lo grande y lo ruidoso, te lo perderás. Si lo buscas con humildad, lo encontrarás."),
 (JAVI,    "Hoy Jesús te mira a ti y te dice: «Dichosos los ojos que ven lo que tú ves». Pídele un corazón sencillo, y lo reconocerás."),
 # --- cierre/marca ---
 (JAVI,    "Reza con nosotros cada día. Suscríbete a Tu Oración Diaria."),
]

def words(al):
    ch=al["characters"];st=al["character_start_times_seconds"];et=al["character_end_times_seconds"]
    out=[];cur="";a=None;b=None
    for c,s,e in zip(ch,st,et):
        if c.isspace():
            if cur: out.append({"t":cur,"a":round(a,3),"b":round(b,3)});cur="";a=None
            continue
        if not cur: a=s
        cur+=c;b=e
    if cur: out.append({"t":cur,"a":round(a,3),"b":round(b,3)})
    return out
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)

if __name__=="__main__":
    man=[]
    for i,(v,t) in enumerate(LINEAS,1):
        who="Carlota" if v==CARLOTA else "Javi"; SET=S_C if v==CARLOTA else S_J
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_s{i}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",i,code,open(resp).read()[:200]); break
        d=json.load(open(resp))
        open(f"voz-el-{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"el-{i:02d}-words.json","w"),ensure_ascii=False)
        os.remove(resp); dd=dur(f"voz-el-{i:02d}.mp3")
        man.append({"i":i,"who":who,"dur":round(dd,2)}); print(f"  voz-el-{i:02d} [{who}] {dd:.2f}s")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("TOTAL:", round(sum(m['dur'] for m in man),1),"s")
