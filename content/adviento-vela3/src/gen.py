#!/usr/bin/env python3
"""Voces reel · encendido de la 3ª vela de Adviento (la Alegría · Gaudete). Carlota/Javi."""
import json, base64, subprocess, os
CARLOTA="ODQQw99uvxi7piSglbBJ"; JAVI="aYbngTsp5kp0sibI3Z0T"
S_C={"stability":0.44,"similarity_boost":0.82,"style":0.32,"use_speaker_boost":True,"speed":1.03}
S_J={"stability":0.42,"similarity_boost":0.85,"style":0.34,"use_speaker_boost":True,"speed":1.04}
J=JAVI; C=CARLOTA
LINEAS=[
 (J,"Hoy encendemos la tercera vela del Adviento. Y fíjate: esta es rosa."),
 (C,"Es la vela de la Alegría. El domingo de «Gaudete»."),
 (J,"Entre el morado de la espera, un destello de rosa: la alegría ya asoma."),
 (C,"¿Por qué? Porque el Señor está cerca. Y eso lo cambia todo."),
 (J,"San Pablo lo grita: «Alegraos siempre en el Señor; os lo repito: alegraos»."),
 (C,"No es la alegría de que todo vaya bien. Es más honda: Dios viene a salvarte."),
 (J,"El profeta lo canta: «Grita de júbilo; el Señor, tu Dios, está en medio de ti»."),
 (C,"Por eso hoy la Iglesia respira: ya falta menos, la luz le gana al morado."),
 (J,"Deja que esa alegría entre en tu casa, aunque hoy vengas cansado."),
 (C,"Enciende la Alegría. Reza el Adviento con nosotros."),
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
