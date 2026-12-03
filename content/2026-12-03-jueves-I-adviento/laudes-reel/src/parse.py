#!/usr/bin/env python3
import re, json, os
HERE=os.path.dirname(os.path.abspath(__file__))
L=open(os.path.join(HERE,"..","_laudes_jue.txt"),encoding="utf-8").read()
def cut(a,b):
    i=L.find(a); j=L.find(b,i+len(a)) if b else len(L)
    return L[i:j].strip() if i>=0 else ""
seg=[
 ("apertura","V. Señor abre mis labios","Ant. Al Rey que viene"),
 ("invitatorio","Ant. Al Rey que viene","Himno:"),
 ("himno","Himno:","SALMODIA"),
 ("sal1","Ant 1.","Ant 2."),
 ("sal2","Ant 2.","Ant 3."),
 ("sal3","Ant 3.","LECTURA BREVE"),
 ("lectura","LECTURA BREVE","RESPONSORIO BREVE"),
 ("responsorio","RESPONSORIO BREVE","CÁNTICO EVANGÉLICO"),
 ("benedictus","CÁNTICO EVANGÉLICO","PRECES"),
 ("preces","PRECES","Padre nuestro"),
 ("oracion","ORACION","CONCLUSIÓN"),
 ("conclusion","CONCLUSIÓN",None),
]
def limpia(t):
    t=re.sub(r"\([^)]*\)"," ",t)
    t=re.sub(r"\bV\.\s*|\bR\.\s*"," ",t)
    t=re.sub(r"\bAnt\s*\d*\.\s*","Antífona: ",t)
    t=re.sub(r"\b([A-ZÁÉÍÓÚÑ]{2,}(?:\s+[A-ZÁÉÍÓÚÑ0-9,]{1,}){1,8})\b"," ",t)
    t=re.sub(r"\b(Tb|Gn|Lc|Sal|Flp|Rom|Is|Jr|Ez|Dt|Ex)\s*\d+[,\s0-9.-]*"," ",t)
    t=re.sub(r"Himno:\.?","Himno.",t)
    t=re.sub(r"(Salmo \d+)\s*-\.?",r"\1.",t); t=re.sub(r"\s+-\s+"," ",t)
    t=re.sub(r"\.{2,}",".",t)
    t=re.sub(r"\s+([,.;:»])",r"\1",t); t=re.sub(r"\s+"," ",t).strip()
    t=re.sub(r"^(PRECES|ORACION|ORACIÓN|CONCLUSIÓN)\s+","",t)
    return t
blocks={k:limpia(cut(a,b)) for k,a,b in seg}
blocks["padre"]="Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén."
blocks["saludo"]="Bienvenido a Tu Oración Diaria. Hoy, jueves de la primera semana de Adviento, rezamos juntos los Laudes, la oración de la mañana de la Iglesia. Antes de empezar, deja en los comentarios tu intención: por quién o por qué rezas hoy. Y reza también por las intenciones de los demás, para que la fuerza de toda esta comunidad lleve nuestras oraciones ante Dios. Comencemos."
blocks["despedida"]="Hemos terminado los Laudes. Gracias por rezar con Tu Oración Diaria, y por llevar en tu oración las intenciones de todos. Suscríbete y comparte. Que empieces el día de la mano de Dios; hasta mañana."
json.dump(blocks,open(os.path.join(HERE,"blocks.json"),"w"),ensure_ascii=False,indent=1)
for k in ["apertura","invitatorio","himno","sal1","sal2","sal3","lectura","responsorio","benedictus","preces","oracion","conclusion"]:
    print(f"\n== {k} ({len(blocks[k])}c) ==\n{blocks[k][:320]}")
