#!/usr/bin/env python3
"""Bloques de audio del Santo Rosario (Misterios Dolorosos · martes). Voz Carlota, pausada.
Se generan las oraciones UNA vez; luego se ensambla el rezo completo por reutilización."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
SET = {"stability": 0.6, "similarity_boost": 0.85, "style": 0.22, "use_speaker_boost": True, "speed": 0.94}

BLOQUES = {
 "senal": "Por la señal de la Santa Cruz, de nuestros enemigos líbranos, Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.",
 "ofrec": "Hoy, martes, contemplamos los Misterios Dolorosos del Santo Rosario. Señor, te ofrecemos esta oración de la mano de María, nuestra Madre.",
 "credo": "Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la Santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.",
 "padre": "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.",
 "ave": "Dios te salve, María, llena eres de gracia; el Señor es contigo; bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.",
 "gloria": "Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
 "fatima": "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén.",
 "m1": "Primer Misterio Doloroso: la oración de Jesús en el Huerto de los Olivos. Pidamos la gracia de hacer siempre la voluntad de Dios.",
 "m2": "Segundo Misterio Doloroso: la flagelación del Señor, atado a la columna. Pidamos la gracia de la mortificación y la pureza.",
 "m3": "Tercer Misterio Doloroso: la coronación de espinas. Pidamos la gracia de la humildad.",
 "m4": "Cuarto Misterio Doloroso: Jesús con la cruz a cuestas, camino del Calvario. Pidamos la gracia de la paciencia en nuestras cruces.",
 "m5": "Quinto Misterio Doloroso: la crucifixión y muerte de Jesús en el Calvario. Pidamos la gracia del amor a Dios y la conversión de los pecadores.",
 "salve": "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro, muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clemente, oh piadosa, oh dulce Virgen María! Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.",
 "cierre": "María, Madre nuestra, acompáñanos cada día. Reza con nosotros en Tu Oración Diaria. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.",
}

def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)

if __name__=="__main__":
    man={}
    for k,t in BLOQUES.items():
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_r_{k}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{CARLOTA}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",k,code,open(resp).read()[:200]); break
        d=json.load(open(resp)); open(f"r_{k}.mp3","wb").write(base64.b64decode(d["audio_base64"])); os.remove(resp)
        dd=dur(f"r_{k}.mp3"); man[k]=round(dd,2); print(f"  r_{k}.mp3  {dd:.2f}s")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("bloques:", len(man))
