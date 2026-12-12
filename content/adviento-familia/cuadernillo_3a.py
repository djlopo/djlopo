#!/usr/bin/env python3
"""3ª semana de Adviento (la vela de la Alegría · Gaudete), SUELTA, para rezar en familia.
Añade al principio una introducción breve para jóvenes (algunos que no son de la
iglesia): recuerda la 1ª (Esperanza) y 2ª (Paz) y explica el sentido de esta 3ª (Alegría).
Reutiliza corona + datos + rito del cuadernillo completo."""
import os
from cuadernillo import corona_svg, SEMANAS, semana_html, B64

HERE = os.path.dirname(os.path.abspath(__file__))
SEM3 = SEMANAS[2]   # Tercer domingo de Adviento · Vela de la Alegría (rosa)

def intro_jovenes():
    # tres coronas pequeñas: 1ª (1 encendida), 2ª (2) y hoy (3, con la rosa)
    mini1 = corona_svg(1, size=104)
    mini2 = corona_svg(2, size=104)
    mini3 = corona_svg(3, size=104)
    return f'''<section class="page">
  <div class="ovk">Adviento en familia · para entenderlo en 1 minuto</div>
  <h2 class="ph">La 3.ª vela:<br>la vela de la Alegría</h2>
  <p class="lead2">Para los más jóvenes (y para quien se acerca por primera vez): aquí va, en corto,
  qué es esto de las velas y por qué la de hoy es <b>rosa</b>.</p>

  <div class="recap">
    <div class="rc"><div class="ic">{mini1}</div><div class="cap"><b>1.ª semana</b><br><span class="k">Esperanza</span></div></div>
    <div class="arrow">→</div>
    <div class="rc"><div class="ic">{mini2}</div><div class="cap"><b>2.ª semana</b><br><span class="k">Paz</span></div></div>
    <div class="arrow">→</div>
    <div class="rc"><div class="ic">{mini3}</div><div class="cap"><b>Hoy</b><br><span class="kr">Alegría</span></div></div>
  </div>

  <h3>¿Qué es esto de las velas?</h3>
  <p>El <b>Adviento</b> son las cuatro semanas antes de Navidad. Cada domingo encendemos una vela de la
  corona: es como una <b>cuenta atrás de luz</b> hacia el día en que celebramos que nació Jesús. Cuantas
  más velas encendidas, más cerca la fiesta… y más luz.</p>

  <h3>Lo que llevamos: Esperanza y Paz</h3>
  <p>La <b>1.ª vela</b> fue la de la <span class="k">Esperanza</span>: vale la pena esperar algo bueno, lo
  mejor está por llegar. La <b>2.ª</b>, la de la <span class="k">Paz</span>: hacer sitio, perdonar, estar
  en paz contigo, con los de al lado y con Dios.</p>

  <h3>Hoy: la vela de la Alegría (¿y por qué es rosa?)</h3>
  <p>Hoy encendemos la <b>3.ª vela</b>, la de la <span class="kr">Alegría</span>. Es la única <b>rosa</b> de
  las cuatro, y tiene nombre propio: <b>domingo de «Gaudete»</b>, que en latín significa <i>«alegraos»</i>.
  Estamos a mitad del camino y ya se ve la meta cerca: por eso el morado de la espera se aclara un momento
  en <b>rosa</b>, como un amanecer. La Iglesia nos dice: ánimo, <b>la espera casi termina</b>.</p>
  <p>Pero no es la alegría de «que todo me salga bien», sino una más honda: la de saber que <b>no estamos
  solos</b> y que Dios viene a nuestro encuentro. Por eso san Pablo se atreve a decir <i>«estad siempre
  alegres… el Señor está cerca»</i>, incluso cuando las cosas se tuercen.</p>

  <div class="note"><b>Encender esta vela</b> es un gesto pequeño para dejar entrar esa alegría en casa:
  agradecer lo bueno de la semana y alegrarle el día a alguien. No hace falta creer en todo: basta con
  querer. A continuación tenéis el rito para rezarlo juntos.</div>
</section>'''

BRAND = ('<p class="brand"><b>Tu Oración Diaria</b> · Reza con nosotros cada día · @tuoraciondiariatv<br>'
         '<span style="font-size:8.6pt;color:#b3a890;">Lectura tomada del Leccionario (Conferencia Episcopal Española)</span></p>')

def main():
    rito = semana_html(SEM3, primero=True).replace("</section>", BRAND + "</section>")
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
.kr{{color:#b14e86;font-style:italic;}}
/* ---- intro jóvenes ---- */
.ovk{{font-family:'Fraunces',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;}}
.ph{{font-weight:700;color:#8a5a1a;font-size:25pt;margin:1mm 0 3mm;line-height:1.05;}}
.lead2{{font-size:11.6pt;color:#43395e;font-style:italic;margin:0 0 4mm;}}
.recap{{display:flex;align-items:center;justify-content:center;gap:4mm;background:#faf6ec;border:1px solid #e3d6b4;border-radius:7px;padding:4mm 3mm;margin:0 0 4mm;}}
.recap .rc{{display:flex;flex-direction:column;align-items:center;gap:1.5mm;}}
.recap .ic{{line-height:0;}}
.recap .cap{{text-align:center;font-size:9.6pt;color:#43395e;line-height:1.3;}}
.recap .arrow{{color:#d2a93f;font-size:18pt;}}
h3{{font-weight:700;color:#2a2140;font-size:13pt;margin:3.5mm 0 1mm;}}
.note{{margin-top:4mm;padding:3.5mm 5mm;border:1px solid #e3d6b4;border-radius:5px;font-size:10.8pt;color:#43395e;background:#fcfaf4;}}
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
    open(os.path.join(HERE, "cuadernillo_3a.html"), "w", encoding="utf-8").write(html)
    print("html ok", len(html))

if __name__ == "__main__":
    main()
