#!/usr/bin/env python3
"""Genera las 9 voces del reel de los Santos Inocentes con ElevenLabs (marcas de
tiempo por palabra). Carlota (impares) / Javi (pares). Tono solemne y tierno.
Guarda mp3 + palabras alineadas (ino-XX-words.json) + manifest.json."""
import json, base64, subprocess, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"
JAVI = "aYbngTsp5kp0sibI3Z0T"

# Un punto más contenido/solemne (tema delicado).
SET_C = {"stability": 0.58, "similarity_boost": 0.85, "style": 0.12, "use_speaker_boost": True, "speed": 0.94}
SET_J = {"stability": 0.55, "similarity_boost": 0.85, "style": 0.16, "use_speaker_boost": True, "speed": 0.97}

LINEAS = [
    (CARLOTA, SET_C, "Hoy la Iglesia recuerda a los más pequeños: los Santos Inocentes, los primeros que dieron su vida por Cristo, sin siquiera saberlo."),
    (JAVI,    SET_J, "Herodes, con miedo a un Rey recién nacido, mandó matar a todos los niños de Belén menores de dos años."),
    (CARLOTA, SET_C, "Un ángel avisó a José en sueños: «Levántate, toma al Niño y a su madre, y huye a Egipto». Y así Jesús se salvó."),
    (JAVI,    SET_J, "Pero aquellos niños quedaron atrás. Y Belén se llenó de llanto: Raquel llora por sus hijos y no quiere consuelo."),
    (CARLOTA, SET_C, "Y aun así, su sangre no fue en balde. Fueron mártires antes de hablar, testigos de Cristo sin pronunciar su nombre."),
    (JAVI,    SET_J, "Por eso la Iglesia los llama las flores de los mártires: capullos arrancados al amanecer, antes de abrirse del todo."),
    (CARLOTA, SET_C, "Hoy visten de blanco y siguen al Cordero. Son el blanco ejército de los mártires que alaba a Dios en el cielo."),
    (JAVI,    SET_J, "Ellos partieron para que el Niño viviera. Y ese mismo Niño, un día, moriría para que vivamos todos nosotros."),
    (CARLOTA, SET_C, "Santos Inocentes, pequeños mártires, rezad por nuestros niños. Porque ninguna vida inocente se pierde en el corazón de Dios."),
]

def palabras_desde_chars(al):
    ch = al["characters"]; st = al["character_start_times_seconds"]; et = al["character_end_times_seconds"]
    words = []; cur = ""; a = None; b = None
    for c, s, e in zip(ch, st, et):
        if c.isspace():
            if cur:
                words.append({"t": cur, "a": round(a, 3), "b": round(b, 3)}); cur = ""; a = None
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
        print(f"  intento {intento+1} HTTP {code}; reintento"); time.sleep(2)
    else:
        print("  FALLO linea", idx); return None
    d = json.load(open(resp))
    mp3 = os.path.join(HERE, f"voz-ino-{idx:02d}.mp3")
    open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    words = palabras_desde_chars(d["alignment"])
    json.dump(words, open(os.path.join(HERE, f"ino-{idx:02d}-words.json"), "w"), ensure_ascii=False)
    os.remove(resp)
    return words

def dur(p):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],
                                capture_output=True, text=True).stdout.strip() or 0)

if __name__ == "__main__":
    manifest = []; total_chars = 0
    for i, (v, st, t) in enumerate(LINEAS, 1):
        who = "Carlota" if v == CARLOTA else "Javi"
        w = gen(v, st, t, i)
        if w is None: sys.exit(1)
        d = dur(os.path.join(HERE, f"voz-ino-{i:02d}.mp3"))
        total_chars += len(t)
        manifest.append({"i": i, "who": who, "dur": round(d, 3), "nwords": len(w), "text": t})
        print(f"  voz-ino-{i:02d} [{who}] {d:.2f}s {len(w)}p")
    json.dump(manifest, open(os.path.join(HERE, "manifest.json"), "w"), ensure_ascii=False, indent=1)
    print(f"\nTOTAL: {sum(m['dur'] for m in manifest):.1f}s de voz · {total_chars} caracteres")
