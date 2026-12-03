#!/usr/bin/env python3
"""Lectio Divina (jueves I Adviento · Mt 7,21.24-27) -> carrusel IG 1080x1350 (HTML->PNG)."""
import base64, os, json, html
HERE=os.path.dirname(os.path.abspath(__file__))
FONTS=os.path.join(HERE,"..","remotion-adviento","public","adviento","fonts")
def b64(p): return base64.b64encode(open(p,"rb").read()).decode()
FRA=b64(os.path.join(FONTS,"f3.woff2")); NUN=b64(os.path.join(FONTS,"f7.woff2"))
LOGO=b64(os.path.join(FONTS,"..","logo.png"))

GOSPEL=(
 "En aquel tiempo, dijo Jesús a sus discípulos: «No todo el que me dice ‘Señor, Señor’ entrará "
 "en el reino de los cielos, sino el que cumple la voluntad de mi Padre que está en el cielo. "
 "El que escucha estas palabras mías y las pone en práctica se parece a aquel hombre prudente que "
 "edificó su casa sobre roca. Cayó la lluvia, se salieron los ríos, soplaron los vientos y "
 "descargaron contra la casa; pero no se hundió, porque estaba cimentada sobre roca. El que "
 "escucha estas palabras mías y no las pone en práctica se parece a aquel hombre necio que edificó "
 "su casa sobre arena. Cayó la lluvia, se salieron los ríos, soplaron los vientos y rompieron "
 "contra la casa, y se hundió, y fue grande su ruina.»")

# slides: (tipo, ...campos)
SLIDES=[
 dict(t="cover", over="Lectio Divina", titulo="Construye<br>sobre roca", sub="Jueves · I de Adviento · Mateo 7"),
 dict(t="step", n="1", paso="LECTIO", verbo="Lee la Palabra", cuerpo=GOSPEL, cita="Mateo 7, 21. 24-27", size=33),
 dict(t="step", n="2", paso="MEDITATIO", verbo="Medita",
      cuerpo="No basta decir «Señor, Señor»: Jesús quiere que su Palabra se haga vida en ti. "
             "La roca no es oír mucho, sino <b>poner en práctica</b> lo que oyes. En este Adviento, "
             "Él viene a cimentar tu casa sobre algo firme: sobre Él mismo.",
      pregunta="¿Sobre qué estoy construyendo mi vida? ¿Qué palabra suya me cuesta cumplir?", size=38),
 dict(t="step", n="3", paso="ORATIO", verbo="Reza",
      cuerpo="«Señor Jesús, Palabra del Padre: quiero escucharte y obedecerte. Sé Tú la roca firme "
             "de mi vida, para que ni la lluvia ni el viento me derriben. Que tu venida me encuentre "
             "edificando sobre Ti. Amén.»", size=40),
 dict(t="step", n="4", paso="CONTEMPLATIO", verbo="Contempla",
      cuerpo="«El que escucha mis palabras y las pone en práctica se parece al que edificó su casa "
             "sobre roca.»",
      pregunta="Quédate un momento en silencio, descansando en esta frase.", size=44),
 dict(t="step", n="5", paso="ACTIO", verbo="Vive hoy",
      cuerpo="Elige <b>una</b> palabra concreta del Evangelio y ponla en práctica hoy, en un gesto "
             "pequeño y real: perdonar, ayudar, callar, agradecer, visitar.", size=42),
 dict(t="cierre"),
]

def slide_html(s):
    base='''<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Fra;src:url(data:font/woff2;base64,%s) format('woff2')}
@font-face{font-family:Nun;src:url(data:font/woff2;base64,%s) format('woff2')}
*{margin:0;box-sizing:border-box}
.st{position:relative;width:1080px;height:1350px;overflow:hidden;color:#f8eedd;
 background:radial-gradient(120%% 80%% at 50%% 42%%,#2c1c4d 0%%,#160f2b 72%%);font-family:Nun}
.dot{position:absolute;border-radius:50%%;background:#ffd9a0}
.pad{position:absolute;inset:0;padding:96px 92px;display:flex;flex-direction:column}
.over{font-family:Nun;font-weight:800;letter-spacing:.3em;text-transform:uppercase;color:#f4c46a;font-size:30px}
.rule{width:92px;height:3px;background:#f4c46a;opacity:.85;margin:22px 0}
.foot{position:absolute;left:92px;right:92px;bottom:70px;display:flex;align-items:center;justify-content:space-between;
 font-family:Nun;font-weight:800;font-size:26px;color:rgba(248,238,221,.6)}
.foot b{color:#f4c46a}
</style>'''%(FRA,NUN)
    dots=''.join(f'<div class="dot" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;opacity:{o}"></div>'
        for x,y,w,o in [(120,210,10,.5),(930,320,8,.4),(180,1120,7,.5),(900,1040,11,.45),(520,160,6,.4),(760,900,7,.4)])
    if s["t"]=="cover":
        body=f'''<div class="pad" style="justify-content:center;align-items:center;text-align:center">
         <div style="font-family:Fra;font-size:78px;color:#f4c46a;margin-bottom:30px">✝</div>
         <div class="over">{s["over"]}</div><div class="rule" style="margin:26px auto"></div>
         <div style="font-family:Fra;font-weight:700;font-size:118px;line-height:1.02;margin:6px 0 26px">{s["titulo"]}</div>
         <div style="font-family:Fra;font-style:italic;color:#f4c46a;font-size:40px">{s["sub"]}</div>
         <div style="position:absolute;bottom:92px;font-family:Nun;font-weight:900;font-size:30px;color:rgba(248,238,221,.6)">desliza →</div></div>'''
    elif s["t"]=="cierre":
        body=f'''<div class="pad" style="justify-content:center;align-items:center;text-align:center">
         <img src="data:image/png;base64,{LOGO}" style="width:150px;height:150px;margin-bottom:28px">
         <div style="font-family:Fra;font-weight:700;font-size:70px">Tu Oración <span style="color:#f4c46a">Diaria</span></div>
         <div style="font-family:Nun;font-weight:800;font-size:34px;color:rgba(248,238,221,.72);margin-top:14px">@tuoraciondiariatv</div>
         <div style="margin-top:54px;background:#f4c46a;color:#160f2b;border-radius:999px;padding:24px 50px;font-family:Nun;font-weight:900;font-size:44px">Guárdalo para rezarlo</div>
         <div style="margin-top:30px;font-family:Nun;font-weight:800;font-size:34px;color:rgba(248,238,221,.7)">Comenta <b style="color:#f4c46a">«ROCA»</b> y te envío la Lectio</div></div>'''
    else:
        preg=f'<div style="margin-top:34px;background:rgba(244,196,106,.12);border-left:5px solid #f4c46a;border-radius:0 10px 10px 0;padding:26px 30px;font-family:Nun;font-weight:700;font-size:36px;color:#f8eedd">{s["pregunta"]}</div>' if s.get("pregunta") else ""
        cita=f'<div style="font-family:Fra;font-style:italic;color:#f4c46a;font-size:34px;margin-top:26px">{s["cita"]}</div>' if s.get("cita") else ""
        body=f'''<div class="pad">
         <div class="over">{s["n"]} · {s["paso"]}</div>
         <div style="font-family:Fra;font-weight:700;font-size:72px;color:#f8eedd;margin-top:6px">{s["verbo"]}</div>
         <div class="rule"></div>
         <div style="font-family:Fra;font-size:{s["size"]}px;line-height:1.5;color:#f3ead7;margin-top:8px">{s["cuerpo"]}</div>
         {cita}{preg}
         <div class="foot"><span>Lectio Divina · Jueves I de Adviento</span><b>{s["n"]}/5</b></div></div>'''
    return base+f'<div class="st">{dots}{body}</div>'

specs=[]
for i,s in enumerate(SLIDES,1):
    name=f"lectio_{i:02d}"
    open(os.path.join(HERE,name+".html"),"w").write(slide_html(s))
    specs.append(name)
json.dump(specs,open(os.path.join(HERE,"specs.json"),"w"))
print("slides:",len(specs))
