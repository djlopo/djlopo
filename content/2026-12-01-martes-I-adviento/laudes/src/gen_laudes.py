#!/usr/bin/env python3
"""Bloques de audio de Laudes (oración de la mañana · Adviento). Voz Javi, serena."""
import json, base64, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
JAVI = "aYbngTsp5kp0sibI3Z0T"
SET = {"stability": 0.58, "similarity_boost": 0.85, "style": 0.22, "use_speaker_boost": True, "speed": 0.96}

BLOQUES = {
 "invit": "Señor, abre mis labios. Y mi boca proclamará tu alabanza. Dios mío, ven en mi auxilio; Señor, date prisa en socorrerme. Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
 "himno": "Ven, Señor, no tardes: el mundo entero te espera. Despierta los corazones dormidos y enciende en la noche la luz de tu venida. Ven, Emmanuel, Dios con nosotros. Amén.",
 "salmo": "Antífona: Ven, Señor, y no tardes; perdona los pecados de tu pueblo. Salmo 62. Oh Dios, tú eres mi Dios, por ti madrugo; mi alma está sedienta de ti; mi carne tiene ansia de ti, como tierra reseca, agostada, sin agua. ¡Cómo te contemplaba en el santuario, viendo tu fuerza y tu gloria! Tu gracia vale más que la vida, te alabarán mis labios. Toda mi vida te bendeciré y alzaré las manos invocándote. En el lecho me acuerdo de ti y velando medito en ti, porque fuiste mi auxilio, y a la sombra de tus alas canto con júbilo; mi alma está unida a ti, y tu diestra me sostiene. Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
 "palabra": "Palabra de Dios. Hermanos: Ya es hora de despertaros del sueño; la noche está avanzada, el día se echa encima. Dejemos, pues, las obras de las tinieblas y revistámonos de las armas de la luz.",
 "benedictus": "Cántico de Zacarías. Antífona: Viene el Señor; salid a su encuentro: grande es su poder, y su reino no tendrá fin. Bendito sea el Señor, Dios de Israel, porque ha visitado y redimido a su pueblo, suscitándonos una fuerza de salvación en la casa de David, su siervo, según lo había predicho desde antiguo por boca de sus santos profetas. Es la salvación que nos libra de nuestros enemigos y de la mano de todos los que nos odian; realizando la misericordia que tuvo con nuestros padres, recordando su santa alianza. Y a ti, niño, te llamarán profeta del Altísimo, porque irás delante del Señor a preparar sus caminos, anunciando a su pueblo la salvación, el perdón de sus pecados. Por la entrañable misericordia de nuestro Dios, nos visitará el sol que nace de lo alto, para iluminar a los que viven en tinieblas y en sombra de muerte, para guiar nuestros pasos por el camino de la paz. Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
 "preces": "Oremos a Cristo, que vino a salvarnos y volverá glorioso, diciéndole: Ven, Señor Jesús. Señor, que viniste al mundo por nosotros, haz que te esperemos despiertos y en oración. Ven, Señor Jesús. Tú que naciste pobre en Belén, enséñanos a acogerte en los más pequeños. Ven, Señor Jesús. Luz que iluminas a todo hombre, disipa las tinieblas de nuestro corazón. Ven, Señor Jesús. Danos un corazón sencillo para reconocerte cuando vienes cada día. Ven, Señor Jesús.",
 "padre": "Guiados por el Espíritu de Jesús, nos atrevemos a decir: Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.",
 "oracion": "Oración. Concede a tus fieles, Dios todopoderoso, el deseo de salir al encuentro de Cristo, que viene a nosotros, acompañados de buenas obras, para que, colocados un día a su derecha, merezcan poseer el reino de los cielos. Por nuestro Señor Jesucristo, tu Hijo, que vive y reina contigo en la unidad del Espíritu Santo y es Dios por los siglos de los siglos. Amén.",
 "cierre": "El Señor nos bendiga, nos guarde de todo mal y nos lleve a la vida eterna. Amén. Comienza este día con Dios. Reza con nosotros cada día, en Tu Oración Diaria.",
}

def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)

if __name__=="__main__":
    man={}
    for k,t in BLOQUES.items():
        payload=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_l_{k}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{JAVI}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",k,code,open(resp).read()[:200]); break
        d=json.load(open(resp)); open(f"l_{k}.mp3","wb").write(base64.b64decode(d["audio_base64"])); os.remove(resp)
        dd=dur(f"l_{k}.mp3"); man[k]=round(dd,2); print(f"  l_{k}.mp3  {dd:.2f}s")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("TOTAL bloques:", round(sum(man.values()),1),"s")
