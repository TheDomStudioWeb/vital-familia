# Arma img/iconos.woff2: íconos Phosphor (MIT) en dos tonos, sobre los mismos caracteres que usa la app
import re,sys,os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.colorLib.builder import buildCOLR,buildCPAL
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
A='/tmp/ic/package/assets/duotone/%s-duotone.svg'
M='''✓ check|💪 barbell|⌚ watch|🏁 flag-checkered|🎯 target|🌾 grains|⚠ warning|🌱 plant|🩸 drop-half|👪 users-three|✨ sparkle|🔥 fire|🏋 barbell|🏋️‍♀️ barbell|🔓 lock-open|🍞 bread|🏃 person-simple-run|❤ heart|🏅 medal|🎉 confetti|👟 sneaker-move|📣 megaphone|👉 hand-pointing|🪑 chair|✕ x|🥗 bowl-food|⏱ timer|⛰ mountains|🦩 person-simple-tai-chi|🍎 orange|📋 clipboard-text|🥛 pint-glass|🗑 trash|💚 heart|⏸ pause|💡 lightbulb|🌿 leaf|📸 camera|📍 map-pin|📱 device-mobile|⚡ lightning|🥬 plant|🧀 cheese|🛒 shopping-cart|✎ pencil-simple|🧘 person-simple-tai-chi|🤸 person-arms-spread|🫒 drop|🐟 fish|✍ pencil-line|🎥 video-camera|🛠 wrench|★ star|⬆ arrow-fat-up|🕒 clock|🦵 sneaker|☯ yin-yang|🎗 infinity|📏 ruler|🥩 cooking-pot|🚶 person-simple-walk|🚶‍♂️ person-simple-walk|🚶‍♀️ person-simple-walk|🧗 person-simple-hike|🧗‍♀️ person-simple-hike|🌎 globe-hemisphere-west|🌐 globe|📷 camera|💾 floppy-disk|🧂 pepper|🤰 baby|🚫 prohibit|🗣 microphone|📅 calendar-check|🏆 trophy|📈 chart-line-up|⭐ star|💧 drop|🌙 moon|📲 device-mobile-camera|🤝 handshake|🫁 wind|🧱 wall|🏠 house|🏊 person-simple-swim|⚽ soccer-ball|🥊 boxing-glove|✅ check-circle|🔧 wrench|🌀 spiral|🕊 bird|🧻 cylinder|🦶 footprints|🌬 wind|🧍 person-simple|🚪 door-open|⚙ gear-six|🍽 fork-knife|🥕 carrot|🚴 person-simple-bike|🚲 bicycle|🏐 volleyball|🏀 basketball|🎾 tennis-ball|🏑 hockey|🏉 football|💃 music-notes|🕺 music-notes|🥾 boot|🌳 tree|🎁 gift|⛔ minus-circle|📬 mailbox|📭 tray|⏳ hourglass-medium|📧 envelope-simple|🍑 person-simple|🐚 spiral|🛏 bed|🔺 triangle|🛶 boat|🤲 hands-praying|☁ cloud|🐎 horse|🙆 person-arms-spread|🙆‍♂️ person-arms-spread|🐈 cat|🔄 arrows-clockwise|🙇 person-simple-tai-chi|🪜 ladder|🦿 sneaker|🌉 bridge|🌁 bridge|🙌 hands-clapping|💥 lightning|🚣 boat|🪲 bug-beetle|🐕 dog|📐 ruler|🙋 person-arms-spread|🤾 person-simple-throw|👣 footprints|🩰 sneaker|🧎 person-simple-tai-chi|🧎‍♂️ person-simple-tai-chi|🙏 hands-praying|🫀 heartbeat|🧭 compass|♥ heart|📘 book-open|✗ x|👍 thumbs-up'''
pares=[l.rsplit(' ',1) for l in M.split('|')]
falta=[n for _,n in pares if not os.path.exists(A%n)];print('faltan',falta)
if falta:sys.exit(1)
U=1024;K=U/256*1.12;orden=['.notdef','vs','zwj','fem','masc'];gl={};met={n:(0,0) for n in orden};col={};cm={0xFE0F:'vs',0x200D:'zwj',0x2640:'fem',0x2642:'masc'};lig=[]
def dib(ds):
    p=TTGlyphPen(None);q=TransformPen(Cu2QuPen(p,1.0,reverse_direction=True),(K,0,0,-K,-20,U-84))
    for d in ds:parse_path(d,q)
    return p.glyph()
for n in orden:gl[n]=TTGlyphPen(None).glyph()
for n in sorted({n for _,n in pares}):
    plano=n in('x','check');s=open((A%n).replace('duotone','bold') if plano else A%n).read();P=re.findall(r'<path ([^>]*)/?>',s);d=lambda a:re.search(r'\bd="([^"]+)"',a)[1];t=[d(a) for a in P if 'opacity' in a];l=[d(a) for a in P if 'opacity' not in a]
    g='i_'+n.replace('-','_');capas=[]
    if t:gl[g+'.a']=dib(t);orden.append(g+'.a');capas.append((g+'.a',0))
    gl[g+'.b']=dib(l);orden.append(g+'.b');capas.append((g+'.b',0xFFFF))
    gl[g]=dib(l);orden.append(g);col[g]=capas
    for x in(g,g+'.a',g+'.b'):met[x]=(1106,0)
for e,n in pares:
    g='i_'+n.replace('-','_');c=[ord(x) for x in e if x!='\ufe0f']
    if len(c)==1:cm[c[0]]=g
usados=set(cm)
for e,n in pares:
    c=[ord(x) for x in e if x!='\ufe0f']
    if len(c)>1:
        for x in c:
            if x not in cm:
                raise_=f'u{x:x}';orden.append(raise_);gl[raise_]=TTGlyphPen(None).glyph();met[raise_]=(0,0);cm[x]=raise_
        g='i_'+n.replace('-','_');lig.append(([cm[c[0]],'vs']+[cm[x] for x in c[1:]],g));lig.append(([cm[x] for x in c],g))
fb=FontBuilder(U,isTTF=True);fb.setupGlyphOrder(orden);fb.setupCharacterMap(cm);fb.setupGlyf(gl);fb.setupHorizontalMetrics(met);fb.setupHorizontalHeader(ascent=900,descent=-140);fb.setupNameTable(dict(familyName='Vital Iconos',styleName='Regular',copyright='Iconos: Phosphor Icons (MIT)'));fb.setupOS2(sTypoAscender=900,sTypoDescender=-140,usWinAscent=900,usWinDescent=140);fb.setupPost()
fb.font['COLR']=buildCOLR(col,version=0);fb.font['CPAL']=buildCPAL([[(1,.5,.42,.62)]])
r='\n'.join(f"sub {' '.join(a)} by {b};" for a,b in lig)
addOpenTypeFeaturesFromString(fb.font,"feature ccmp { lookup L { lookupflag 0; %s } L; lookup V { %s } V; } ccmp;"%(r,''))if 0 else addOpenTypeFeaturesFromString(fb.font,"feature ccmp { %s } ccmp;"%r)
fb.font.flavor='woff2';out=sys.argv[1];fb.save(out);print(out,os.path.getsize(out),len(cm))
solo=[c for c in cm if c not in(0x1F468,0x1F469,0x1F467)]
open('/tmp/ic/rango.txt','w').write(','.join(f'U+{c:X}' for c in sorted(cm)))
