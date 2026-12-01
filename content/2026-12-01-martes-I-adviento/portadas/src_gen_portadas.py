#!/usr/bin/env python3
"""Genera las portadas (miniaturas) de los 4 vídeos. HTML -> PNG (Playwright)."""
import base64, os, json
HERE=os.path.dirname(os.path.abspath(__file__))
FONTS=os.path.join(HERE,"..","remotion-adviento","public","adviento","fonts")
IMGS="/home/user/djlopo/assets/images"
def b64(p): return base64.b64encode(open(p,"rb").read()).decode()
FRA=b64(os.path.join(FONTS,"f3.woff2")); NUN=b64(os.path.join(FONTS,"f7.woff2"))
LOGO=b64(os.path.join(FONTS,"..","logo.png"))

# cada portada: (nombre, w, h, imagen, overline, titulo(html), accent, pos)
COVERS=[
 ("portada-laudes",1920,1080,"laudes_vela_biblia.jpg","Tu Oración Diaria",
  "LAUDES","Oración de la mañana · martes I de Adviento","bl"),
 ("portada-rosario",1920,1080,"rosario_dolorosa_bokeh.jpg","Santo Rosario",
  "Misterios<br>Dolorosos","Reza conmigo · martes","bl"),
 ("portada-evangelio",1920,1080,"evangelio_jesus_gozo.jpg","Evangelio de hoy",
  "«Dichosos<br>los ojos»","San Lucas 10, 21-24","bl"),
 ("portada-short",1080,1920,"evangelio_jesus_gozo_vertical.jpg","Evangelio de hoy",
  "«Dichosos<br>los ojos<br>que ven»","San Lucas 10","cc"),
]

def html(w,h,img,over,tit,acc,pos):
    big = 190 if w>h else 150
    scrim = ("linear-gradient(180deg, rgba(16,10,43,.55) 0%, rgba(16,10,43,0) 38%, rgba(16,10,43,.4) 62%, rgba(16,10,43,.93) 100%)"
             if pos=="cc" else
             "linear-gradient(90deg, rgba(16,10,43,.9) 0%, rgba(16,10,43,.5) 42%, rgba(16,10,43,.05) 70%), linear-gradient(0deg, rgba(16,10,43,.85) 0%, rgba(16,10,43,0) 40%)")
    align = "center" if pos=="cc" else "left"
    block = ("position:absolute;left:0;right:0;bottom:16%;text-align:center;padding:0 7%;" if pos=="cc"
             else "position:absolute;left:6%;bottom:9%;max-width:70%;text-align:left;")
    IMGB=b64(os.path.join(IMGS,img))
    return f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Fra;src:url(data:font/woff2;base64,{FRA}) format('woff2')}}
@font-face{{font-family:Nun;src:url(data:font/woff2;base64,{NUN}) format('woff2')}}
*{{margin:0;box-sizing:border-box}}
.st{{position:relative;width:{w}px;height:{h}px;overflow:hidden;background:#160f2b}}
.bg{{position:absolute;width:100%;height:100%;object-fit:cover}}
.sc{{position:absolute;inset:0;background:{scrim}}}
.blk{{{block}}}
.ov{{font-family:Nun;font-weight:800;letter-spacing:.26em;text-transform:uppercase;color:#f4c46a;font-size:{int(big*0.2)}px;margin-bottom:{int(big*0.12)}px}}
.ti{{font-family:Fra;font-weight:700;color:#f8eedd;font-size:{big}px;line-height:1.02;text-shadow:0 8px 40px rgba(0,0,0,.6)}}
.ac{{font-family:Fra;font-style:italic;color:#f4c46a;font-size:{int(big*0.26)}px;margin-top:{int(big*0.14)}px}}
.br{{position:absolute;{'bottom:5%;left:0;right:0;justify-content:center' if pos=='cc' else 'top:6%;right:6%'};display:flex;align-items:center;gap:16px}}
.br img{{width:{int(big*0.42)}px;height:{int(big*0.42)}px;border-radius:50%}}
.br span{{font-family:Nun;font-weight:900;color:rgba(248,238,221,.9);font-size:{int(big*0.17)}px}}
</style><div class="st">
 <img class="bg" src="data:image/jpeg;base64,{IMGB}">
 <div class="sc"></div>
 <div class="blk"><div class="ov">{over}</div><div class="ti">{tit}</div><div class="ac">{acc}</div></div>
 <div class="br"><img src="data:image/png;base64,{LOGO}"><span>@tuoraciondiariatv</span></div>
</div>'''

specs=[]
for name,w,h,img,over,tit,acc,pos in COVERS:
    open(os.path.join(HERE,name+".html"),"w").write(html(w,h,img,over,tit,acc,pos))
    specs.append({"name":name,"w":w,"h":h})
json.dump(specs,open(os.path.join(HERE,"specs.json"),"w"))
print("htmls:",len(specs))
