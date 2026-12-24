#!/usr/bin/env python3
"""Voces del reel «Poner al Niño Jesús en el Belén · Nochebuena en familia».
Dos voces alternas: J=Javi (guía), C=Carlota (lee/reza). 13 líneas.
La API key de ElevenLabs la inyecta el proxy (no va en la cabecera)."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
JAVI = "aYbngTsp5kp0sibI3Z0T"
SET_C = {"stability": 0.46, "similarity_boost": 0.85, "style": 0.26, "use_speaker_boost": True, "speed": 1.0}
SET_J = {"stability": 0.50, "similarity_boost": 0.85, "style": 0.20, "use_speaker_boost": True, "speed": 1.0}

# (voz, texto)
LINEAS = [
 ("J", "Esta noche es Nochebuena. El pesebre, vacío durante todo el Adviento, por fin se llena. Reuníos un momento junto al belén."),
 ("C", "Apagad las luces de casa y dejad encendida solo la del belén. Y hacemos juntos la señal de la cruz."),
 ("J", "En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."),
 ("J", "Que el más pequeño de la casa sostenga en sus manos la figura del Niño Jesús."),
 ("C", "Escuchamos el Evangelio, según san Lucas."),
 ("J", "María dio a luz a su hijo primogénito, lo envolvió en pañales y lo acostó en un pesebre. Hoy os ha nacido un Salvador."),
 ("C", "Bendecimos el belén. Bendice, Señor, este nacimiento; que al mirarlo recordemos que te hiciste niño por amor nuestro."),
 ("J", "Y ahora, despacio, colocad al Niño en el pesebre."),
 ("C", "Bienvenido, Jesús, a nuestra casa. Nace también en nuestro corazón."),
 ("J", "Cantad juntos un villancico. Esta noche la alegría es para todos."),
 ("C", "A los Reyes Magos, dejadlos todavía lejos: irán acercándose hasta el seis de enero."),
 ("J", "Terminad rezando el Padrenuestro. ¡Feliz y santa Navidad!"),
 ("C", "Guárdalo y vive la Nochebuena en familia con nosotros."),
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

if __name__ == "__main__":
    man=[]
    for i,(voz,t) in enumerate(LINEAS,1):
        vid = CARLOTA if voz=="C" else JAVI
        sett = SET_C if voz=="C" else SET_J
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":sett})
        resp=f"_r{i}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",i,code,open(resp).read()[:200]); break
        d=json.load(open(resp))
        open(os.path.join(HERE,f"voz-nino-{i:02d}.mp3"),"wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(os.path.join(HERE,f"nino-{i:02d}-words.json"),"w"),ensure_ascii=False)
        os.remove(resp); dd=dur(os.path.join(HERE,f"voz-nino-{i:02d}.mp3"))
        man.append({"i":i,"voz":voz,"dur":round(dd,2)}); print(f"  voz-nino-{i:02d} [{voz}] {dd:.2f}s")
    json.dump({"man":man},open(os.path.join(HERE,"manifest.json"),"w"),ensure_ascii=False,indent=1)
    print("TOTAL:", round(sum(m['dur'] for m in man),1),"s")
