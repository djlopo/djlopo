#!/usr/bin/env python3
"""Genera el cuadernillo del Adviento en familia (HTML -> se imprime a PDF)."""
import base64, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
B64 = base64.b64encode(open(os.path.join(HERE, "..", "remotion-adviento", "public", "adviento", "fonts", "f3.woff2"), "rb").read()).decode()

def corona_svg(encendidas, rosa_idx=2):
    """Aro de 4 velas; 'encendidas' con llama. Trazo fino dorado (poca tinta)."""
    velas = ""
    pos = [(-54, 4), (-18, -10), (18, -10), (54, 4)]
    for i, (x, y) in enumerate(pos):
        col = "#c0392b" if i == rosa_idx else "#6b4a86"
        velas += f'<rect x="{x-6}" y="{y-24}" width="12" height="30" rx="3" fill="none" stroke="{col}" stroke-width="2.4"/>'
        if i < encendidas:
            velas += f'<path d="M{x},{y-24} c6,-8 6,-16 0,-24 c-6,8 -6,16 0,24 Z" fill="#e8a93b"/>'
            velas += f'<line x1="{x}" y1="{y-24}" x2="{x}" y2="{y-30}" stroke="#8a5a1a" stroke-width="1.5"/>'
    return (f'<svg width="150" height="86" viewBox="-76 -44 152 86">'
            f'<ellipse cx="0" cy="8" rx="68" ry="20" fill="none" stroke="#2f7d49" stroke-width="7"/>'
            f'{velas}</svg>')

SEMANAS = [
    dict(n="Primer domingo", fecha="29 de noviembre", vela="La vela de la Esperanza", enc=1,
         cita="Romanos 13, 11-12", texto="«Es hora de despertaros del sueño… La noche está avanzada, se acerca el día.»",
         orac="Ven, Señor Jesús: en Ti esperamos, y nuestra esperanza no defrauda."),
    dict(n="Segundo domingo", fecha="6 de diciembre", vela="La vela de la Paz", enc=2,
         cita="Isaías 11, 6.9", texto="«Habitará el lobo con el cordero… No harán daño ni estrago.»",
         orac="Ven, Señor, y danos tu paz; que reine en nuestra casa y en el mundo entero."),
    dict(n="Tercer domingo", fecha="13 de diciembre", vela="La vela de la Alegría (rosa)", enc=3,
         cita="Filipenses 4, 4-5", texto="«Alegraos siempre en el Señor… El Señor está cerca.»",
         orac="Llena de alegría nuestro corazón, Señor, porque Tú estás muy cerca."),
    dict(n="Cuarto domingo", fecha="20 de diciembre", vela="La vela del Amor", enc=4,
         cita="Isaías 7, 14", texto="«La virgen concebirá y dará a luz un hijo: Emmanuel, Dios-con-nosotros.»",
         orac="Enséñanos a amar como Tú nos amas, y prepara nuestro corazón para tu venida."),
    dict(n="Nochebuena", fecha="24 de diciembre", vela="La vela blanca · el Niño", enc=4, blanca=True,
         cita="Lucas 2, 10-11", texto="«Os ha nacido un Salvador: el Mesías, el Señor.»",
         orac="¡Gloria a Dios! Jesús ha nacido. Ven a nuestra casa y quédate con nosotros, Señor."),
]

PADRE = ("Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; "
         "hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona "
         "nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en "
         "la tentación, y líbranos del mal. Amén.")

def semana_html(w, primero=False):
    blanca = w.get("blanca")
    enc = corona_svg(w["enc"]) if not blanca else corona_svg(4)
    extra = ""
    if primero:
        extra = ('<p class="rub">Hacemos juntos la señal de la cruz:</p>'
                 '<p><b>En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.</b></p>')
    enc_txt = ("Encendemos la vela blanca del Niño, y todas las demás."
               if blanca else
               f'Encendemos {"la primera vela" if w["enc"]==1 else f"una vela más (ya van {w['enc']})"}'
               + ("." if w["enc"]==1 else ", y volvemos a encender las anteriores."))
    pn = ('<p class="rub">Rezamos juntos el Padrenuestro:</p><p class="pn">'+PADRE+'</p>') if primero else \
         '<p class="rub">Rezamos juntos el Padrenuestro.</p>'
    return f'''<section class="week">
      <div class="whead"><div><div class="wn">{w['n']}</div><div class="wd">{w['fecha']}</div></div>
        <div class="wi">{enc}</div></div>
      <h2>{w['vela']}</h2>
      {extra}
      <p class="rub">Escuchamos la Palabra de Dios ({w['cita']}):</p>
      <p class="verse">{w['texto']}</p>
      <p class="rub">Encendido:</p>
      <p>{enc_txt}</p>
      <p class="todos">Todos: {w['orac']}</p>
      {pn}
    </section>'''

def main():
    pages = "".join(semana_html(w, primero=(i==0)) for i, w in enumerate(SEMANAS))
    html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fraunces';src:url(data:font/woff2;base64,{B64}) format('woff2');font-weight:600 700;}}
@page{{size:A4;margin:16mm 18mm;}}
*{{box-sizing:border-box;}}
body{{font-family:Georgia,'DejaVu Serif',serif;color:#2a2140;margin:0;line-height:1.5;font-size:12pt;}}
.cover{{text-align:center;padding-top:34mm;page-break-after:always;}}
.cover .ic{{margin:0 auto 8mm;}}
h1{{font-family:'Fraunces',Georgia,serif;font-weight:700;color:#8a5a1a;font-size:30pt;margin:0 0 3mm;line-height:1.08;}}
.cover .sub{{font-family:'Fraunces',Georgia,serif;color:#6b4a86;font-size:15pt;margin:0 0 10mm;}}
.cover .lead{{font-size:13pt;max-width:120mm;margin:0 auto 4mm;color:#3a2f52;}}
.cover .scr{{color:#8a5a1a;font-style:italic;font-size:12.5pt;margin-top:8mm;}}
.cover .brand{{margin-top:16mm;color:#9a8f78;font-size:10.5pt;}}
.cover .brand b{{color:#8a5a1a;}}
.week{{page-break-inside:avoid;margin-bottom:9mm;padding-bottom:6mm;border-bottom:1px solid #e6dcc2;}}
.whead{{display:flex;justify-content:space-between;align-items:center;}}
.wn{{font-family:'Fraunces',Georgia,serif;font-weight:700;color:#8a5a1a;font-size:17pt;}}
.wd{{color:#9a8f78;font-style:italic;font-size:11pt;}}
h2{{font-family:'Fraunces',Georgia,serif;font-weight:700;color:#2a2140;font-size:15pt;margin:2mm 0 3mm;}}
.rub{{color:#8a7f6a;font-style:italic;font-size:10.8pt;margin:3mm 0 1mm;}}
.verse{{font-family:'Fraunces',Georgia,serif;font-size:13.5pt;color:#3a2f52;margin:1mm 0;}}
.todos{{font-weight:bold;border-left:3px solid #d2a93f;padding-left:3mm;margin:2mm 0;}}
.pn{{white-space:normal;font-size:11pt;color:#43395e;}}
.foot{{text-align:center;color:#9a8f78;font-size:9.5pt;margin-top:4mm;}}
.foot b{{color:#8a5a1a;}}
</style></head><body>
<div class="cover">
  <div class="ic">{corona_svg(1)}</div>
  <h1>Corona de Adviento<br>en familia</h1>
  <div class="sub">Guía para las cuatro semanas · 2026</div>
  <p class="lead">Un rito sencillo para encender la corona cada domingo y <b>esperar juntos a Jesús</b>.</p>
  <p class="lead">Aleja las pantallas. Reúne a los tuyos. Enciende la luz.</p>
  <p class="scr">«Estad en vela, porque no sabéis qué día vendrá vuestro Señor.» (Mt 24, 42)</p>
  <div class="brand"><b>Tu Oración Diaria</b> · Reza con nosotros cada día · youtube.com/@OracionDiariaHoyES</div>
</div>
{pages}
<div class="foot"><b>Tu Oración Diaria</b> · Un buen Adviento para toda la familia 🕯️</div>
</body></html>'''
    open(os.path.join(HERE, "cuadernillo.html"), "w", encoding="utf-8").write(html)
    print("html ok", len(html))

if __name__ == "__main__":
    main()
