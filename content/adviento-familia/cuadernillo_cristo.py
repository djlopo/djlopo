#!/usr/bin/env python3
"""5.ª vela: la vela blanca de Cristo (centro), SUELTA, para rezar en familia en
Nochebuena. Es la hoja con las oraciones que ofrece el reel («comenta LUZ»).
Página 1: intro para jóvenes (qué son las velas, las 4 que ya arden, y por qué
la de hoy es blanca y va en el centro). Página 2: el rito con sus oraciones.
Reutiliza corona_svg, B64 y PADRE de cuadernillo.py."""
import os
from cuadernillo import corona_svg, B64, PADRE

HERE = os.path.dirname(os.path.abspath(__file__))

CITA = "Juan 8, 12"
TITULO = "«Yo soy la luz del mundo»"
EVANG = ("«Yo soy la luz del mundo —dice el Señor—; el que me sigue no caminará en tinieblas, "
         "sino que tendrá la luz de la vida.»")

def intro_jovenes():
    mini4 = corona_svg(4, size=120)                 # las cuatro encendidas
    mini5 = corona_svg(4, blanca=True, size=120)     # + la blanca del centro
    return f'''<section class="page">
  <div class="ovk">Adviento en familia · para entenderlo en 1 minuto</div>
  <h2 class="ph">La 5.ª vela:<br>la vela de Cristo</h2>
  <p class="lead2">Para los más jóvenes (y para quien se acerca por primera vez): aquí va, en corto,
  qué es esta vela <b>blanca</b> del centro y por qué se enciende justo esta noche.</p>

  <div class="recap">
    <div class="rc"><div class="ic">{mini4}</div><div class="cap"><b>Las 4 semanas</b><br>esperanza · paz<br>alegría · amor</div></div>
    <div class="arrow">→</div>
    <div class="rc"><div class="ic">{mini5}</div><div class="cap"><b>Hoy, Nochebuena</b><br><span class="kc">la vela de Cristo</span></div></div>
  </div>

  <h3>¿Qué es esto de las velas?</h3>
  <p>El <b>Adviento</b> son las cuatro semanas antes de Navidad. Cada domingo encendemos una vela de la
  corona: una <b>cuenta atrás de luz</b> hacia el día en que celebramos que nació Jesús.</p>

  <h3>Las cuatro que ya arden</h3>
  <p>A lo largo del Adviento hemos encendido la <span class="k">esperanza</span>, la <span class="k">paz</span>,
  la <span class="k">alegría</span> y el <span class="k">amor</span>. Esta noche ya están las cuatro encendidas:
  la espera ha llegado a su meta.</p>

  <h3>Hoy: la vela blanca del centro (¿y por qué?)</h3>
  <p>Muchas coronas tienen una <b>quinta vela</b>, <b>blanca</b> y en el <b>centro</b>: es la
  <span class="kc">vela de Cristo</span>. Es <b>opcional</b> —no todas las familias la tienen—, y se enciende
  en <b>Nochebuena</b>, cuando por fin celebramos que Jesús ha nacido.</p>
  <p>Es <b>blanca</b> porque el blanco es el color de la fiesta y de la luz; va en el <b>centro</b> porque
  todo lo demás —las cuatro semanas, toda la espera— apuntaba hacia Él. Esta noche Jesús dice de sí mismo:
  <i>«Yo soy la luz del mundo»</i>. Encender esta vela es dejar que esa Luz entre en casa.</p>

  <div class="note"><b>Encender la vela de Cristo</b> es un gesto sencillo para empezar la Navidad dando
  gracias: la Luz que esperábamos ya está aquí. No hace falta creer en todo ni saberlo todo: basta con
  querer dejarle sitio. A continuación tenéis el rito para rezarlo juntos.</div>
</section>'''

def rito():
    enc = corona_svg(4, blanca=True, size=168)
    hablar = ["¿Dónde necesito yo hoy la luz de Jesús?",
              "¿A quién puedo llevar un poco de esa luz estos días?"]
    return f'''<section class="page"><div class="week">
  <div class="whead">
    <div><div class="rub" style="margin-top:0">La vela de Cristo</div>
      <div class="wn">Nochebuena</div>
      <div class="wd">24 de diciembre de 2026 · la vela blanca del centro</div></div>
    <div class="wi">{enc}</div>
  </div>

  <div class="rub">Hacemos juntos la señal de la cruz</div>
  <p class="say">«En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.»</p>

  <div class="rub">Encendemos la vela blanca · se lo explicamos a los pequeños</div>
  <p class="nino">«Es la vela de Jesús. Esta noche Él nace, y es la Luz que lo llena todo.»</p>

  <div class="reading">
    <div class="rub" style="margin-top:0">Escuchamos la Palabra de Dios · <span class="cita">{CITA}</span></div>
    <div class="rtit">{TITULO}</div>
    <p class="verse">{EVANG}</p>
  </div>

  <div class="rub">Encendemos la vela de Cristo y rezamos</div>
  <p class="nino">«Ven, Señor Jesús. Nace esta noche en nuestra casa y sé nuestra luz.»</p>

  <div class="rub">Para hablar en familia</div>
  <ul class="talk"><li>{hablar[0]}</li><li>{hablar[1]}</li></ul>

  <div class="todos"><span class="tl">Todos</span>Ven, Señor Jesús, luz del mundo; quédate con nosotros y llena de luz esta Navidad.</div>

  <div class="rub">Rezamos juntos el Padrenuestro</div>
  <p class="pn">{PADRE}</p>

  <p class="brand"><b>Tu Oración Diaria</b> · Reza con nosotros cada día · @tuoraciondiariatv<br>
  <span style="font-size:8.6pt;color:#b3a890;">Lectura tomada del Leccionario (Conferencia Episcopal Española)</span></p>
</div></section>'''

def main():
    pages = intro_jovenes() + rito()
    html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fraunces';src:url(data:font/woff2;base64,{B64}) format('woff2');font-weight:400 700;}}
@page{{size:A4;margin:15mm 17mm 13mm;}}
*{{box-sizing:border-box;}}
body{{font-family:Georgia,'DejaVu Serif',serif;color:#2a2140;margin:0;line-height:1.5;font-size:11.6pt;}}
.page{{page-break-after:always;}}
.page:last-child{{page-break-after:auto;}}
h1,h2,h3,.wn,.rtit,.ph{{font-family:'Fraunces',Georgia,serif;}}
.k{{color:#8a5a1a;font-style:italic;}}
.kc{{color:#9a6a2a;font-style:italic;}}
.ovk{{font-family:'Fraunces',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;}}
.ph{{font-weight:700;color:#8a5a1a;font-size:25pt;margin:1mm 0 3mm;line-height:1.05;}}
.lead2{{font-size:11.6pt;color:#43395e;font-style:italic;margin:0 0 4mm;}}
.recap{{display:flex;align-items:center;justify-content:center;gap:7mm;background:#faf6ec;border:1px solid #e3d6b4;border-radius:7px;padding:4mm 4mm;margin:0 0 4mm;}}
.recap .rc{{display:flex;flex-direction:column;align-items:center;gap:1.5mm;}}
.recap .ic{{line-height:0;}}
.recap .cap{{text-align:center;font-size:9.6pt;color:#43395e;line-height:1.3;}}
.recap .arrow{{color:#d2a93f;font-size:20pt;}}
h3{{font-weight:700;color:#2a2140;font-size:13pt;margin:3.5mm 0 1mm;}}
.note{{margin-top:4mm;padding:3.5mm 5mm;border:1px solid #e3d6b4;border-radius:5px;font-size:10.8pt;color:#43395e;background:#fcfaf4;}}
.week{{padding-top:1mm;}}
.whead{{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.3px solid #e6dcc2;padding-bottom:4mm;margin-bottom:3mm;}}
.wn{{font-weight:700;color:#8a5a1a;font-size:21pt;line-height:1.05;margin-top:1mm;}}
.wd{{color:#9a8f78;font-style:italic;font-size:11pt;margin-top:1mm;}}
.wi{{flex:0 0 auto;margin-left:5mm;}}
.rub{{font-family:'Fraunces',Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;margin:4mm 0 1.5mm;}}
.say{{font-weight:bold;color:#2a2140;margin:0 0 2mm;}}
.nino{{color:#43395e;margin:0 0 1mm;font-style:italic;}}
.cita{{color:#8a5a1a;font-style:italic;letter-spacing:0;text-transform:none;font-family:Georgia,serif;}}
.reading{{border-top:1.2px solid #e3d6b4;border-bottom:1.2px solid #e3d6b4;padding:3mm 0 3mm;margin:1mm 0 2mm;}}
.rtit{{font-weight:700;color:#6b4a86;font-size:13pt;margin-bottom:2mm;}}
.verse{{font-size:11.6pt;color:#352b4d;margin:0;text-align:justify;}}
.talk{{margin:1mm 0 2mm;padding-left:5mm;color:#43395e;font-size:11pt;}}
.talk li{{margin:1mm 0;}}
.todos{{border-left:3px solid #d2a93f;padding:1mm 0 1mm 4mm;margin:3mm 0 2mm;color:#2a2140;}}
.todos .tl{{font-family:'Fraunces',Georgia,serif;font-weight:700;color:#8a5a1a;margin-right:2mm;}}
.pn{{font-size:10.6pt;color:#4a4066;}}
.brand{{text-align:center;color:#9a8f78;font-size:9.3pt;margin-top:6mm;padding-top:3mm;border-top:1px solid #eee2c8;}}
.brand b{{color:#8a5a1a;}}
</style></head><body>
{pages}
</body></html>'''
    open(os.path.join(HERE, "cuadernillo_cristo.html"), "w", encoding="utf-8").write(html)
    print("html ok", len(html))

if __name__ == "__main__":
    main()
