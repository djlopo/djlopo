#!/usr/bin/env python3
"""Voces del Short del Evangelio (Lc 10,21-24). Carlota / Javi alternos."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
JAVI = "aYbngTsp5kp0sibI3Z0T"
S_C = {"stability": 0.42, "similarity_boost": 0.85, "style": 0.32, "use_speaker_boost": True, "speed": 1.0}
S_J = {"stability": 0.4,  "similarity_boost": 0.85, "style": 0.3,  "use_speaker_boost": True, "speed": 1.04}

LINEAS = [
 (JAVI,    "¿Sabes a quién le revela Dios sus secretos?"),
 (CARLOTA, "No a los sabios, ni a los importantes."),
 (JAVI,    "Sino a los pequeños, a los que tienen corazón de niño."),
 (CARLOTA, "Hoy Jesús se llenó de alegría y dijo: «Dichosos los ojos que ven lo que vosotros veis»."),
 (JAVI,    "Este Adviento, pídele una sola cosa: ojos sencillos para reconocerlo."),
 (CARLOTA, "Porque Dios no se esconde: se revela a quien se hace pequeño."),
 (JAVI,    "El Evangelio completo, en el canal. Reza con nosotros cada día."),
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
        open(f"voz-ev-{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"ev-{i:02d}-words.json","w"),ensure_ascii=False)
        os.remove(resp); dd=dur(f"voz-ev-{i:02d}.mp3")
        man.append({"i":i,"who":who,"dur":round(dd,2)}); print(f"  voz-ev-{i:02d} [{who}] {dd:.2f}s")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("TOTAL:", round(sum(m['dur'] for m in man),1),"s")
