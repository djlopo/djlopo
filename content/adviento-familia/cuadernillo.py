#!/usr/bin/env python3
"""Genera el cuadernillo del Adviento en familia (HTML -> se imprime a PDF).
Más completo: intro para padres + una página por domingo con la lectura completa.
Diseño de poca tinta (fondo blanco, trazos finos), corona limpia."""
import base64, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
_FONT = os.path.join(HERE, "..", "remotion-adviento", "public", "adviento", "fonts", "f3.woff2")
if not os.path.exists(_FONT):  # el scratchpad original se borró; usar la copia durable del repo
    _FONT = os.path.join(HERE, "..", "..", "remotion", "adviento", "public", "adviento", "fonts", "f3.woff2")
B64 = base64.b64encode(open(_FONT, "rb").read()).decode()

# ---------------------------------------------------------------- corona (icono)
def corona_svg(encendidas=0, rosa_idx=2, blanca=False, size=172):
    """Corona de Adviento limpia: aro verde + velas sentadas en el borde de atrás.
    'encendidas' = cuántas velas llevan llama. blanca=True añade la vela blanca del Niño."""
    CY = 10
    RXo, RYo, RXi, RYi = 78, 27, 50, 15      # aro exterior / hueco
    RXb, RYb = 62, 21                          # arco donde se apoyan las velas (borde de atrás)
    def base_y(x):
        return CY - RYb * math.sqrt(max(0.0, 1 - (x / RXb) ** 2))
    # --- aro: verde relleno + hueco blanco + brillo interior continuo ---
    aro = (f'<ellipse cx="0" cy="{CY}" rx="{RXo}" ry="{RYo}" fill="#3f7a4e"/>'
           f'<ellipse cx="0" cy="{CY}" rx="{RXo}" ry="{RYo}" fill="none" stroke="#2f5e3b" stroke-width="1.4"/>'
           f'<ellipse cx="0" cy="{CY}" rx="{(RXo+RXi)/2:.0f}" ry="{(RYo+RYi)/2:.0f}" fill="none" stroke="#4f9560" stroke-width="2" opacity="0.6"/>'
           f'<ellipse cx="0" cy="{CY}" rx="{RXi}" ry="{RYi}" fill="#ffffff"/>'
           f'<ellipse cx="0" cy="{CY}" rx="{RXi}" ry="{RYi}" fill="none" stroke="#2f5e3b" stroke-width="1" opacity="0.5"/>')
    # --- bayas: 3 racimos (2-3 bayas juntas) sobre el borde delantero ---
    bayas = ""
    for cx0 in (-34, 0, 34):
        fy = CY + RYb * math.sqrt(max(0.0, 1 - (cx0 / (RXb + 2)) ** 2))
        for dx, dy in ((-4, -2), (3, -1), (0, 4)):
            bayas += f'<circle cx="{cx0+dx:.0f}" cy="{fy+dy:.0f}" r="2.6" fill="#b7352a"/>'
    # --- velas (4 en fila sobre el borde de atrás, apoyadas en el aro) ---
    velas = ""
    cfg = [(-56, 34), (-22, 38), (22, 38), (56, 34)]
    for i, (x, h) in enumerate(cfg):
        by = base_y(x) + 5           # un poco dentro del aro -> asentada
        ty = by - h
        rosa = (i == rosa_idx)
        cera = "#efd7e7" if rosa else "#f6eedd"
        borde = "#bd7392" if rosa else "#cbb98f"
        velas += _vela(x, ty, by, 12, cera, borde, lit=(i < encendidas))
    if blanca:
        x, h = 0, 44; by = base_y(x) + 5; ty = by - h
        velas += _vela(x, ty, by, 13, "#ffffff", "#d8c48e", lit=True, big=True)
    return (f'<svg width="{size}" height="{round(size*129/168)}" viewBox="-84 -92 168 129" '
            f'xmlns="http://www.w3.org/2000/svg">{aro}{bayas}{velas}</svg>')

def _vela(x, ty, by, w, cera, borde, lit=False, big=False):
    hw = w / 2
    s = f'<rect x="{x-hw}" y="{ty}" width="{w}" height="{by-ty:.1f}" rx="3" fill="{cera}" stroke="{borde}" stroke-width="1.5"/>'
    s += f'<rect x="{x-hw}" y="{ty + (by-ty)*0.52:.1f}" width="{w}" height="3" fill="#e2ab45" opacity="0.85"/>'
    s += f'<line x1="{x}" y1="{ty}" x2="{x}" y2="{ty-4}" stroke="#7a5a2a" stroke-width="1.6"/>'  # pabilo
    if lit:
        s += _llama(x, ty - 4, big=big)
    return s

def _llama(x, top, big=False):
    s = 1.12 if big else 1.0
    tip = top - 22 * s; mid = top - 10 * s
    return (f'<path d="M{x},{top} C{x+5.5*s},{mid} {x+4.5*s},{tip+5} {x},{tip} '
            f'C{x-4.5*s},{tip+5} {x-5.5*s},{mid} {x},{top} Z" fill="#f2b04a"/>'
            f'<path d="M{x},{top-2} C{x+2.8*s},{mid+1} {x+2.2*s},{tip+8} {x},{tip+7} '
            f'C{x-2.2*s},{tip+8} {x-2.8*s},{mid+1} {x},{top-2} Z" fill="#f8e6ac"/>')

# ---------------------------------------------------------------- lecturas completas (Leccionario, CEE)
SEMANAS = [
    dict(n="Primer domingo de Adviento", fecha="29 de noviembre de 2026", vela="Vela de la Esperanza",
         enc=1, color="morada",
         nino="Encendemos la primera luz. Esperamos a Jesús con ilusión, como quien cuenta los días para una gran fiesta.",
         cita="Romanos 13, 11-14",
         titulo="«Nuestra salvación está cerca»",
         texto=("Hermanos: Daos cuenta del momento en que vivís; ya es hora de despertaros del sueño, "
                 "porque ahora nuestra salvación está más cerca que cuando empezamos a creer. La noche está "
                 "avanzada, el día se echa encima: dejemos, pues, las actividades propias de las tinieblas y "
                 "pertrechémonos con las armas de la luz. Conduzcámonos como en pleno día, con dignidad. Nada "
                 "de comilonas y borracheras, nada de lujurias y desenfrenos, nada de riñas y pendencias. "
                 "Vestíos, más bien, del Señor Jesucristo."),
         hablar=["¿A quién esperamos con más ilusión en casa?",
                 "¿Qué podemos “despertar” esta semana para preparar el corazón a Jesús?"],
         orac="Ven, Señor Jesús: en Ti esperamos, y nuestra esperanza no defrauda."),
    dict(n="Segundo domingo de Adviento", fecha="6 de diciembre de 2026", vela="Vela de la Paz",
         enc=2, color="morada",
         nino="Encendemos dos luces. Pedimos la paz: que en casa nos tratemos con cariño, sin peleas.",
         cita="Isaías 11, 1-10",
         titulo="«Habitará el lobo con el cordero»",
         texto=("Aquel día, brotará un renuevo del tronco de Jesé, y de su raíz florecerá un vástago. Sobre él "
                 "se posará el espíritu del Señor: espíritu de sabiduría y entendimiento, espíritu de consejo y "
                 "fortaleza, espíritu de ciencia y temor del Señor. No juzgará por apariencias ni sentenciará solo "
                 "de oídas; juzgará a los pobres con justicia, con equidad dará sentencia a los desvalidos. "
                 "Habitará el lobo con el cordero, la pantera se tumbará con el cabrito, el novillo y el león "
                 "pacerán juntos: un muchacho pequeño los pastorea. No harán daño ni estrago por todo mi monte "
                 "santo: porque está lleno el país de ciencia del Señor, como las aguas colman el mar. Aquel día, "
                 "la raíz de Jesé se erguirá como enseña de los pueblos: la buscarán los gentiles, y será gloriosa "
                 "su morada."),
         hablar=["¿Con quién me he enfadado y puedo hacer las paces?",
                 "¿Cómo podemos hacer de casa un lugar de paz esta semana?"],
         orac="Ven, Señor, y danos tu paz; que reine en nuestra casa y en el mundo entero."),
    dict(n="Tercer domingo de Adviento", fecha="13 de diciembre de 2026", vela="Vela de la Alegría",
         enc=3, color="rosa",
         nino="Encendemos la vela rosa: ¡es el domingo de la alegría! Jesús ya está muy cerca.",
         cita="Filipenses 4, 4-7",
         titulo="«Estad siempre alegres en el Señor»",
         texto=("Hermanos: Estad siempre alegres en el Señor; os lo repito: estad alegres. Que vuestra mesura "
                 "la conozca todo el mundo. El Señor está cerca. Nada os preocupe; sino que, en toda ocasión, en "
                 "la oración y la súplica, con acción de gracias, vuestras peticiones sean presentadas a Dios. Y "
                 "la paz de Dios, que supera todo juicio, custodiará vuestros corazones y vuestros pensamientos "
                 "en Cristo Jesús."),
         hablar=["¿Qué cosa buena me ha pasado esta semana y quiero agradecer?",
                 "¿A quién podemos alegrar el día con un detalle?"],
         orac="Llena de alegría nuestro corazón, Señor, porque Tú estás muy cerca."),
    dict(n="Cuarto domingo de Adviento", fecha="20 de diciembre de 2026", vela="Vela del Amor",
         enc=4, color="morada",
         nino="Encendemos las cuatro luces. Falta muy poco: como José y María, preparamos sitio a Jesús con amor.",
         cita="Mateo 1, 18-24",
         titulo="«Lo llamarán Emmanuel, Dios-con-nosotros»",
         texto=("El nacimiento de Jesucristo fue de esta manera: María, su madre, estaba desposada con José y, "
                 "antes de vivir juntos, resultó que ella esperaba un hijo por obra del Espíritu Santo. José, su "
                 "esposo, como era justo y no quería denunciarla, decidió repudiarla en secreto. Pero, apenas "
                 "había tomado esta resolución, se le apareció en sueños un ángel del Señor que le dijo: «José, "
                 "hijo de David, no temas acoger a María, tu mujer, porque la criatura que hay en ella viene del "
                 "Espíritu Santo. Dará a luz un hijo, y tú le pondrás por nombre Jesús, porque él salvará a su "
                 "pueblo de los pecados». Todo esto sucedió para que se cumpliese lo que había dicho el Señor por "
                 "medio del profeta: «Mirad: la virgen concebirá y dará a luz un hijo, y le pondrán por nombre "
                 "Emmanuel, que significa Dios-con-nosotros». Cuando José se despertó, hizo lo que le había "
                 "mandado el ángel del Señor y acogió a su mujer."),
         hablar=["José dijo “sí” a Dios aun sin entenderlo todo. ¿En qué podemos fiarnos de Dios?",
                 "¿Qué sitio preparamos en casa (y en el corazón) para que nazca Jesús?"],
         orac="Enséñanos a amar como Tú nos amas, y prepara nuestro corazón para tu venida."),
    dict(n="Nochebuena", fecha="24 de diciembre de 2026", vela="La vela blanca · el Niño",
         enc=4, color="blanca", blanca=True,
         nino="Encendemos todas las velas y, en el centro, la vela blanca: ¡Jesús ha nacido! La espera se ha cumplido.",
         cita="Lucas 2, 1-14",
         titulo="«Hoy os ha nacido un Salvador»",
         texto=("En aquellos días, salió un decreto del emperador Augusto, ordenando hacer un censo del mundo "
                 "entero. Este primer censo se hizo siendo Cirino gobernador de Siria. Y todos iban a inscribirse, "
                 "cada cual a su ciudad. También José, por ser de la casa y familia de David, subió desde la "
                 "ciudad de Nazaret, en Galilea, a la ciudad de David, que se llama Belén, en Judea, para "
                 "inscribirse con su esposa María, que estaba encinta. Y mientras estaban allí le llegó a ella el "
                 "tiempo del parto y dio a luz a su hijo primogénito, lo envolvió en pañales y lo acostó en un "
                 "pesebre, porque no tenían sitio en la posada. En aquella región había unos pastores que "
                 "pernoctaban al aire libre velando por turno su rebaño. Y un ángel del Señor se les presentó: la "
                 "gloria del Señor los envolvió de claridad, y se llenaron de gran temor. El ángel les dijo: «No "
                 "temáis, os traigo la buena noticia, la gran alegría para todo el pueblo: hoy, en la ciudad de "
                 "David, os ha nacido un Salvador, el Mesías, el Señor. Y aquí tenéis la señal: encontraréis un "
                 "niño envuelto en pañales y acostado en un pesebre». De pronto, en torno al ángel, apareció una "
                 "legión del ejército celestial, que alababa a Dios diciendo: «Gloria a Dios en el cielo, y en la "
                 "tierra paz a los hombres de buena voluntad»."),
         hablar=["¿Qué regalo de verdad nos trae esta noche el Niño de Belén?",
                 "Antes de los regalos, ¿damos juntos las gracias a Dios por Jesús?"],
         orac="¡Gloria a Dios! Jesús ha nacido. Ven a nuestra casa y quédate con nosotros, Señor."),
]

PADRE = ("Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; "
         "hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona "
         "nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en "
         "la tentación, y líbranos del mal. Amén.")

# ---------------------------------------------------------------- páginas
def intro_padres():
    return f'''<section class="page">
  <div class="ovk">Para los padres</div>
  <h2 class="ph">Cómo explicar el Adviento a los niños</h2>
  <p class="lead2">Cuatro domingos, cuatro velas, una misma espera. Aquí tenéis unas ideas sencillas para
  contarles a los pequeños qué celebramos y por qué.</p>

  <h3>¿Qué es el Adviento?</h3>
  <p><b>Adviento</b> significa «llegada». Son las cuatro semanas en que toda la Iglesia se prepara para la
  Navidad, el día en que celebramos que <b>Jesús nació</b>. No es una espera aburrida: es la ilusión de quien
  prepara la casa para recibir a alguien muy querido.</p>
  <p class="ej"><b>Ejemplo:</b> «Cuando esperamos a los abuelos, ordenamos la casa, preparamos su cuarto y
  contamos los días. El Adviento es lo mismo… pero el invitado es Jesús. Cada vela que encendemos es un día
  menos para su llegada.»</p>

  <h3>¿Por qué viene Jesús?</h3>
  <p>Dios nos quiere tanto que no quiso quedarse lejos. Por eso su Hijo, Jesús, se hizo pequeño como nosotros
  y nació en un pesebre. Vino para <b>estar con nosotros</b>, enseñarnos a querernos y abrirnos el cielo. A
  esto lo llamamos la <i>Buena Noticia</i>.</p>

  <h3>¿Qué quiere decir que Jesús viene a nuestra vida?</h3>
  <p>Jesús no nació solo «hace mucho tiempo, en Belén». Él quiere nacer también <b>hoy</b>, en nuestro corazón
  y en nuestra familia. Que Jesús venga a mi vida quiere decir que lo invito a estar en mis juegos, en mis
  enfados y en mis miedos; que intento ser bueno, perdonar y ayudar, <b>porque Él está conmigo</b>.</p>

  <h3>Tres imágenes que los niños entienden</h3>
  <ul class="ideas">
    <li><b>La vela y la oscuridad.</b> «Mirad cómo una velita vence lo oscuro del cuarto. Así Jesús, que es la
    Luz, vence lo oscuro que a veces hay en nosotros: la mentira, el egoísmo, el miedo.»</li>
    <li><b>Preparar la habitación.</b> «Igual que ordenamos la casa para un invitado, preparamos el corazón para
    Jesús: pidiendo perdón, siendo amables, compartiendo.»</li>
    <li><b>La cuenta atrás.</b> «Cada domingo encendemos una vela más: hay más luz, porque Jesús está más cerca.»</li>
  </ul>

  <div class="note"><b>Cómo usar este cuadernillo:</b> reuníos un rato cada domingo —bastan 5 o 10 minutos—,
  apagad las pantallas, encended la corona y leed juntos. No hace falta hacerlo perfecto: lo importante es
  <b>estar juntos</b> y dejar que Dios entre en casa.</div>
</section>'''

def semana_html(w, primero=False):
    enc = corona_svg(w["enc"], blanca=w.get("blanca", False))
    cruz = ('<p class="rub">Hacemos juntos la señal de la cruz</p>'
            '<p class="say">En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.</p>') if primero else ""
    pn = (f'<p class="rub">Rezamos juntos el Padrenuestro</p><p class="pn">{PADRE}</p>' if primero
          else '<p class="rub">Terminamos rezando juntos el <b>Padrenuestro</b>.</p>')
    hablar = "".join(f"<li>{q}</li>" for q in w["hablar"])
    return f'''<section class="page week">
  <div class="whead">
    <div><div class="ovk">{w['vela']}</div><div class="wn">{w['n']}</div><div class="wd">{w['fecha']}</div></div>
    <div class="wi">{enc}</div>
  </div>
  {cruz}
  <p class="rub">Encendemos la vela</p>
  <p class="nino">{w['nino']}</p>

  <p class="rub">Escuchamos la Palabra de Dios · <span class="cita">{w['cita']}</span></p>
  <div class="reading"><div class="rtit">{w['titulo']}</div><p class="verse">{w['texto']}</p></div>

  <p class="rub">Para hablar en familia</p>
  <ul class="talk">{hablar}</ul>

  <p class="todos"><span class="tl">Todos</span> {w['orac']}</p>
  {pn}
</section>'''

def main():
    pages = intro_padres() + "".join(semana_html(w, primero=(i == 0)) for i, w in enumerate(SEMANAS))
    html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:'Fraunces';src:url(data:font/woff2;base64,{B64}) format('woff2');font-weight:400 700;}}
@page{{size:A4;margin:15mm 17mm 13mm;}}
*{{box-sizing:border-box;}}
body{{font-family:Georgia,'DejaVu Serif',serif;color:#2a2140;margin:0;line-height:1.5;font-size:11.6pt;}}
.page{{page-break-after:always;}}
.page:last-child{{page-break-after:auto;}}
h1,h2,h3,.wn,.rtit,.ph{{font-family:'Fraunces',Georgia,serif;}}
/* ---- portada ---- */
.cover{{text-align:center;padding-top:26mm;}}
.cover .ic{{margin:0 auto 7mm;}}
h1{{font-weight:700;color:#8a5a1a;font-size:31pt;margin:0 0 3mm;line-height:1.06;}}
.cover .sub{{color:#6b4a86;font-size:15pt;margin:0 0 11mm;font-style:italic;}}
.cover .lead{{font-size:12.5pt;max-width:125mm;margin:0 auto 3mm;color:#3a2f52;}}
.cover .scr{{color:#8a5a1a;font-style:italic;font-size:12.5pt;margin:11mm auto 0;max-width:120mm;}}
.cover .brand{{margin-top:18mm;color:#9a8f78;font-size:10pt;}}
.cover .brand b{{color:#8a5a1a;}}
.cover .cred{{font-size:8.6pt;color:#b3a890;}}
.hr{{width:46mm;height:0;border:0;border-top:1.4px solid #d2a93f;margin:7mm auto;}}
/* ---- intro padres ---- */
.ovk{{font-family:'Fraunces',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#b08a3a;font-size:9.5pt;font-weight:600;}}
.ph{{font-weight:700;color:#8a5a1a;font-size:23pt;margin:1mm 0 4mm;line-height:1.08;}}
.lead2{{font-size:12pt;color:#43395e;font-style:italic;margin:0 0 4mm;}}
h3{{font-weight:700;color:#2a2140;font-size:13pt;margin:4mm 0 1mm;}}
.ej{{background:#faf6ec;border-left:3px solid #d2a93f;padding:2.5mm 4mm;margin:1.5mm 0;font-size:10.8pt;color:#43395e;border-radius:0 3px 3px 0;}}
.ideas{{margin:1mm 0;padding-left:5mm;}}
.ideas li{{margin:1.5mm 0;}}
.note{{margin-top:4.5mm;padding:3.5mm 5mm;border:1px solid #e3d6b4;border-radius:5px;font-size:10.6pt;color:#43395e;background:#fcfaf4;}}
/* ---- domingos ---- */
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
.foot{{text-align:center;color:#9a8f78;font-size:9.3pt;margin-top:6mm;padding-top:3mm;border-top:1px solid #eee2c8;}}
.foot b{{color:#8a5a1a;}}
</style></head><body>
<div class="page cover">
  <div class="ic">{corona_svg(4, blanca=True)}</div>
  <h1>Corona de Adviento<br>en familia</h1>
  <div class="sub">Guía para las cuatro semanas · 2026</div>
  <hr class="hr">
  <p class="lead">Un rito sencillo para encender la corona cada domingo y <b>esperar juntos a Jesús</b>.</p>
  <p class="lead">Aleja las pantallas. Reúne a los tuyos. Enciende la luz.</p>
  <p class="scr">«Estad en vela, porque no sabéis qué día vendrá vuestro Señor.» (Mateo 24, 42)</p>
  <div class="brand"><b>Tu Oración Diaria</b> · Reza con nosotros cada día<br>youtube.com/@OracionDiariaHoyES · @tuoraciondiariatv<br><span class="cred">Lecturas tomadas del Leccionario (Conferencia Episcopal Española)</span></div>
</div>
{pages}
</body></html>'''
    open(os.path.join(HERE, "cuadernillo.html"), "w", encoding="utf-8").write(html)
    print("html ok", len(html))

if __name__ == "__main__":
    main()
