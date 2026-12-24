#!/usr/bin/env python3
"""Hoja de la vela de Cristo en formato IMAGEN (marca): 3 láminas 1080x1350,
fondo noche ciruela + oro, para enviar por DM / carrusel. Reutiliza corona_svg."""
import os, sys, base64
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "adviento-familia"))
from cuadernillo import corona_svg

FDIR = os.path.join(HERE, "..", "..", "..", "remotion", "adviento", "public", "adviento", "fonts")
def b64(fn): return base64.b64encode(open(os.path.join(FDIR, fn), "rb").read()).decode()
FRA, NUN = b64("f1.woff2"), b64("f4.woff2")

CORONA = corona_svg(4, blanca=True, size=430)

SLIDE1 = f'''<div class="slide s1">
  <div class="ov">NOCHEBUENA EN FAMILIA</div>
  <h1>La vela<br><span class="o">de Cristo</span></h1>
  <div class="sub">La 5.ª vela · la blanca del centro</div>
  <div class="corona">{CORONA}</div>
  <div class="foot">
    <div class="brand">Tu Oración <span class="o">Diaria</span></div>
    <div class="hand">@tuoraciondiariatv</div>
  </div>
</div>'''

def paso(n, tit, cita, texto):
    c = f'<span class="cit"> · {cita}</span>' if cita else ''
    return f'<div class="paso"><div class="pt"><span class="num">{n}</span>{tit}{c}</div><div class="pp">{texto}</div></div>'

SLIDE2 = f'''<div class="slide s2">
  <div class="hd"><span class="o">El rito</span>, paso a paso</div>
  {paso("1","La señal de la cruz","", "«En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.»")}
  {paso("2","La Palabra","Juan 8, 12", "«Yo soy la luz del mundo; el que me sigue no caminará en tinieblas, sino que tendrá la luz de la vida.»")}
  {paso("3","Encended la vela de Cristo","", "«Ven, Señor Jesús. Nace esta noche en nuestra casa y sé nuestra luz.»")}
  <div class="pg">1 / 2</div>
</div>'''

SLIDE3 = f'''<div class="slide s3">
  <div class="hd"><span class="o">El rito</span>, paso a paso</div>
  {paso("4","Qué decir a los peques","", "«Es la vela de Jesús. Esta noche Él nace, y es la Luz que lo llena todo.»")}
  {paso("5","Para hablar en familia","", "¿Dónde necesito hoy la luz de Jesús? ¿A quién puedo llevarle un poco de esa luz?")}
  {paso("6","El Padrenuestro","", "Terminad rezando juntos el Padrenuestro.")}
  <div class="cierre"><div class="feliz">¡Feliz y santa Navidad!</div><div class="hand2">Guárdalo · @tuoraciondiariatv</div></div>
</div>'''

HTML = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fraunces';font-weight:400 900;src:url(data:font/woff2;base64,{FRA}) format('woff2');}}
@font-face{{font-family:'Nunito';font-weight:400 900;src:url(data:font/woff2;base64,{NUN}) format('woff2');}}
*{{box-sizing:border-box;margin:0;padding:0;}}
:root{{--noche:#160f2b;--ciruela:#2c1c4d;--marfil:#f8eedd;--oro:#f4c46a;--tenue:rgba(248,238,221,0.62);}}
body{{background:#000;}}
.slide{{width:1080px;height:1350px;position:relative;overflow:hidden;
  background:radial-gradient(120% 80% at 50% 42%, var(--ciruela) 0%, var(--noche) 72%);
  font-family:'Nunito',sans-serif;color:var(--marfil);padding:90px 86px;display:flex;flex-direction:column;}}
.slide::after{{content:"";position:absolute;inset:34px;border:2px solid rgba(244,196,106,0.34);border-radius:34px;pointer-events:none;}}
.o{{color:var(--oro);}}
.ov{{font-weight:900;letter-spacing:.16em;font-size:30px;color:var(--oro);text-align:center;margin-top:14px;}}
h1{{font-family:'Fraunces',serif;font-weight:700;font-size:118px;line-height:1.0;text-align:center;margin-top:26px;}}
.sub{{text-align:center;font-weight:800;font-size:38px;color:var(--tenue);margin-top:26px;}}
.corona{{flex:1;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 24px 60px rgba(244,196,106,0.28));}}
.foot{{text-align:center;}}
.brand{{font-family:'Fraunces',serif;font-weight:700;font-size:58px;}}
.hand{{font-weight:900;font-size:36px;color:var(--tenue);margin-top:8px;}}
/* rito */
.hd{{font-family:'Fraunces',serif;font-weight:700;font-size:70px;text-align:center;margin:10px 0 40px;}}
.paso{{background:rgba(22,15,43,0.5);border:2px solid rgba(244,196,106,0.3);border-radius:28px;padding:34px 40px;margin-bottom:32px;}}
.pt{{font-family:'Nunito';font-weight:900;font-size:40px;color:var(--oro);margin-bottom:16px;display:flex;align-items:center;flex-wrap:wrap;gap:6px;}}
.num{{display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:999px;background:var(--oro);color:var(--noche);font-weight:900;font-size:36px;margin-right:16px;}}
.cit{{color:var(--tenue);font-style:italic;font-weight:700;font-size:32px;}}
.pp{{font-family:'Fraunces',serif;font-weight:600;font-size:44px;line-height:1.26;color:var(--marfil);}}
.pg{{margin-top:auto;text-align:center;font-weight:900;color:var(--tenue);font-size:32px;}}
.cierre{{margin-top:auto;text-align:center;}}
.feliz{{font-family:'Fraunces',serif;font-weight:700;font-size:62px;color:var(--oro);}}
.hand2{{font-weight:900;font-size:36px;color:var(--tenue);margin-top:14px;}}
</style></head><body>
{SLIDE1}{SLIDE2}{SLIDE3}
</body></html>'''

open(os.path.join(HERE, "slides.html"), "w", encoding="utf-8").write(HTML)
print("slides.html ok", len(HTML))
