#!/usr/bin/env python3
"""2ª semana de Adviento (la vela de la Paz), SUELTA, para rezar en familia.
Añade al principio una introducción breve para jóvenes (algunos que no son de la
iglesia): recuerda la 1ª vela (Esperanza) y explica el sentido de esta 2ª (Paz).
Reutiliza corona + datos + rito del cuadernillo completo."""
import os
from cuadernillo import corona_svg, SEMANAS, semana_html, B64

HERE = os.path.dirname(os.path.abspath(__file__))
SEM2 = SEMANAS[1]   # Segundo domingo de Adviento · Vela de la Paz

def intro_jovenes():
    # dos coronas pequeñas: la semana pasada (1 encendida) y hoy (2 encendidas)
    mini1 = corona_svg(1, size=118)
    mini2 = corona_svg(2, size=118)
    return f'''<section class="page">
  <div class="ovk">Adviento en familia · para entenderlo en 1 minuto</div>
  <h2 class="ph">La 2.ª vela:<br>la vela de la Paz</h2>
  <p class="lead2">Para los más jóvenes (y para quien se acerca por primera vez): aquí va, en corto,
  qué es esto de las velas y por qué hoy encendemos la segunda.</p>

  <div class="recap">
    <div class="rc"><div class="ic">{mini1}</div><div class="cap"><b>La semana pasada</b><br>1.ª vela · <span class="k">Esperanza</span></div></div>
    <div class="arrow">→</div>
    <div class="rc"><div class="ic">{mini2}</div><div class="cap"><b>Hoy</b><br>2.ª vela · <span class="k">Paz</span></div></div>
  </div>

  <h3>¿Qué es esto de las velas?</h3>
  <p>El <b>Adviento</b> son las cuatro semanas antes de Navidad. Cada domingo encendemos una vela de la
  corona: es como una <b>cuenta atrás de luz</b> hacia el día en que celebramos que nació Jesús. Cuantas
  más velas encendidas, más cerca la fiesta… y más luz.</p>

  <h3>La semana pasada: la vela de la Esperanza</h3>
  <p>Encendimos la <b>1.ª vela</b>, la de la <span class="k">Esperanza</span>. Nos recordaba algo sencillo:
  que vale la pena esperar algo bueno, que no estamos solos y que lo mejor aún está por llegar.</p>

  <h3>Hoy: la vela de la Paz</h3>
  <p>Hoy encendemos la <b>2.ª vela</b>, la de la <span class="k">Paz</span>. Pero no la paz de «que no haya
  ruido». Hablamos de la <b>paz de dentro</b>: estar en paz contigo mismo, con los que tienes al lado y con
  Dios. El Evangelio de estos días lo resume en una frase: <i>«Preparad el camino»</i>. Es decir, <b>hacer
  sitio</b>: perdonar, pedir perdón, enderezar lo torcido, empezar de nuevo.</p>

  <div class="note"><b>Encender esta vela</b> es un gesto pequeño para desear —y construir— esa paz,
  juntos, empezando por casa. No hace falta creer en todo ni saberlo todo: basta con querer estar en paz
  y dejar un hueco. A continuación tenéis el rito para rezarlo juntos.</div>
</section>'''

BRAND = ('<p class="brand"><b>Tu Oración Diaria</b> · Reza con nosotros cada día · @tuoraciondiariatv<br>'
         '<span style="font-size:8.6pt;color:#b3a890;">Lectura tomada del Leccionario (Conferencia Episcopal Española)</span></p>')

def main():
    rito = semana_html(SEM2, primero=True).replace("</section>", BRAND + "</section>")
    pages = intro_jovenes() + rito
    html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fraunces';src:url(data:font/woff2;base64,{B64}) format('woff2');font-weight:400 700;}}
@page{{size:A4;margin:15mm 17mm 13mm;}}
*{{box-sizing:border-box;}}
body{{font-family:Georgia,'DejaVu Serif',serif;color:#2a2140;margin:0;line-height:1.5;font-size:11.6pt;}}
.page{{page-break-after:always;}}
.page:last-child{{page-break-after:auto;}}
h1,h2,h3,.wn,.rtit,.ph{{font-family:'Fraunces',Georgia,serif;}}
.k{{color:#8a5a1a;font-style:italic;}}
/* ---- intro jóvenes ---- */
.ovk{{font-family:'Fraunces',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;}}
.ph{{font-weight:700;color:#8a5a1a;font-size:26pt;margin:1mm 0 4mm;line-height:1.06;}}
.lead2{{font-size:12pt;color:#43395e;font-style:italic;margin:0 0 5mm;}}
.recap{{display:flex;align-items:center;justify-content:center;gap:7mm;background:#faf6ec;border:1px solid #e3d6b4;border-radius:7px;padding:5mm 4mm;margin:0 0 5mm;}}
.recap .rc{{display:flex;flex-direction:column;align-items:center;gap:1.5mm;}}
.recap .ic{{line-height:0;}}
.recap .cap{{text-align:center;font-size:10pt;color:#43395e;line-height:1.3;}}
.recap .arrow{{color:#d2a93f;font-size:20pt;}}
h3{{font-weight:700;color:#2a2140;font-size:13pt;margin:4.5mm 0 1mm;}}
.note{{margin-top:5mm;padding:3.5mm 5mm;border:1px solid #e3d6b4;border-radius:5px;font-size:10.8pt;color:#43395e;background:#fcfaf4;}}
/* ---- domingo (rito) ---- */
.week{{padding-top:1mm;}}
.whead{{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.3px solid #e6dcc2;padding-bottom:4mm;margin-bottom:4mm;}}
.wn{{font-weight:700;color:#8a5a1a;font-size:21pt;line-height:1.05;margin-top:1mm;}}
.wd{{color:#9a8f78;font-style:italic;font-size:11pt;margin-top:1mm;}}
.wi{{flex:0 0 auto;margin-left:5mm;}}
.rub{{font-family:'Fraunces',Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;margin:5mm 0 1.5mm;}}
.say{{font-weight:bold;color:#2a2140;margin:0 0 2mm;}}
.nino{{color:#43395e;margin:0 0 1mm;}}
.cita{{color:#8a5a1a;font-style:italic;letter-spacing:0;text-transform:none;font-family:Georgia,serif;}}
.reading{{border-top:1.2px solid #e3d6b4;border-bottom:1.2px solid #e3d6b4;padding:3.5mm 0 3mm;margin:1mm 0 2mm;}}
.rtit{{font-weight:700;color:#6b4a86;font-size:13pt;margin-bottom:2mm;}}
.verse{{font-size:11.6pt;color:#352b4d;margin:0;text-align:justify;}}
.talk{{margin:1mm 0 2mm;padding-left:5mm;color:#43395e;font-size:11pt;}}
.talk li{{margin:1mm 0;}}
.todos{{border-left:3px solid #d2a93f;padding:1mm 0 1mm 4mm;margin:3mm 0 2mm;color:#2a2140;}}
.todos .tl{{font-family:'Fraunces',Georgia,serif;font-weight:700;color:#8a5a1a;margin-right:2mm;}}
.pn{{font-size:10.6pt;color:#4a4066;}}
.brand{{text-align:center;color:#9a8f78;font-size:9.3pt;margin-top:7mm;padding-top:3mm;border-top:1px solid #eee2c8;}}
.brand b{{color:#8a5a1a;}}
</style></head><body>
{pages}
</body></html>'''
    open(os.path.join(HERE, "cuadernillo_2a.html"), "w", encoding="utf-8").write(html)
    print("html ok", len(html))

if __name__ == "__main__":
    main()
