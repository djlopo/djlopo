#!/usr/bin/env python3
"""Voces del reel DIVULGATIVO de los Santos Inocentes (público general).
Carlota (impares) / Javi (pares). Tono cercano, didáctico."""
import json, base64, subprocess, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
JAVI = "aYbngTsp5kp0sibI3Z0T"
SET_C = {"stability": 0.55, "similarity_boost": 0.85, "style": 0.18, "use_speaker_boost": True, "speed": 0.98}
SET_J = {"stability": 0.52, "similarity_boost": 0.85, "style": 0.22, "use_speaker_boost": True, "speed": 1.0}

LINEAS = [
    (CARLOTA, SET_C, "¿Sabes qué se recuerda hoy, veintiocho de diciembre? El día de los Santos Inocentes. Y no, no va de bromas."),
    (JAVI,    SET_J, "Cuando nació Jesús, el rey Herodes sintió miedo de perder su poder ante un niño recién nacido."),
    (CARLOTA, SET_C, "Mandó eliminarlo, pero un aviso salvó a Jesús: su familia huyó de noche a Egipto, como refugiados."),
    (JAVI,    SET_J, "Los demás niños de Belén no escaparon. Es una de las páginas más duras del Evangelio."),
    (CARLOTA, SET_C, "Por eso se les recuerda: los primeros que murieron a causa de Jesús, sin saber siquiera quién era."),
    (JAVI,    SET_J, "La tradición los llamó «las flores de los mártires»: vidas segadas al amanecer, antes de abrirse."),
    (CARLOTA, SET_C, "Durante siglos, el arte y la fe los vistieron de blanco, como símbolo de la inocencia."),
    (JAVI,    SET_J, "Más allá de creer o no, hoy invita a pensar en los niños que aún sufren la violencia de los adultos."),
    (CARLOTA, SET_C, "Un recordatorio sencillo: la vida de los más pequeños vale, y merece ser protegida."),
]

def palabras_desde_chars(al):
    ch = al["characters"]; st = al["character_start_times_seconds"]; et = al["character_end_times_seconds"]
    words = []; cur = ""; a = None; b = None
    for c, s, e in zip(ch, st, et):
        if c.isspace():
            if cur: words.append({"t": cur, "a": round(a, 3), "b": round(b, 3)}); cur = ""; a = None
            continue
        if not cur: a = s
        cur += c; b = e
    if cur: words.append({"t": cur, "a": round(a, 3), "b": round(b, 3)})
    return words

def gen(voice, settings, text, idx):
    payload = json.dumps({"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": settings})
    resp = os.path.join(HERE, f"_resp_{idx:02d}.json")
    for intento in range(3):
        code = subprocess.run(["curl", "-sS", "-o", resp, "-w", "%{http_code}", "-X", "POST",
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
            "-H", "Content-Type: application/json", "-d", payload], capture_output=True, text=True).stdout.strip()
        if code == "200": break
        print(f"  intento {intento+1} HTTP {code}"); time.sleep(2)
    else:
        print("  FALLO linea", idx); return None
    d = json.load(open(resp))
    open(os.path.join(HERE, f"voz-edu-{idx:02d}.mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    words = palabras_desde_chars(d["alignment"])
    json.dump(words, open(os.path.join(HERE, f"edu-{idx:02d}-words.json"), "w"), ensure_ascii=False)
    os.remove(resp)
    return words

def dur(p):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],
                                capture_output=True, text=True).stdout.strip() or 0)

if __name__ == "__main__":
    manifest = []
    for i, (v, st, t) in enumerate(LINEAS, 1):
        who = "Carlota" if v == CARLOTA else "Javi"
        w = gen(v, st, t, i)
        if w is None: sys.exit(1)
        d = dur(os.path.join(HERE, f"voz-edu-{i:02d}.mp3"))
        manifest.append({"i": i, "who": who, "dur": round(d, 3), "nwords": len(w), "text": t})
        print(f"  voz-edu-{i:02d} [{who}] {d:.2f}s {len(w)}p")
    json.dump(manifest, open(os.path.join(HERE, "manifest.json"), "w"), ensure_ascii=False, indent=1)
    print(f"\nTOTAL: {sum(m['dur'] for m in manifest):.1f}s de voz")
