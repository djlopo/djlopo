#!/usr/bin/env python3
"""Evangelio + Reflexión (Lc 10,21-24) formato serie: saludo+dedicatoria+despedida. Carlota + Javi."""
import json, base64, subprocess, os
HERE=os.path.dirname(os.path.abspath(__file__))
CARLOTA="ODQQw99uvxi7piSglbBJ"; JAVI="aYbngTsp5kp0sibI3Z0T"
C={"stability":0.45,"similarity_boost":0.8,"style":0.16,"use_speaker_boost":True,"speed":1.03}
J={"stability":0.44,"similarity_boost":0.85,"style":0.3,"use_speaker_boost":True,"speed":1.02}
G=(CARLOTA,C); JV=(JAVI,J)
CLIPS={
 "saludo":(*G,"Bienvenido a Tu Oración Diaria. Hoy, martes de la primera semana de Adviento, escuchamos el Evangelio del día y meditamos una breve reflexión. Deja tu intención en los comentarios. Comencemos."),
 "g1":(*G,"En aquel tiempo, Jesús, lleno de la alegría del Espíritu Santo, exclamó:"),
 "g2":(*G,"«Te doy gracias, Padre, Señor del cielo y de la tierra, porque has escondido estas cosas a los sabios y entendidos, y se las has revelado a los pequeños."),
 "g3":(*G,"Sí, Padre, así te ha parecido bien. Todo me lo ha entregado mi Padre, y nadie conoce quién es el Hijo sino el Padre; ni quién es el Padre sino el Hijo, y aquel a quien el Hijo se lo quiera revelar»."),
 "g4":(*G,"Y, volviéndose a los discípulos, les dijo aparte: «Dichosos los ojos que ven lo que vosotros veis."),
 "g5":(*G,"Porque os digo que muchos profetas y reyes quisieron ver lo que vosotros veis, y no lo vieron; y oír lo que oís, y no lo oyeron»."),
 "r1":(*G,"Jesús se estremece de alegría y bendice al Padre por algo sorprendente: las cosas de Dios no las entendieron los sabios ni los poderosos, sino los sencillos."),
 "r2":(*G,"Dios no se revela al que todo lo sabe, sino al que se hace pequeño; al que mira con los ojos limpios de un niño."),
 "r3":(*G,"Y esa es la gracia que más necesitamos en este Adviento. Porque el Señor viene, pero viene callado: en un Niño, en un pesebre, en lo escondido de tu vida de cada día."),
 "r4":(*G,"Si lo buscas entre lo grande y lo ruidoso, te lo perderás. Si lo buscas con humildad, lo encontrarás."),
 "r5":(*JV,"Hoy Jesús te mira a ti y te dice: «Dichosos los ojos que ven lo que tú ves». Pídele un corazón sencillo, y lo reconocerás."),
 "despedida":(*G,"Gracias por acoger la Palabra con Tu Oración Diaria. Si te ayuda, suscríbete y compártelo. Que el Señor te acompañe hoy; hasta mañana."),
}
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
    man={}
    for k,(v,SET,t) in CLIPS.items():
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_{k}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",k,code,open(resp).read()[:150]); break
        d=json.load(open(resp)); open(f"{k}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"{k}.words.json","w"),ensure_ascii=False); os.remove(resp)
        man[k]=round(dur(f"{k}.mp3"),2); print(f"  {k}: {man[k]}s [{'Javi' if v==JAVI else 'Carlota'}]")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("TOTAL:",round(sum(man.values()),1),"s")
