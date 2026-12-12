#!/usr/bin/env python3
"""Voces reel · liturgia de encendido en familia de la 3a vela (Alegria). Javi guia / Carlota."""
import json, base64, subprocess, os
CARLOTA="ODQQw99uvxi7piSglbBJ"; JAVI="aYbngTsp5kp0sibI3Z0T"
S_C={"stability":0.46,"similarity_boost":0.82,"style":0.28,"use_speaker_boost":True,"speed":1.02}
S_J={"stability":0.44,"similarity_boost":0.85,"style":0.26,"use_speaker_boost":True,"speed":1.03}
J=JAVI; C=CARLOTA
LINEAS=[
 (J,"Vamos a encender en familia la tercera vela del Adviento. Apagad las pantallas y reuníos un momento."),
 (C,"Encendéis la corona y hacéis juntos la señal de la cruz."),
 (J,"«En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén»."),
 (J,"A los más pequeños, explicádselo con sencillez:"),
 (C,"«Encendemos la vela rosa: ¡es el domingo de la alegría! Jesús ya está muy cerca»."),
 (J,"Ahora encendéis la vela rosa, la de la Alegría."),
 (C,"Escuchamos la Palabra, de san Pablo a los Filipenses:"),
 (J,"«Estad siempre alegres en el Señor; os lo repito: estad alegres. El Señor está cerca»."),
 (J,"Y rezáis juntos, para encenderla:"),
 (C,"«Llena de alegría nuestro corazón, Señor, porque Tú estás muy cerca»."),
 (J,"Para hablar en familia: ¿qué cosa buena agradeces esta semana? ¿A quién puedes alegrar el día?"),
 (C,"Termináis con el Padrenuestro. ¡Feliz domingo de la alegría!"),
 (C,"Guárdalo y reza el Adviento en familia con nosotros."),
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
    tot=0
    for i,(v,t) in enumerate(LINEAS,1):
        SET=S_C if v==C else S_J
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_s{i}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",i,code,open(resp).read()[:150]); break
        d=json.load(open(resp)); open(f"voz-{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"{i:02d}-words.json","w"),ensure_ascii=False); os.remove(resp)
        dd=dur(f"voz-{i:02d}.mp3"); tot+=dd; print(f"  {i} [{'Javi' if v==J else 'Carlota'}] {dd:.2f}s")
    print("TOTAL",round(tot,1),"s")
