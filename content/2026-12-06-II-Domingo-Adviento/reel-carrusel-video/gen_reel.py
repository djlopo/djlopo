#!/usr/bin/env python3
"""Carrusel IG 1080x1350 · 2ª vela de Adviento (la Paz). HTML->PNG."""
import base64, os, json
HERE=os.path.dirname(os.path.abspath(__file__))
F=os.path.join(HERE,"..","remotion-adviento","public","adviento","fonts")
def b64(p): return base64.b64encode(open(p,"rb").read()).decode()
FRA=b64(os.path.join(F,"f3.woff2")); NUN=b64(os.path.join(F,"f7.woff2")); LOGO=b64(os.path.join(F,"..","logo.png"))

SLIDES=[
 dict(t="cover", over="II Domingo de Adviento", titulo="La 2.ª vela<br>no es la que<br>crees", sub="la vela de la Paz"),
 dict(t="step", paso="La Paz", verbo="¿Qué significa?",
      cuerpo="No la paz que da el mundo, esa que se apaga al primer golpe. La segunda vela anuncia la paz que trae Dios: la que nace dentro y no depende de lo de fuera.", size=40),
 dict(t="step", paso="El Evangelio de hoy", verbo="«Preparad el camino»",
      cuerpo="Juan grita en el desierto: «Preparad el camino del Señor, haced rectas sus sendas» (Mc 1,3). La paz empieza cuando le preparas sitio.", size=42),
 dict(t="step", n="1", paso="Prepara el corazón", verbo="Reconcíliate",
      cuerpo="Pide perdón y perdona. Lo torcido, enderézalo. No hay paz con cuentas pendientes.", size=44),
 dict(t="step", n="2", paso="Prepara el corazón", verbo="Haz sitio",
      cuerpo="Menos ruido, más silencio. Diez minutos de oración abren más camino que mil prisas.", size=44),
 dict(t="step", n="3", paso="Prepara el corazón", verbo="Vuelve",
      cuerpo="Vuelve a lo esencial: la confesión, la Palabra, la Misa. Volver a casa es volver a la paz.", size=44),
 dict(t="payoff", titulo="La paz nace cuando<br>le abres la puerta", kerigma="Dios no viene a condenarte: viene a salvarte."),
]

def html(s):
    base=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Fra;src:url(data:font/woff2;base64,{FRA}) format('woff2')}}
@font-face{{font-family:Nun;src:url(data:font/woff2;base64,{NUN}) format('woff2')}}
*{{margin:0;box-sizing:border-box}}
.st{{position:relative;width:1080px;height:1920px;overflow:hidden;color:#f8eedd;
 background:radial-gradient(120% 80% at 50% 42%,#2c1c4d 0%,#160f2b 72%);font-family:Nun}}
.dot{{position:absolute;border-radius:50%;background:#ffd9a0}}
.pad{{position:absolute;inset:0;padding:140px 92px;display:flex;flex-direction:column;justify-content:center}}
.over{{font-family:Nun;font-weight:800;letter-spacing:.26em;text-transform:uppercase;color:#f4c46a;font-size:30px}}
.rule{{width:92px;height:3px;background:#f4c46a;opacity:.85;margin:22px 0}}
.foot{{position:absolute;left:92px;right:92px;bottom:70px;display:flex;justify-content:space-between;font-family:Nun;font-weight:800;font-size:26px;color:rgba(248,238,221,.55)}}
.foot b{{color:#f4c46a}}
</style>'''
    dots=''.join(f'<div class="dot" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;opacity:{o}"></div>' for x,y,w,o in [(120,210,10,.5),(930,320,8,.4),(180,1120,7,.5),(900,1040,11,.45),(520,160,6,.4)])
    # vela svg sencilla (gold flame)
    vela='<svg width="70" height="150" viewBox="0 0 70 150"><path d="M35 34 C45 22 44 10 35 0 C26 10 25 22 35 34 Z" fill="#f4c46a"/><rect x="24" y="40" width="22" height="100" rx="6" fill="#f6eedd"/><rect x="24" y="86" width="22" height="7" fill="#e2ab45"/></svg>'
    if s["t"]=="cover":
        body=f'<div class="pad" style="justify-content:center;align-items:center;text-align:center">{vela}<div class="over" style="margin-top:26px">{s["over"]}</div><div class="rule" style="margin:24px auto"></div><div style="font-family:Fra;font-weight:700;font-size:96px;line-height:1.03">{s["titulo"]}</div><div style="font-family:Fra;font-style:italic;color:#f4c46a;font-size:44px;margin-top:24px">{s["sub"]}</div><div style="position:absolute;bottom:92px;font-weight:900;font-size:30px;color:rgba(248,238,221,.6)">desliza →</div></div>'
    elif s["t"]=="payoff":
        body=f'<div class="pad" style="justify-content:center;align-items:center;text-align:center"><div style="font-family:Fra;font-weight:700;font-size:72px;line-height:1.1">{s["titulo"]}</div><div class="rule" style="margin:34px auto"></div><div style="font-family:Fra;font-style:italic;color:#f4c46a;font-size:46px;max-width:780px">{s["kerigma"]}</div><div style="margin-top:56px;background:#f4c46a;color:#160f2b;border-radius:999px;padding:22px 48px;font-family:Nun;font-weight:900;font-size:42px">Guárdalo · Comenta «PAZ»</div><div style="margin-top:40px;display:flex;align-items:center;gap:14px"><img src="data:image/png;base64,{LOGO}" style="width:64px;height:64px"><span style="font-family:Nun;font-weight:900;font-size:32px;color:rgba(248,238,221,.8)">@tuoraciondiariatv</span></div></div>'
    else:
        tag=(s.get("n","")+" · " if s.get("n") else "")+s["paso"]
        body=f'<div class="pad"><div class="over">{tag}</div><div style="font-family:Fra;font-weight:700;font-size:78px;color:#f8eedd;margin-top:6px">{s["verbo"]}</div><div class="rule"></div><div style="font-family:Fra;font-size:{s["size"]}px;line-height:1.5;color:#f3ead7;margin-top:10px">{s["cuerpo"]}</div><div class="foot"><span>2.ª vela · la Paz</span><b>@tuoraciondiariatv</b></div></div>'
    return base+f'<div class="st">{dots}{body}</div>'

specs=[]
for i,s in enumerate(SLIDES,1):
    n=f"rvela2_{i:02d}"; open(os.path.join(HERE,n+".html"),"w").write(html(s)); specs.append(n)
json.dump(specs,open(os.path.join(HERE,"specs_reel.json"),"w")); print("slides",len(specs))
