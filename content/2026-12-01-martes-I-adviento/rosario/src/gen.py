#!/usr/bin/env python3
"""Rosario (Dolorosos · martes) a DOS VOCES, estructura del lunes 30 (sin Credo).
Guía = Javi · Pueblo = Carlota. Se generan las oraciones una vez y se reutilizan."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"   # pueblo (respuestas)
JAVI = "aYbngTsp5kp0sibI3Z0T"      # guía
S_G = {"stability": 0.55, "similarity_boost": 0.85, "style": 0.2, "use_speaker_boost": True, "speed": 0.95}
S_P = {"stability": 0.5,  "similarity_boost": 0.85, "style": 0.22, "use_speaker_boost": True, "speed": 0.96}

# clip_key: (voz, settings, texto)
G=(JAVI,S_G); P=(CARLOTA,S_P)
CLIPS = {
 "saludo": (*G, "Bienvenido a Tu Oración Diaria. Hoy, martes, en el tiempo de Adviento, rezamos juntos el Santo Rosario meditando los misterios dolorosos. Deja tu intención en los comentarios, para rezarla todos. Comencemos."),
 "senal": (*G, "Por la señal de la Santa Cruz, de nuestros enemigos líbranos, Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."),
 "contricion": (*G, "Señor mío Jesucristo, me pesa de todo corazón haberte ofendido; propongo no volver a pecar y confío en tu misericordia."),
 "abrelabios": (*G, "Abre, Señor, nuestros labios, y nuestra boca proclamará tu alabanza."),
 # enunciados dolorosos
 "m1": (*G, "En el primer misterio doloroso contemplamos la oración de Jesús en el huerto de Getsemaní."),
 "m2": (*G, "En el segundo misterio doloroso contemplamos la flagelación del Señor atado a la columna."),
 "m3": (*G, "En el tercer misterio doloroso contemplamos la coronación de espinas."),
 "m4": (*G, "En el cuarto misterio doloroso contemplamos a Jesús con la cruz a cuestas, camino del Calvario."),
 "m5": (*G, "En el quinto misterio doloroso contemplamos la crucifixión y muerte de nuestro Señor."),
 # Palabra de Dios por misterio
 "p1": (*G, "Escuchemos la Palabra de Dios. Jesús se adelantó un poco, cayó rostro en tierra y suplicó: «Padre mío, si es posible, que pase de mí este cáliz. Pero no se haga como yo quiero, sino como quieres tú.»"),
 "p2": (*G, "Escuchemos la Palabra de Dios. Entonces Pilato tomó a Jesús y lo mandó azotar. Como anunció el profeta Isaías: «Él fue traspasado por nuestras rebeliones; con sus llagas hemos sido curados.»"),
 "p3": (*G, "Escuchemos la Palabra de Dios. Los soldados, trenzando una corona de espinas, se la pusieron en la cabeza, lo vistieron de púrpura y se burlaban diciendo: «¡Salve, rey de los judíos!»"),
 "p4": (*G, "Escuchemos la Palabra de Dios. Y, cargando él mismo con la cruz, salió hacia el lugar llamado de la Calavera. Jesús dijo a las mujeres: «Hijas de Jerusalén, no lloréis por mí; llorad por vuestros hijos.»"),
 "p5": (*G, "Escuchemos la Palabra de Dios. Junto a la cruz de Jesús estaba su Madre. Y Jesús, sabiendo que todo estaba cumplido, dijo: «Está cumplido.» E, inclinando la cabeza, entregó el espíritu."),
 # oraciones a dos voces (mitades)
 "pn_g": (*G, "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo."),
 "pn_p": (*P, "Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén."),
 "ave_g": (*G, "Dios te salve, María, llena eres de gracia; el Señor es contigo; bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús."),
 "ave_p": (*P, "Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén."),
 "gloria_g": (*G, "Gloria al Padre, y al Hijo, y al Espíritu Santo."),
 "gloria_p": (*P, "Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén."),
 "fatima": (*G, "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia."),
 "salve": (*G, "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María!"),
 "despedida": (*G, "Gracias por rezar el Rosario con Tu Oración Diaria. Si te ayuda, suscríbete y compártelo. Que la Virgen María interceda por ti; hasta mañana."),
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
    print("clips:",len(man))
