#!/usr/bin/env python3
"""Voces narracion YouTube · La 2ª venida de Cristo (Parusia). Carlota/Javi."""
import json, base64, subprocess, os
CARLOTA="ODQQw99uvxi7piSglbBJ"; JAVI="aYbngTsp5kp0sibI3Z0T"
S_C={"stability":0.46,"similarity_boost":0.82,"style":0.22,"use_speaker_boost":True,"speed":1.02}
S_J={"stability":0.44,"similarity_boost":0.85,"style":0.24,"use_speaker_boost":True,"speed":1.03}
J=JAVI; C=CARLOTA
LINEAS=[
 # saludo
 (J,"Bienvenidos un día más a Tu Oración Diaria."),
 (C,"Hoy vamos a una pregunta muy de Adviento: ¿qué dice de verdad la Palabra de Dios sobre la segunda venida de Cristo?"),
 (J,"Lo haremos con respeto y con rigor: nada inventado; todo apoyado en la Escritura y en lo que cree la Iglesia."),
 (C,"Y antes de empezar, deja en los comentarios por quién quieres rezar hoy: lo rezamos juntos, como comunidad."),
 # 1 dos venidas
 (J,"Cuando decimos Adviento, pensamos solo en el Niño de Belén. Pero la liturgia de estas semanas no mira sobre todo al pasado: mira al futuro."),
 (C,"Porque hay dos venidas. La primera, humilde, en un pesebre. La segunda, gloriosa, al final de la historia."),
 (J,"Lo rezamos en el Credo: «de nuevo vendrá con gloria para juzgar a vivos y muertos, y su reino no tendrá fin»."),
 # 2 cuando
 (C,"La primera pregunta siempre es la misma: ¿cuándo será?"),
 (J,"Y aquí Jesús es tajante: «el día y la hora nadie los conoce, ni los ángeles del cielo ni el Hijo, sólo el Padre»."),
 (C,"A los apóstoles, que insistían, les dijo: «no os toca a vosotros conocer los tiempos»."),
 (J,"Y san Pablo: «el Día del Señor llegará como un ladrón en la noche»."),
 (C,"Conclusión: cualquiera que te ponga una fecha al fin del mundo, va directamente contra el Evangelio."),
 (J,"La respuesta de Jesús no es calcular. Es velar: «estad en vela, porque no sabéis qué día vendrá vuestro Señor»."),
 # 3 senales
 (C,"¿Y las señales? Jesús habla de guerras, de hambres, de terremotos. Pero añade algo que solemos olvidar:"),
 (J,"eso es sólo el comienzo de los dolores. Todavía no es el fin."),
 (C,"Habla de persecución, de falsos profetas, del enfriamiento del amor, y de que el Evangelio será anunciado a todos los pueblos."),
 (J,"Pero atención al aviso de Jesús: «si os dicen: aquí está el Mesías, no lo creáis». La venida verdadera no será en secreto."),
 # 4 como reconocerla
 (C,"Y esto es lo más importante: no habrá que adivinarlo."),
 (J,"«Como el relámpago sale por oriente y brilla hasta occidente, así será la venida del Hijo del hombre»."),
 (C,"«Lo verán venir sobre las nubes del cielo, con gran poder y gloria»."),
 (J,"En la Ascensión, los ángeles lo prometieron: «ese Jesús que ha sido llevado al cielo volverá como lo habéis visto marcharse»."),
 (C,"El mismo Jesús. En persona. Y todo ojo lo verá. Cuando ocurra, no habrá duda para nadie."),
 # 5 que nos pasara
 (J,"¿Y qué nos pasará a nosotros? Tres cosas."),
 (C,"Primera: la resurrección. «Los muertos resucitarán incorruptibles, y nosotros seremos transformados, en un instante, al toque de la última trompeta»."),
 (J,"Segunda: el juicio. Pero fíjate cómo juzga el Señor, según el Evangelio de Mateo, capítulo veinticinco:"),
 (C,"«tuve hambre y me disteis de comer; lo que hicisteis a uno de estos pequeños, a mí me lo hicisteis»."),
 (J,"Se nos juzgará en el amor concreto. Y el que viene a juzgarte no es un desconocido: es el mismo que ya dio su vida por ti en la cruz."),
 (C,"Tercera: un mundo nuevo. «Vi un cielo nuevo y una tierra nueva. Dios habitará con ellos, y enjugará las lágrimas de sus ojos»."),
 (J,"«Ya no habrá muerte, ni luto, ni llanto. Todo lo hago nuevo»."),
 # cierre kerigmatico
 (C,"Por eso el cristiano no teme el fin: lo espera."),
 (J,"La última palabra de toda la Biblia no es una amenaza, es una oración: «Ven, Señor Jesús»."),
 (C,"El que viene en gloria es el mismo que nace en Belén. Quien le hace sitio hoy, no le temerá entonces."),
 (J,"Velar no es vivir con miedo. Es vivir despierto de amor: perdonando, haciendo el bien, cada día como si fuera el del encuentro."),
 # despedida
 (C,"Si esto te ha ayudado, suscríbete y compártelo: así llega a quien lo necesita."),
 (J,"Deja tu intención en los comentarios, que la rezamos juntos."),
 (C,"Nos vemos mañana, aquí, en Tu Oración Diaria."),
 (J,"Ven, Señor Jesús."),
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
    tot=0; meta=[]
    for i,(v,t) in enumerate(LINEAS,1):
        out=f"voz-{i:02d}.mp3"
        if os.path.exists(out) and dur(out)>0.3:
            dd=dur(out); tot+=dd; meta.append({"i":i,"v":"J" if v==J else "C","d":round(dd,3)}); print("skip",i); continue
        SET=S_C if v==C else S_J
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_s{i}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",i,code,open(resp).read()[:150]); break
        d=json.load(open(resp)); open(out,"wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"{i:02d}-words.json","w"),ensure_ascii=False); os.remove(resp)
        dd=dur(out); tot+=dd; meta.append({"i":i,"v":"J" if v==J else "C","d":round(dd,3)}); print(f"  {i} {dd:.2f}s")
    json.dump(meta,open("meta.json","w"))
    print("TOTAL",round(tot,1),"s  ·",len(meta),"lineas")
