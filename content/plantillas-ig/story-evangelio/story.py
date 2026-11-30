#!/usr/bin/env python3
"""Plantilla diaria de Story (IG) 1080x1920 -> HTML -> PNG.
Huecos que cambian cada día: dia (fecha), etiqueta (santo/tiempo), titulo (frase gancho),
oro (palabra a resaltar), cita (referencia). El resto es fijo = plantilla de marca."""
import base64, os, html, json, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "remotion-adviento", "public", "adviento", "fonts")
def b64(p): return base64.b64encode(open(p, "rb").read()).decode()
FRAUNCES = b64(os.path.join(FONTS, "f3.woff2"))   # titulos
NUNITO   = b64(os.path.join(FONTS, "f7.woff2"))   # texto

# --- datos del día (editables) ---
D = dict(
    dia="Lunes · 30 de Noviembre",
    etiqueta="San Andrés, Apóstol",
    titulo="«Venid y seguidme»",
    oro="seguidme",                 # palabra del título que va en dorado (opcional, "")
    cita="San Mateo 4, 18-22",
)
if len(sys.argv) > 1:
    D.update(json.loads(sys.argv[1]))

def titulo_html(t, oro):
    if not oro:
        return html.escape(t)
    out = []
    for w in t.split(" "):
        clean = w.strip("«».,;:¿?¡!")
        out.append(f'<span class="g">{html.escape(w)}</span>' if clean == oro else html.escape(w))
    return " ".join(out)

# icono: libro del Evangelio abierto + crucecita (trazo dorado)
EVANGELIO_ICON = '''<svg width="150" height="118" viewBox="0 0 150 118">
  <line x1="75" y1="6" x2="75" y2="34" stroke="#f4c46a" stroke-width="4.5" stroke-linecap="round"/>
  <line x1="63" y1="17" x2="87" y2="17" stroke="#f4c46a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M75 48 C58 38 34 38 20 44 L20 104 C34 98 58 98 75 108" fill="none" stroke="#f4c46a" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M75 48 C92 38 116 38 130 44 L130 104 C116 98 92 98 75 108" fill="none" stroke="#f4c46a" stroke-width="4.5" stroke-linejoin="round"/>
  <line x1="75" y1="48" x2="75" y2="108" stroke="#f4c46a" stroke-width="3.2" opacity="0.8"/>
  <path d="M32 58 C44 54 60 54 70 59" stroke="#f4c46a" stroke-width="2.4" fill="none" opacity="0.55"/>
  <path d="M32 72 C44 68 60 68 70 73" stroke="#f4c46a" stroke-width="2.4" fill="none" opacity="0.55"/>
  <path d="M118 58 C106 54 90 54 80 59" stroke="#f4c46a" stroke-width="2.4" fill="none" opacity="0.55"/>
  <path d="M118 72 C106 68 90 68 80 73" stroke="#f4c46a" stroke-width="2.4" fill="none" opacity="0.55"/>
</svg>'''

PLAY = '<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#160f2b"/><path d="M15 12 L29 20 L15 28 Z" fill="#f4c46a"/></svg>'

LOGO = b64(os.path.join(FONTS, "..", "logo.png"))

HTML = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fra';src:url(data:font/woff2;base64,{FRAUNCES}) format('woff2');}}
@font-face{{font-family:'Nun';src:url(data:font/woff2;base64,{NUNITO}) format('woff2');}}
*{{margin:0;padding:0;box-sizing:border-box;}}
.stage{{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(120% 70% at 50% 60%, #2c1c4d 0%, #160f2b 70%);
  font-family:'Nun',sans-serif;color:#f8eedd;}}
.glow{{position:absolute;left:50%;top:60%;width:900px;height:620px;transform:translate(-50%,-50%);
  background:radial-gradient(50% 50% at 50% 50%, rgba(244,196,106,0.16) 0%, rgba(244,196,106,0) 70%);}}
.dot{{position:absolute;border-radius:50%;background:#ffd9a0;}}
.kicker{{position:absolute;top:360px;left:0;right:0;text-align:center;
  font-family:'Nun';font-weight:800;letter-spacing:.34em;font-size:34px;color:#f4c46a;text-transform:uppercase;}}
.ico{{position:absolute;top:235px;left:50%;transform:translateX(-50%);}}
.date{{position:absolute;top:430px;left:0;right:0;text-align:center;font-family:'Fra';font-size:50px;color:#f8eedd;}}
.rule{{position:absolute;top:520px;left:50%;transform:translateX(-50%);width:120px;height:3px;background:#f4c46a;opacity:.8;}}
.label{{position:absolute;top:620px;left:0;right:0;text-align:center;font-family:'Nun';font-weight:800;
  letter-spacing:.14em;font-size:36px;color:#d9b877;text-transform:uppercase;}}
.title{{position:absolute;top:720px;left:70px;right:70px;text-align:center;font-family:'Fra';
  font-weight:700;font-size:128px;line-height:1.05;color:#f8eedd;text-shadow:0 8px 40px rgba(0,0,0,.45);}}
.title .g{{color:#f4c46a;}}
.cita{{position:absolute;top:1120px;left:0;right:0;text-align:center;}}
.cita span{{display:inline-block;border:2px solid rgba(244,196,106,.55);border-radius:999px;
  padding:16px 44px;font-family:'Fra';font-style:italic;font-size:48px;color:#f4c46a;}}
.cta-lead{{position:absolute;top:1300px;left:0;right:0;text-align:center;font-family:'Nun';font-weight:700;font-size:44px;color:#f8eedd;}}
.btn{{position:absolute;top:1388px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:18px;white-space:nowrap;
  background:#f4c46a;color:#160f2b;border-radius:999px;padding:26px 56px;font-family:'Nun';font-weight:900;font-size:50px;
  box-shadow:0 14px 40px rgba(0,0,0,.4);}}
.hint{{position:absolute;top:1540px;left:0;right:0;text-align:center;font-family:'Nun';font-weight:800;font-size:38px;color:rgba(248,238,221,.7);}}
.hint b{{color:#f4c46a;}}
.brand{{position:absolute;top:1690px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:10px;}}
.brand img{{width:84px;height:84px;border-radius:50%;}}
.brand .n{{font-family:'Fra';font-weight:700;font-size:44px;color:#f8eedd;}}
.brand .n b{{color:#f4c46a;}}
.brand .h{{font-family:'Nun';font-weight:900;font-size:34px;color:rgba(248,238,221,.72);}}
</style></head><body>
<div class="stage">
  <div class="glow"></div>
  {''.join(f'<div class="dot" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;opacity:{o}"></div>' for x,y,s,o in [(140,300,10,.5),(930,420,8,.4),(210,980,7,.5),(880,1120,11,.45),(120,1480,8,.4),(940,1560,9,.5),(520,250,6,.4),(760,860,7,.4),(300,1300,6,.4)])}
  <div class="ico">{EVANGELIO_ICON}</div>
  <div class="kicker">Evangelio de hoy</div>
  <div class="date">{html.escape(D["dia"])}</div>
  <div class="rule"></div>
  <div class="label">{html.escape(D["etiqueta"])}</div>
  <div class="title">{titulo_html(D["titulo"], D["oro"])}</div>
  <div class="cita"><span>{html.escape(D["cita"])}</span></div>
  <div class="cta-lead">Escúchalo y rézalo entero</div>
  <div class="btn">{PLAY}&nbsp;Ver en YouTube</div>
  <div class="hint">o comenta <b>«EVANGELIO»</b></div>
  <div class="brand">
    <img src="data:image/png;base64,{LOGO}">
    <div class="n">Tu Oración <b>Diaria</b></div>
    <div class="h">@tuoraciondiariatv</div>
  </div>
</div></body></html>'''

open(os.path.join(HERE, "story.html"), "w", encoding="utf-8").write(HTML)
print("html ok", len(HTML))
