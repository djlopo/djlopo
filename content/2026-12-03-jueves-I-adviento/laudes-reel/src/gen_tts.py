#!/usr/bin/env python3
"""TTS de Laudes (martes I Adviento, textos reales). Carlota, fluido y un poco más rápido."""
import json, base64, subprocess, os
HERE=os.path.dirname(os.path.abspath(__file__))
CARLOTA="ODQQw99uvxi7piSglbBJ"
SET={"stability":0.45,"similarity_boost":0.8,"style":0.14,"use_speaker_boost":True,"speed":1.04}
B=json.load(open(os.path.join(HERE,"blocks.json")))
ORDEN=["saludo","apertura","invitatorio","himno","sal1","sal2","sal3","lectura","responsorio","benedictus","preces","padre","oracion","conclusion","despedida"]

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
    for k in ORDEN:
        payload=json.dumps({"text":B[k],"model_id":"eleven_multilingual_v2","voice_settings":SET})
        resp=f"_{k}.json"
        code=subprocess.run(["curl","-sS","-o",resp,"-w","%{http_code}","-X","POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{CARLOTA}/with-timestamps?output_format=mp3_44100_128",
            "-H","Content-Type: application/json","-d",payload],capture_output=True,text=True).stdout.strip()
        if code!="200": print("FALLO",k,code,open(resp).read()[:150]); break
        d=json.load(open(resp)); open(f"{k}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
        json.dump(words(d["alignment"]),open(f"{k}.words.json","w"),ensure_ascii=False); os.remove(resp)
        man[k]=round(dur(f"{k}.mp3"),2); print(f"  {k}: {man[k]}s")
    json.dump(man,open("manifest.json","w"),ensure_ascii=False,indent=1)
    print("TOTAL:",round(sum(man.values()),1),"s =",f"{int(sum(man.values())//60)}:{int(sum(man.values())%60):02d}")
