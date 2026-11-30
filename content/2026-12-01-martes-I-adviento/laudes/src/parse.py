#!/usr/bin/env python3
import re, json, os
HERE=os.path.dirname(os.path.abspath(__file__))
L=open(os.path.join(HERE,"..","_laudes_oneline.txt"),encoding="utf-8").read()

def cut(a,b):
    i=L.find(a); j=L.find(b,i+len(a)) if b else len(L)
    return L[i:j].strip()

seg=[
 ("apertura","V. Señor abre mis labios","Ant. Al Rey que viene"),
 ("invitatorio","Ant. Al Rey que viene","Himno: UNA CLARA VOZ"),
 ("himno","Himno: UNA CLARA VOZ","SALMODIA"),
 ("sal1","Ant 1.","Ant 2."),
 ("sal2","Ant 2.","Ant 3."),
 ("sal3","Ant 3.","LECTURA BREVE"),
 ("lectura","LECTURA BREVE","RESPONSORIO BREVE"),
 ("responsorio","RESPONSORIO BREVE","CÁNTICO EVANGÉLICO"),
 ("benedictus","CÁNTICO EVANGÉLICO","PRECES"),
 ("preces","PRECES","Padre nuestro..."),
 ("oracion","ORACION","CONCLUSIÓN"),
 ("conclusion","CONCLUSIÓN",None),
]
def limpia(t):
    t=re.sub(r"\([^)]*\)"," ",t)                 # rúbricas entre paréntesis
    t=re.sub(r"\bV\.\s*|\bR\.\s*"," ",t)          # marcas V. R.
    t=re.sub(r"\bAnt\s*\d*\.\s*","Antífona: ",t)  # Ant. -> Antífona:
    # quitar encabezados/títulos en MAYÚSCULAS (3+ palabras seguidas en caps)
    t=re.sub(r"\b([A-ZÁÉÍÓÚÑ]{2,}(?:\s+[A-ZÁÉÍÓÚÑ0-9,]{1,}){1,8})\b"," ",t)
    t=re.sub(r"\b(Tb|Gn|Lc|Sal)\s*\d+[,\s0-9.-]*"," ",t)  # refs bíblicas
    t=re.sub(r"\s+([,.;:»])",r"\1",t); t=re.sub(r"\s+"," ",t).strip()
    return t
blocks={}
for k,a,b in seg:
    x=limpia(cut(a,b))
    x=re.sub(r"^(PRECES|ORACION|ORACIÓN|CONCLUSIÓN)\s+","",x)   # encabezado sobrante
    x=re.sub(r"Himno:\.?","Himno.",x)
    x=re.sub(r"(Salmo \d+)\s*-\.?",r"\1.",x)                      # 'Salmo 23 -.' -> 'Salmo 23.'
    x=re.sub(r"\s+-\s+"," ",x)
    blocks[k]=x.strip()
# saludo + despedida de marca (formato del lunes)
blocks["saludo"]="Bienvenido a Tu Oración Diaria. Hoy, martes de la primera semana de Adviento, rezamos juntos los Laudes, la oración de la mañana de la Iglesia. Deja tu intención en los comentarios. Comencemos."
blocks["despedida"]="Hemos terminado los Laudes. Gracias por rezar con Tu Oración Diaria. Si te ayuda, suscríbete y compártelo. Que empieces el día en manos de Dios; hasta mañana."
# padrenuestro completo (estándar)
blocks["padre"]="Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén."
json.dump(blocks,open(os.path.join(HERE,"blocks.json"),"w"),ensure_ascii=False,indent=1)
for k in ["apertura","invitatorio","himno","sal1","sal2","sal3","lectura","responsorio","benedictus","preces","oracion","conclusion"]:
    print(f"\n===== {k} ({len(blocks[k])}c) =====\n{blocks[k][:400]}")
