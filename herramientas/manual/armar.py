#!/usr/bin/env python3
"""Arma public/manual-vital.pdf desde manual.txt y las capturas. Uso: ver LEEME.md"""
import re,json,html,os,subprocess,sys
AQ=os.path.dirname(os.path.abspath(__file__));CAP=os.environ.get('SALIDA',os.path.join(AQ,'capturas'));PUB=os.path.join(AQ,'../../public')
SAL=sys.argv[1] if len(sys.argv)>1 else os.path.join(PUB,'manual-vital.pdf')
def t(s):
    s=html.escape(s,quote=False);s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);return re.sub(r'\((\d)\)',r'<i class="n">\1</i>',s)
out=[];cap=None;idx=[]
def cerrar():
    global cap
    if cap:
        n,tit,cu=cap;m=json.load(open(f'{CAP}/{n}.json'));pas=sum(x.startswith('<li') for x in cu)
        if m and len(m)!=pas: print('OJO',n,'marcas',len(m),'pasos',pas)
        dots=''.join(f'<i class="n" style="left:{max(9,x[0]-7)/390*100:.2f}%;top:{min(806,max(14,x[1]))/820*100:.2f}%">{i+1}</i>' for i,x in enumerate(m) if x)
        h=''.join(cu);h=re.sub(r'((?:<li.*?</li>)+)',r'<ol>\1</ol>',h);h=re.sub(r'((?:<tr>.*?</tr>)+)',r'<table>\1</table>',h)
        out.append(f'<div class="cap"><div class="tel"><img src="file://{CAP}/{n}.jpg">{dots}</div><div class="tx"><h3>{t(tit)}</h3>{h}</div></div>');cap=None
lista=[]
def emitir(x,tipo=None):
    (cap[2] if cap else out).append(x)
for l in open(f'{AQ}/manual.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    if l.startswith('# '): cerrar();k=len(idx);idx.append(l[2:]);out.append(f'<h1 id="c{k}">{t(l[2:])}</h1>')
    elif l.startswith('## '): cerrar();out.append(f'<h2>{t(l[3:])}</h2>')
    elif l[0]=='@': cerrar();n,tit=l[1:].split(' ',1);cap=(n,tit,[])
    elif l[0]=='>' : emitir(f'<p class="nota">{t(l[2:])}</p>')
    elif l[0]=='?': out.append(f'<p class="preg">{t(l[2:])}</p>')
    elif l[0]=='|': a,b=[x.strip() for x in l.strip('|').split('|')];emitir(f'<tr><th>{t(a)}</th><td>{t(b)}</td></tr>')
    elif l[:2]=='- ': emitir(f'<dd>{t(l[2:])}</dd>')
    elif re.match(r'\d\. ',l): emitir(f'<li value="{l[0]}"><i class="n">{l[0]}</i>{t(l[3:])}</li>')
    elif l=='!contacto': cerrar();out.append('<div class="contacto"><b>¿Dudas o algo no funciona?</b><br>Escribinos y te ayudamos.<br><br><b>The DOM Studio Web</b><br>WhatsApp 261-3431216<br>thedomstudioweb@gmail.com<br>thedomstudioweb.github.io</div>')
    else: emitir(f'<p>{t(l)}</p>')
cerrar();cu='\n'.join(out)
cu=re.sub(r'((?:<li value.*?</li>\n?)+)(?![^<]*</ol>)',lambda m:f'<ol>{m[1]}</ol>' ,cu) if False else cu
cu=re.sub(r'(?:(?<=\n)|^)((?:<li .*?</li>\n?)+)',r'<ol>\1</ol>\n',cu);cu=re.sub(r'(?:(?<=\n)|^)((?:<tr>.*?</tr>\n?)+)',r'<table>\1</table>\n',cu);cu=re.sub(r'((?:<dd>.*?</dd>\n?)+)',r'<dl>\1</dl>\n',cu)
ind=''.join(f'<a href="#c{i}">{t(x)}</a>' for i,x in enumerate(idx))
css='''@page{size:A4;margin:15mm 16mm 17mm;@bottom-left{content:"Vital: Salud y Movimiento. Manual de uso. Desarrollado por The DOM Studio Web. WhatsApp 261-3431216";font:7pt Inter;color:#7a6272}@bottom-right{content:counter(page) " / " counter(pages);font:600 7.5pt Inter;color:#3a1f38}}
@page tapa{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact}body{margin:0;font:10.3pt/1.5 Inter;color:#2b1a2b}b{font-weight:650}
.tapa{page:tapa;width:210mm;height:296.5mm;background:linear-gradient(#3b2342,#7b4052 42%,#1a0f20 82%);color:#fff;position:relative;overflow:hidden;break-after:page}
.tapa img.a{position:absolute;left:-22mm;width:254mm;top:82mm}.tapa .f{position:absolute;inset:170mm 0 0;background:linear-gradient(transparent,#160c1b 45%)}
.tapa .t{position:absolute;left:20mm;top:26mm;right:20mm}.tapa .t b{display:block;font:300 74pt/1 "Inter Display",Inter;letter-spacing:-3pt}.tapa .t span{font:400 19pt Inter;color:#ffdccb}
.tapa .b{position:absolute;left:20mm;right:20mm;bottom:20mm}.tapa .b h6{font:500 25pt Inter;margin:0 0 3mm}.tapa .b p{margin:0 0 9mm;font-size:12pt;color:#f0dbe2;max-width:110mm}.tapa .b small{font-size:9pt;color:#dcc3cf}
h1{font:500 22pt/1.2 "Inter Display",Inter;letter-spacing:-.4pt;color:#3a1f38;margin:0 0 5mm;padding-bottom:3mm;border-bottom:1.6pt solid #f08b75;break-before:page;break-after:avoid}
h2{font:600 13pt/1.3 Inter;color:#a8432f;margin:6mm 0 2mm;break-after:avoid}h3{font:600 12.5pt/1.3 Inter;color:#3a1f38;margin:0 0 2.5mm}p{margin:0 0 2.6mm}
.indice{break-before:auto}.indice a{display:block;color:#3a1f38;text-decoration:none;padding:2.3mm 0;border-bottom:.5pt solid #ecdcdf;font-size:11.5pt}
ol{list-style:none;margin:0 0 3mm;padding:0}li{position:relative;padding-left:8.4mm;margin-bottom:2.2mm;break-inside:avoid}li>.n:first-child{position:absolute;left:0;top:.2mm}
.n{display:inline-flex;align-items:center;justify-content:center;width:5.2mm;height:5.2mm;border-radius:50%;background:#c9452d;color:#fff;font:700 8.3pt/1 Inter;font-style:normal;vertical-align:middle}
dl{margin:0 0 3mm}dd{margin:0 0 1.6mm;padding-left:5mm;position:relative;break-inside:avoid}dd:before{content:"";position:absolute;left:.5mm;top:2.1mm;width:1.7mm;height:1.7mm;border-radius:50%;background:#f08b75}
.nota{background:#fbefeb;border-radius:3mm;padding:3mm 4mm;margin:2.5mm 0 3mm;font-size:9.8pt;break-inside:avoid}
.preg{font-weight:650;color:#3a1f38;margin:4mm 0 .6mm;break-after:avoid}.preg+p{break-inside:avoid}
table{border-collapse:collapse;width:100%;margin:1mm 0 3mm;break-inside:avoid}th,td{text-align:left;vertical-align:top;padding:1.6mm 2mm 1.6mm 0;border-bottom:.5pt solid #ecdcdf;font-size:9.8pt}th{width:28mm;font-weight:650;color:#a8432f}
.cap{display:flex;gap:9mm;margin:0 0 7mm;break-inside:avoid}.tel{position:relative;flex:none;width:53mm;height:111.4mm}.tel img{width:100%;height:100%;border-radius:5mm;display:block}
.tel .n{position:absolute;transform:translate(-50%,-50%);border:.45mm solid #fff;width:5.6mm;height:5.6mm}.tx{flex:1;padding-top:1mm}
.contacto{margin-top:10mm;background:linear-gradient(135deg,#3b2342,#8a4653);color:#fff;border-radius:6mm;padding:9mm;line-height:1.6;break-inside:avoid}'''
doc=f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><title>Vital: Salud y Movimiento. Manual de uso</title><style>{css}</style>
<div class="tapa"><div class="t"><b>Vital</b><span>Salud y Movimiento</span></div><img class="a" src="file://{os.path.realpath(PUB)}/img/aconcagua.webp"><div class="f"></div><div class="b"><h6>Manual de uso</h6><p>Todo lo que necesitás saber para usar la app, paso a paso y sin vueltas.</p><small>Desarrollado por The DOM Studio Web. WhatsApp 261-3431216. thedomstudioweb@gmail.com</small></div></div>
<h1 style="break-before:auto">Qué vas a encontrar</h1><div class="indice">{ind}</div>{cu}</html>'''
tmp='/tmp/manual-vital.html';open(tmp,'w',encoding='utf8').write(doc)
js="const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://%s');await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.pdf({path:'%s',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await b.close()})()"%(tmp,SAL)
subprocess.run(['node','-e',js],check=True);print(SAL,round(os.path.getsize(SAL)/1e6,1),'MB')
