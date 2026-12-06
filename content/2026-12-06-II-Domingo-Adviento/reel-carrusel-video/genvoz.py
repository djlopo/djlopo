import json, base64, subprocess, os
C="ODQQw99uvxi7piSglbBJ"; J="aYbngTsp5kp0sibI3Z0T"
SC={"stability":0.44,"similarity_boost":0.82,"style":0.3,"use_speaker_boost":True,"speed":1.03}
SJ={"stability":0.42,"similarity_boost":0.85,"style":0.32,"use_speaker_boost":True,"speed":1.04}
L=[
 (J,"La segunda vela de Adviento no es la que crees. Es la vela de la Paz."),
 (C,"Pero no la paz que da el mundo, esa que se apaga al primer golpe. Es la paz que trae Dios, la que nace dentro."),
 (J,"El Evangelio de hoy: Juan grita en el desierto, «Preparad el camino del Señor». La paz empieza cuando le preparas sitio."),
 (C,"Paso uno: reconcíliate. Pide perdón y perdona. No hay paz con cuentas pendientes."),
 (J,"Paso dos: haz sitio. Menos ruido y más silencio. Diez minutos de oración abren más camino que mil prisas."),
 (C,"Paso tres: vuelve. A la confesión, a la Palabra, a la misa. Volver a casa es volver a la paz."),
 (J,"La paz nace cuando le abres la puerta. Dios no viene a condenarte: viene a salvarte. Comenta «PAZ»."),
]
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip() or 0)
man=[]
for i,(v,t) in enumerate(L,1):
    p=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":SC if v==C else SJ})
    r=f"_v{i}.json"
    c=subprocess.run(["curl","-sS","-o",r,"-w","%{http_code}","-X","POST",
      f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",
      "-H","Content-Type: application/json","-d",p],capture_output=True,text=True).stdout.strip()
    if c!="200": print("FALLO",i,c); break
    d=json.load(open(r)); open(f"n{i}.mp3","wb").write(base64.b64decode(d["audio_base64"])); os.remove(r)
    man.append(round(dur(f"n{i}.mp3"),2)); print(f" n{i} {man[-1]}s")
json.dump(man,open("durs.json","w")); print("TOTAL",round(sum(man),1))
