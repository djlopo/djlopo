#!/usr/bin/env python3
"""Genera las 9 voces del reel de la Sagrada Familia con ElevenLabs (con marcas de
tiempo por palabra). Carlota (impares) / Javi Rojas (pares). Tono tierno y cálido.
Guarda mp3 + palabras alineadas (sag-XX-words.json) + manifest.json."""
import json, base64, subprocess, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
CARLOTA = "ODQQw99uvxi7piSglbBJ"              # impares (voz femenina del canal)
JAVI = "aYbngTsp5kp0sibI3Z0T"                 # pares (Javi Rojas, voz masculina del canal)

# Ajustes por voz: un pelín más calmado/tierno que el reel de Belén.
SET_C = {"stability": 0.55, "similarity_boost": 0.85, "style": 0.14, "use_speaker_boost": True, "speed": 0.95}
SET_J = {"stability": 0.52, "similarity_boost": 0.85, "style": 0.20, "use_speaker_boost": True, "speed": 1.0}

LINEAS = [
    (CARLOTA, SET_C, "Mañana la Iglesia celebra a una familia: la más pobre del mundo, y la más santa."),
    (JAVI,    SET_J, "La Sagrada Familia: Jesús, María y José. Dios no quiso nacer en un palacio, sino en un hogar."),
    (CARLOTA, SET_C, "No les fue fácil. Tuvieron que huir de noche, ser refugiados en tierra extraña. Tu familia también conoce el miedo, y sigue caminando."),
    (JAVI,    SET_J, "En Nazaret, José le enseñó a trabajar con las manos. Y María guardaba cada momento en su corazón."),
    (CARLOTA, SET_C, "Allí, en lo escondido de una casa, Jesús fue creciendo en sabiduría, en estatura y en gracia."),
    (JAVI,    SET_J, "Por eso tu casa es tierra sagrada: donde se perdona, donde se espera despierto, donde se reza al acostarse."),
    (CARLOTA, SET_C, "No hace falta una familia perfecta. Hace falta una familia que no se suelte de la mano."),
    (JAVI,    SET_J, "Hoy reza por los tuyos: por los que se sientan a la mesa, y por los que ya nos faltan."),
    (CARLOTA, SET_C, "Sagrada Familia, cuida nuestras casas. Reza con nosotros esta Navidad."),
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
    mp3 = os.path.join(HERE, f"voz-sag-{idx:02d}.mp3")
    open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    words = palabras_desde_chars(d["alignment"])
    json.dump(words, open(os.path.join(HERE, f"sag-{idx:02d}-words.json"), "w"), ensure_ascii=False)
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
        d = dur(os.path.join(HERE, f"voz-sag-{i:02d}.mp3"))
        total_chars += len(t)
        manifest.append({"i": i, "who": who, "dur": round(d, 3), "nwords": len(w), "text": t})
        print(f"  voz-sag-{i:02d} [{who}] {d:.2f}s {len(w)}p  «{t[:42]}...»")
    json.dump(manifest, open(os.path.join(HERE, "manifest.json"), "w"), ensure_ascii=False, indent=1)
    print(f"\nTOTAL: {sum(m['dur'] for m in manifest):.1f}s de voz · {total_chars} caracteres")
