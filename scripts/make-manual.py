"""Genera el manual profesional en PDF (Windows y Android) a partir de los capítulos de la app y las capturas reales."""
import asyncio, base64, io, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from playwright.async_api import async_playwright

VER = sys.argv[1] if len(sys.argv) > 1 else '6.5'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'build', 'Manual-Armonia.pdf')
SH = os.path.join(ROOT, 'shots', 'man') + '/'
FONTS = os.path.join(ROOT, 'app', 'src', 'fonts') + '/'

def img(name, w):
    im = Image.open(SH + name + '.png').convert('RGB')
    im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

def font(f):
    return 'data:font/woff2;base64,' + base64.b64encode(open(FONTS + f, 'rb').read()).decode()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page()
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        chapters = await pg.evaluate("Help.chapters.map(c => [c[0], c[1], c[2]])")
        IM = {
            'inicio': [('win-componer', 'Componer en Windows', 0), ('phone-componer', 'Componer en Android', 1), ('phone-tablatura-tab', 'Tablatura en Android', 1), ('phone-quintas', 'Quintas en Android', 1)],
            'basico': [('win-escalas', 'Windows: secciones a la izquierda, ajustes arriba a la derecha', 0), ('phone-escalas', 'Android: secciones en la barra inferior', 1)],
            'componer': [('win-componer', 'Componer: canción, estructura, compases con letra y paleta de acordes', 0), ('win-componer-tab', 'Tablatura de toda la canción: melodía encima, acordes con su diagrama y letra', 0), ('phone-componer', 'Componer en Android', 1), ('phone-componer-tab', 'Tablatura de la canción en Android', 1)],
            'tablatura': [('win-tablatura', 'Editor de frases y licks: mástil con la escala, rejilla, figuras y técnicas', 0), ('win-tablatura-tab', 'Tablatura con técnicas y acordes de fondo debajo', 0), ('win-progpicker', 'Elegir una progresión de la app', 0), ('phone-tablatura', 'Android', 1), ('phone-tablatura-tab', 'Android: tablatura', 1)],
            'arpegios': [('win-arpegios', 'Editor de arpegios: voces × pasos, acentos y pinzas, sobre tus acordes', 0), ('phone-arpegios', 'Android', 1)],
            'rasgueos': [('win-rasgueos', 'Editor de rasgueos con la biblioteca de 20 rasgueos', 0), ('phone-rasgueos', 'Android', 1)],
            'escalas': [('win-escalas', 'Escalas en el mástil', 0), ('phone-escalas', 'Android', 1)],
            'progresiones': [('win-progresiones', 'Progresiones por estilo y nivel de dificultad', 0), ('phone-progresiones', 'Android', 1)],
            'prestados': [('win-prestados', 'Acordes prestados', 0), ('phone-prestados', 'Android', 1)],
            'quintas': [('win-quintas', 'Círculo de quintas', 0), ('phone-quintas', 'Android', 1)],
            'afinador': [('win-afinador', 'Afinador', 0), ('phone-afinador', 'Android', 1)],
            'estudio': [('win-estudio', 'Estudio', 0), ('phone-estudio', 'Android', 1)],
            'compartir': [('win-compartir', 'Compartir una canción', 0)],
        }
        cache = {}
        def I(n, ph):
            k = (n, ph)
            if k not in cache: cache[k] = img(n, 520 if ph else 1500)
            return cache[k]
        body = []
        # portada
        body.append(f'''<section class="cover"><div class="glow g1"></div><div class="glow g2"></div>
          <div class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M5 19c2-6 4-12 7-14 3 2 5 8 7 14"/><path d="M8 13h8"/><circle cx="12" cy="5" r="1.4" fill="#fff"/></svg></div>
          <div class="ct">Armonía</div><div class="cs">Manual de usuario</div>
          <div class="cv">Versión {VER} · Windows · Android (móvil y tablet)</div>
          <div class="cshots"><img class="cw" src="{I('win-componer',0)}"><img class="cp" src="{I('phone-tablatura-tab',1)}"></div>
          <div class="cf">Escalas · Progresiones · Prestados · Quintas · Afinador · Componer · Tablatura · Arpegios · Rasgueos · Estudio</div></section>''')
        # índice
        toc = ''.join(f'<li><span class="n">{i+1:02d}</span>{c[1]}</li>' for i, c in enumerate(chapters))
        body.append(f'<section class="toc"><h1>Contenido</h1><ol>{toc}</ol><div class="note">Este manual también está dentro de la app: pulsa <b>? Ayuda</b> (o F1 en Windows) y se abre el capítulo de la pantalla en la que estés.</div></section>')
        for i, (cid, title, html) in enumerate(chapters):
            figs = IM.get(cid, [])
            wide = ''.join(f'<figure class="wide"><img src="{I(n,0)}"><figcaption>{cap}</figcaption></figure>' for n, cap, ph in figs if not ph)
            phones = [f for f in figs if f[2]]
            ph = ('<div class="phones">' + ''.join(f'<figure class="ph"><img src="{I(n,1)}"><figcaption>{cap}</figcaption></figure>' for n, cap, _ in phones) + '</div>') if phones else ''
            body.append(f'<section class="ch"><div class="band"><span class="num">{i+1:02d}</span><h1>{title}</h1></div><div class="txt">{html}</div>{wide}{ph}</section>')
        css = f'''
@font-face {{ font-family: Outfit; src: url({font('outfit-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }}
@font-face {{ font-family: Inter; src: url({font('inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }}
@page {{ size: A4; margin: 16mm 15mm 18mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: Inter, sans-serif; color: #1b1f33; font-size: 10.6pt; line-height: 1.55; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
h1, h4, .ct, .cs {{ font-family: Outfit, sans-serif; }}
section {{ break-after: page; }}
.cover {{ position: relative; height: 263mm; margin: -16mm -15mm 0; padding: 30mm 20mm; background: linear-gradient(160deg, #070b18, #12183a 55%, #2a0f3c); color: #fff; overflow: hidden; }}
.glow {{ position: absolute; border-radius: 50%; filter: blur(40px); opacity: .55; }}
.g1 {{ width: 120mm; height: 120mm; background: #3ee6ff; left: -30mm; top: -30mm; opacity: .25; }}
.g2 {{ width: 140mm; height: 140mm; background: #ff4fd8; right: -50mm; bottom: -40mm; opacity: .22; }}
.logo {{ width: 24mm; height: 24mm; border-radius: 7mm; display: grid; place-items: center; background: radial-gradient(circle at 30% 25%, #5ff0ff, #6b5cff 45%, #c03fd8); position: relative; }}
.logo svg {{ width: 15mm; height: 15mm; }}
.ct {{ font-size: 58pt; font-weight: 800; letter-spacing: -1.5pt; margin-top: 10mm; position: relative; }}
.cs {{ font-size: 24pt; font-weight: 400; color: #b9c4ff; position: relative; }}
.cv {{ margin-top: 6mm; font-size: 11pt; color: #9aa3c7; position: relative; }}
.cshots {{ position: relative; margin-top: 14mm; height: 110mm; }}
.cw {{ position: absolute; left: 0; top: 0; width: 145mm; border-radius: 4mm; box-shadow: 0 10mm 25mm rgba(0,0,0,.6); border: 1px solid rgba(255,255,255,.15); }}
.cp {{ position: absolute; right: 0; top: 8mm; width: 42mm; border-radius: 5mm; box-shadow: 0 10mm 25mm rgba(0,0,0,.6); border: 1px solid rgba(255,255,255,.2); }}
.cf {{ position: absolute; left: 20mm; right: 20mm; bottom: 18mm; font-size: 9.5pt; color: #8f99c4; border-top: 1px solid rgba(255,255,255,.15); padding-top: 5mm; }}
.toc h1 {{ font-size: 30pt; margin: 4mm 0 8mm; }}
.toc ol {{ list-style: none; padding: 0; columns: 2; column-gap: 12mm; }}
.toc li {{ padding: 3mm 0; border-bottom: 1px solid #e3e6f2; font-size: 11.5pt; break-inside: avoid; }}
.toc .n {{ display: inline-block; width: 11mm; font-family: Outfit; font-weight: 800; color: #6b5cff; }}
.note {{ margin-top: 10mm; padding: 5mm 6mm; border-radius: 4mm; background: #f1f3fb; border-left: 4px solid #3ee6ff; }}
.band {{ display: flex; align-items: center; gap: 5mm; padding: 5mm 7mm; margin-bottom: 6mm; border-radius: 4mm; background: linear-gradient(120deg, #0b1230, #2a1c63 60%, #5a1f6b); color: #fff; }}
.band h1 {{ margin: 0; font-size: 21pt; font-weight: 750; letter-spacing: -.3pt; }}
.num {{ font-family: Outfit; font-size: 26pt; font-weight: 800; color: #3ee6ff; }}
.txt h4 {{ font-size: 13pt; margin: 6mm 0 2mm; color: #2a1c63; break-after: avoid; }}
.txt ul, .txt ol {{ padding-left: 6mm; }}
.txt li {{ margin: 1.2mm 0; }}
.txt table {{ border-collapse: collapse; width: 100%; margin: 3mm 0; font-size: 9.6pt; break-inside: auto; }}
.txt th, .txt td {{ border: 1px solid #d5d9ea; padding: 1.8mm 2.5mm; text-align: left; vertical-align: top; }}
.txt th {{ background: #eef0fa; }}
.txt tr {{ break-inside: avoid; }}
kbd {{ font-family: Outfit; font-size: 8.5pt; border: 1px solid #b9bfd8; border-bottom-width: 2px; border-radius: 1.2mm; padding: 0 1.5mm; background: #fff; }}
code {{ background: #eef0fa; padding: 0 1.4mm; border-radius: 1mm; font-size: 9.4pt; }}
.tip {{ background: linear-gradient(120deg, #e9fbff, #f3eeff); border: 1px solid #b8ecf7; padding: 3mm 4.5mm; border-radius: 3mm; }}
dt {{ font-weight: 700; margin-top: 3mm; }} dd {{ margin: 0 0 1mm; }}
ol.steps {{ counter-reset: s; list-style: none; padding: 0; }}
ol.steps li {{ counter-increment: s; position: relative; padding: 3mm 3mm 3mm 13mm; margin: 2.5mm 0; background: #f6f7fc; border-radius: 3mm; break-inside: avoid; }}
ol.steps li::before {{ content: counter(s); position: absolute; left: 3.5mm; top: 3mm; width: 7mm; height: 7mm; border-radius: 50%; background: linear-gradient(135deg, #3ee6ff, #8b6cff); color: #fff; font-family: Outfit; font-weight: 800; display: grid; place-items: center; font-size: 10pt; }}
figure {{ margin: 5mm 0; break-inside: avoid; }}
figure img {{ width: 100%; border-radius: 2.5mm; border: 1px solid #cfd4e6; box-shadow: 0 2mm 6mm rgba(20,25,60,.18); }}
figcaption {{ font-size: 8.8pt; color: #5d6485; margin-top: 1.5mm; }}
.phones {{ display: flex; gap: 6mm; justify-content: center; break-inside: avoid; }}
.ph {{ width: 48mm; margin: 3mm 0; }}
.ph img {{ border-radius: 4mm; }}
'''
        html = f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Manual de Armonía {VER}</title><style>{css}</style></head><body>{"".join(body)}</body></html>'
        open(os.path.join(ROOT, 'build', 'manual.html'), 'w').write(html)
        doc = await b.new_page()
        await doc.set_content(html, wait_until='load'); await doc.wait_for_timeout(800)
        foot = '<div style="font-family:Arial;font-size:8px;color:#8890b0;width:100%;padding:0 15mm;display:flex;justify-content:space-between"><span>Armonía ' + VER + ' · Manual de usuario</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
        await doc.pdf(path=OUT, format='A4', print_background=True, display_header_footer=True, header_template='<span></span>', footer_template=foot, margin={'top': '16mm', 'bottom': '18mm', 'left': '15mm', 'right': '15mm'})
        print('PDF:', OUT)
        await b.close()
asyncio.run(main())
