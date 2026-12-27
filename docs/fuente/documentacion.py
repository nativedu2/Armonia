#!/usr/bin/env python3
"""Genera docs/Armonia-Documentacion.pdf, la documentación profesional de Armonía.

Uso (desde la raíz del repositorio):
    pip install reportlab pillow
    python3 docs/fuente/documentacion.py [versión]

Fuentes: Poppins (títulos) y Carlito (texto). Si no están instaladas se usa Helvetica.
"""
import os, sys, datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Image, Table,
                                TableStyle, PageBreak, KeepTogether, NextPageTemplate, CondPageBreak)
from reportlab.platypus.tableofcontents import TableOfContents

VER = sys.argv[1] if len(sys.argv) > 1 else '8.8.0'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMG = os.path.join(ROOT, 'docs', 'img')
OUT = os.path.join(ROOT, 'docs', 'Armonia-Documentacion.pdf')

# ── fuentes ──────────────────────────────────────────────────────────────
def font(name, paths):
    for p in paths:
        if os.path.exists(p):
            pdfmetrics.registerFont(TTFont(name, p)); return name
    return None
GF = '/usr/share/fonts/truetype/google-fonts/'; CX = '/usr/share/fonts/truetype/crosextra/'
H = font('Pop', [GF + 'Poppins-Bold.ttf']) or 'Helvetica-Bold'
HR = font('PopR', [GF + 'Poppins-Regular.ttf']) or 'Helvetica'
B = font('Car', [CX + 'Carlito-Regular.ttf']) or 'Helvetica'
BB = font('CarB', [CX + 'Carlito-Bold.ttf']) or 'Helvetica-Bold'
BI = font('CarI', [CX + 'Carlito-Italic.ttf']) or 'Helvetica-Oblique'
if B == 'Car':
    from reportlab.pdfbase.pdfmetrics import registerFontFamily
    registerFontFamily('Car', normal='Car', bold='CarB', italic='CarI', boldItalic='CarB')
MONO = font('Mono', ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf']) or 'Courier'

# ── colores (los de la app) ──────────────────────────────────────────────
INK = colors.HexColor('#1b1630'); MUTED = colors.HexColor('#5d5878'); VIOLET = colors.HexColor('#7b5cff')
PINK = colors.HexColor('#e2479f'); CYAN = colors.HexColor('#19b4d6'); GOLD = colors.HexColor('#e0a23a')
SOFT = colors.HexColor('#f3f0ff'); LINE = colors.HexColor('#dcd6f5'); NIGHT = colors.HexColor('#100c22')

st = {
    'h1': ParagraphStyle('h1', fontName=H, fontSize=22, leading=28, textColor=INK, spaceBefore=4, spaceAfter=10),
    'h2': ParagraphStyle('h2', fontName=H, fontSize=14, leading=19, textColor=VIOLET, spaceBefore=12, spaceAfter=5, keepWithNext=1),
    'h3': ParagraphStyle('h3', fontName=BB, fontSize=11.5, leading=15, textColor=INK, spaceBefore=8, spaceAfter=3, keepWithNext=1),
    'p': ParagraphStyle('p', fontName=B, fontSize=11, leading=15.5, textColor=INK, spaceAfter=6),
    'lead': ParagraphStyle('lead', fontName=B, fontSize=13, leading=19, textColor=MUTED, spaceAfter=10),
    'li': ParagraphStyle('li', fontName=B, fontSize=11, leading=15, textColor=INK, leftIndent=14, bulletIndent=3, spaceAfter=3),
    'cap': ParagraphStyle('cap', fontName=BI, fontSize=9.5, leading=12, textColor=MUTED, alignment=TA_CENTER, spaceBefore=3, spaceAfter=10),
    'cell': ParagraphStyle('cell', fontName=B, fontSize=10, leading=13, textColor=INK),
    'cellb': ParagraphStyle('cellb', fontName=BB, fontSize=10, leading=13, textColor=INK),
    'code': ParagraphStyle('code', fontName=MONO, fontSize=8.6, leading=11.5, textColor=INK, backColor=SOFT, borderPadding=6, leftIndent=6, rightIndent=6, spaceBefore=4, spaceAfter=10),
    'toc1': ParagraphStyle('toc1', fontName=BB, fontSize=11.5, leading=19, textColor=INK, leftIndent=0),
    'toc2': ParagraphStyle('toc2', fontName=B, fontSize=10.5, leading=15, textColor=MUTED, leftIndent=16),
}

W, Hh = A4; M = 20 * mm; CW = W - 2 * M

class Doc(BaseDocTemplate):
    def afterFlowable(self, f):
        if isinstance(f, Paragraph) and f.style.name in ('h1', 'h2'):
            lvl = 0 if f.style.name == 'h1' else 1
            txt = f.getPlainText(); key = 'k%d' % id(f)
            self.canv.bookmarkPage(key); self.canv.addOutlineEntry(txt, key, level=lvl, closed=lvl > 0)
            self.notify('TOCEntry', (lvl, txt, self.page, key))

def cover(c, d):
    c.saveState()
    c.setFillColor(NIGHT); c.rect(0, 0, W, Hh, stroke=0, fill=1)
    ban = os.path.join(IMG, 'banner.jpg')
    if os.path.exists(ban):
        c.drawImage(ban, 0, Hh * 0.42, W, W * 720 / 1280, preserveAspectRatio=True, mask='auto')
        c.setFillColor(colors.Color(0.063, 0.047, 0.133, alpha=0.55)); c.rect(0, Hh * 0.42, W, W * 720 / 1280, stroke=0, fill=1)
    ic = os.path.join(IMG, 'icon.png')
    if os.path.exists(ic): c.drawImage(ic, M, Hh * 0.42 - 30 * mm, 24 * mm, 24 * mm, mask='auto')
    c.setFillColor(colors.white); c.setFont(H, 40); c.drawString(M, Hh * 0.42 - 48 * mm, 'Armonía')
    c.setFont(HR, 15); c.setFillColor(colors.HexColor('#cfc6ff'))
    c.drawString(M, Hh * 0.42 - 58 * mm, 'Estudio de guitarra para aprender armonía y componer canciones')
    c.setFillColor(PINK); c.rect(M, Hh * 0.42 - 64 * mm, 40 * mm, 1.6 * mm, stroke=0, fill=1)
    c.setFont(H, 13); c.setFillColor(colors.white); c.drawString(M, Hh * 0.42 - 76 * mm, 'Documentación del producto')
    c.setFont(B, 12); c.setFillColor(colors.HexColor('#b9b2d9'))
    c.drawString(M, Hh * 0.42 - 84 * mm, 'Versión %s  ·  Windows 10/11 y Android 6.0+  ·  %s' % (VER, datetime.date.today().strftime('%m/%Y')))
    c.setFont(B, 10); c.drawString(M, 18 * mm, '© 2026 43AYE3  ·  info@43aye3.es  ·  github.com/nativedu2/Armonia')
    c.restoreState()

def page(c, d):
    c.saveState()
    c.setStrokeColor(LINE); c.setLineWidth(0.6); c.line(M, Hh - 14 * mm, W - M, Hh - 14 * mm)
    c.setFont(H, 9); c.setFillColor(VIOLET); c.drawString(M, Hh - 11.5 * mm, 'Armonía')
    c.setFont(B, 9); c.setFillColor(MUTED); c.drawRightString(W - M, Hh - 11.5 * mm, 'Documentación · versión ' + VER)
    c.line(M, 14 * mm, W - M, 14 * mm)
    c.drawString(M, 9.5 * mm, '© 2026 43AYE3'); c.drawRightString(W - M, 9.5 * mm, str(d.page))
    c.restoreState()

def P(t, s='p'): return Paragraph(t, st[s])
def L(items): return [Paragraph(i, st['li'], bulletText='•') for i in items]
def img(name, w=CW, cap=None, phone=False):
    path = os.path.join(IMG, name)
    if not os.path.exists(path): return []
    from PIL import Image as PI
    iw, ih = PI.open(path).size; h = w * ih / iw
    im = Image(path, w, h); im.hAlign = 'CENTER'
    out = [im]
    if cap: out.append(P(cap, 'cap'))
    return [KeepTogether(out)]
def pair(a, b, cap):
    from PIL import Image as PI
    def one(n):
        path = os.path.join(IMG, n); iw, ih = PI.open(path).size; w = CW * 0.48; return Image(path, w, w * ih / iw)
    t = Table([[one(a), one(b)]], colWidths=[CW * 0.5, CW * 0.5])
    t.setStyle(TableStyle([('LEFTPADDING', (0, 0), (-1, -1), 2), ('RIGHTPADDING', (0, 0), (-1, -1), 2), ('ALIGN', (0, 0), (-1, -1), 'CENTER')]))
    return [KeepTogether([t, P(cap, 'cap')])]
def table(rows, widths, head=True):
    data = [[Paragraph(c, st['cellb'] if (head and i == 0) or j == 0 else st['cell']) for j, c in enumerate(r)] for i, r in enumerate(rows)]
    t = Table(data, colWidths=widths, hAlign='LEFT')
    sty = [('GRID', (0, 0), (-1, -1), 0.5, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
           ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5), ('LEFTPADDING', (0, 0), (-1, -1), 6)]
    if head: sty += [('BACKGROUND', (0, 0), (-1, 0), SOFT)]
    t.setStyle(TableStyle(sty)); return t
def box(title, body, color=VIOLET):
    t = Table([[Paragraph('<font name="%s" color="%s">%s</font>' % (BB, color.hexval().replace('0x', '#'), title), st['p'])], [P(body)]], colWidths=[CW])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), SOFT), ('LINEBEFORE', (0, 0), (0, -1), 3, color),
                           ('LEFTPADDING', (0, 0), (-1, -1), 10), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, -1), (-1, -1), 6)]))
    return [Spacer(1, 4), t, Spacer(1, 8)]

# ── contenido ────────────────────────────────────────────────────────────
S = []
S += [NextPageTemplate('body'), PageBreak()]
S += [P('Índice', 'h1')]
toc = TableOfContents(); toc.levelStyles = [st['toc1'], st['toc2']]; toc.dotsMinLevel = 0
S += [toc, PageBreak()]

S += [P('1. Qué es Armonía', 'h1'),
      P('Armonía es una aplicación para guitarristas que quieren <b>entender la armonía</b> —por qué unos acordes suenan bien juntos— y <b>convertirla en canciones propias</b>. Todo se ve en el mástil, todo suena con muestras reales de guitarra, bajo y batería, y todo se puede tocar con la propia guitarra delante del micrófono.', 'lead'),
      P('Une en un solo programa lo que normalmente exige varias herramientas: un libro de teoría con escalas, progresiones y acordes prestados; un compositor por secciones con letra; un editor de tablatura al estilo de Guitar Pro con bajo y batería; editores de arpegios y rasgueos; un afinador; y, en el PC, una voz con inteligencia artificial que canta la letra sobre la música.'),
      P('Es <b>la misma aplicación en Windows y en Android</b> (móvil y tablet): un único código adaptado a cada pantalla. Funciona <b>sin conexión y sin cuenta</b>, y no recoge datos personales.')]
S += img('v8/componer.jpg', cap='Componer: la canción por secciones, con acordes, digitaciones, letra y paleta de acordes sugeridos.')
S += [CondPageBreak(70 * mm), P('1.1 Para quién es', 'h2'),
      table([['Perfil', 'Qué le aporta'],
             ['Guitarrista que empieza', 'Aprende escalas, acordes y progresiones viéndolos en el mástil y oyéndolos; progresiones ordenadas de Fácil a Experto y afinador.'],
             ['Compositor y cantautor', 'Escribe canciones completas con letra, prueba acordes prestados y modulaciones, y escúchalas con ritmo, bajo, batería y voz.'],
             ['Profesor de guitarra', 'Material visual para explicar armonía; exporta cancioneros en PDF con tablatura y comparte canciones por WhatsApp o correo.'],
             ['Guitarrista que practica', 'Edita frases y licks con todas las técnicas, cambia el tempo, silencia pistas y toca encima; graba lo que tocas y Armonía lo escribe.']],
            [45 * mm, CW - 45 * mm])]
S += [P('1.2 Plataformas y requisitos', 'h2'),
      table([['Plataforma', 'Requisitos', 'Distribución'],
             ['Windows', 'Windows 10 u 11 de 64 bits. Para la voz con IA: tarjeta NVIDIA recomendada (también funciona con otras GPU o solo CPU, más lento).', 'Instalador propio (sin permisos de administrador), actualización ligera y Microsoft Store (9NRWK118K0J4).'],
             ['Android', 'Android 6.0 o superior, móvil o tablet.', 'APK firmada; paquete para Google Play preparado.']],
            [28 * mm, 80 * mm, CW - 108 * mm])]

S += [PageBreak(), P('2. Para qué sirve', 'h1'),
      P('Armonía cubre el camino completo desde la teoría hasta una canción terminada y compartida:', 'lead')]
S += L(['<b>Aprender</b>: escalas y modos, 775 progresiones de 48 estilos, acordes prestados, dominantes secundarios, círculo de quintas.',
        '<b>Componer</b>: canciones por secciones (intro, verso, estribillo, puente, solo…), con uno o dos acordes por compás, letra, ritmo, fraseo, bajo y batería.',
        '<b>Escribir tablatura</b>: frases, licks y arpegios con bends, ligados, slides, vibrato, armónicos…; con pistas de guitarra, acordes, bajo y batería.',
        '<b>Tocar y grabar</b>: reconoce acordes, melodías y rasgueos tocados con la guitarra y los escribe.',
        '<b>Cantar</b> (PC): una voz con IA, gratuita y local, canta la letra con la melodía; opcionalmente con tu propia voz clonada.',
        '<b>Compartir</b>: MP3 para WhatsApp o correo, WAV, MIDI, Guitar Pro/MusicXML, cancionero PDF y archivos <i>.armonia</i>.'])
S += [P('2.1 Recorrido típico', 'h2'),
      table([['Paso', 'Dónde', 'Qué haces'],
             ['1', 'Componer → Componer por mí', 'Eliges estilo y tonalidad y obtienes una canción completa para empezar.'],
             ['2', 'Compases y paleta', 'Cambias acordes tocando un compás: sugerencias según lo que suele venir después en canciones reales.'],
             ['3', 'Letra', 'Escribes la letra debajo de cada compás.'],
             ['4', 'Tablatura', 'Escribes una frase o un lick por acorde, editas el bajo y la batería, eliges acordes o arpegio.'],
             ['5', 'Voz', 'Haces que una voz cante tu letra (PC) o exportas la melodía para otro programa.'],
             ['6', 'Compartir / Exportar', 'Mandas la canción en MP3 por WhatsApp o correo, o imprimes el cancionero.']],
            [12 * mm, 45 * mm, CW - 57 * mm])]

S += [PageBreak(), P('3. Funciones', 'h1')]
S += [P('3.1 Componer', 'h2')]
S += L(['Canción por <b>secciones</b> que se arrastran para ordenarlas, con repeticiones, y compases de 1 o 2 acordes.',
        '<b>Elegir acorde tocando el compás</b>: sugerencias estadísticas, acordes de la tonalidad, prestados, dominantes secundarios y cualquier calidad (m, 7, maj7, sus, add9…).',
        '<b>Componer por mí</b> y <b>Rellenar con progresión</b> a partir de progresiones reales del estilo; <b>Grabar progresión</b> tocándola con la guitarra.',
        'Ritmo por sección y patrón propio por compás; bajo y batería activables; <b>consejos inteligentes</b> y <b>modulaciones</b>.',
        '<b>Tablatura de toda la canción</b> con melodía, diagramas y letra.'])
S += img('v8/exportar.jpg', cap='Exportar: cancionero PDF, MIDI, Guitar Pro / MusicXML, WAV y MP3 para WhatsApp.')
S += [P('3.2 Tablatura: frases, licks y pistas', 'h2')]
S += L(['Editor al estilo de Guitar Pro: pentagrama y tablatura, figuras, puntillos, tresillos y silencios.',
        'Técnicas: bends (½ a 2 tonos y soltar), ligados, slides, vibrato, palm mute, nota muerta, armónicos, tapping y acentos.',
        'El <b>mástil muestra siempre la escala de la tónica</b> de la tonalidad elegida, fija mientras escribes.',
        '<b>Pistas</b>: Guitarra, Acordes, Bajo y Batería, cada una con silenciar (M), solo (S) y volumen.',
        'La pista de acordes suena <b>rasgueada o en arpegio</b>; tu frase o lick va siempre aparte.',
        'Se une a la canción: <b>Guardar en la canción</b> lleva la frase, el bajo, la batería y el arpegio a esos compases.'])
S += img('v8/pistas.jpg', cap='Tablatura con la fila de pistas (M, S y volumen) y el mástil con la escala de la tónica.')
S += [CondPageBreak(90 * mm), P('3.3 Bajo y batería', 'h2'),
      P('El <b>bajo</b> se edita en la misma tablatura de guitarra (cuerdas Mi, La, Re, Sol) y suena una octava más grave, como lo leen los bajistas. La primera vez Armonía escribe el bajo que tocaría con tus acordes, para que lo cambies a tu gusto. La <b>batería</b> se edita en una rejilla por compás (bombo, caja y charles), partiendo de la del ritmo: cada casilla pasa de suave a fuerte y a vacía.')]
S += pair('v8/bajo.jpg', 'v8/bateria.jpg', 'Izquierda: el bajo escrito en la tablatura de guitarra. Derecha: la rejilla de batería.')
S += [P('3.4 Arpegios y rasgueos', 'h2')]
S += L(['<b>Arpegios</b> en una rejilla por voces, con pinzas y acentos; botones <b>Empieza rápido</b> (Ascendente, Travis, Bajo + pinza…) y un patrón distinto por acorde.',
        '<b>Rasgueos</b> con pincel: abajo, arriba, apagado, palm mute; 20 ritmos de biblioteca.',
        'Paneles <b>Arpegios / Rasgueos de tu canción</b>: abres el de cada parte, lo cambias y lo vuelves a poner, conservando su bajo y su batería.'])
S += pair('v8/arpegios.jpg', 'v8/rasgueos.jpg', 'Editor de arpegios (patrón Travis) y editor de rasgueos con los rasgueos de la canción.')
S += [P('3.5 Voz con inteligencia artificial', 'h2'),
      P('En el PC, Armonía coloca la letra sílaba a sílaba sobre la melodía y la canta con <b>DiffSinger</b> (voz CHiAKi, gratuita), acelerado con la tarjeta gráfica. Todo se instala con un solo archivo <i>.bat</i> y funciona sin Internet una vez descargado.')]
S += L(['<b>Tu voz clonada</b>: grabas de 10 a 30 segundos con el micrófono (por ejemplo una Focusrite) y la canción la canta tu propia voz (Seed-VC, programa aparte bajo licencia GPL-3.0).',
        'En móvil y tablet se pueden abrir y escuchar las canciones con voz creadas en el PC.',
        'También exporta la melodía con la letra (MusicXML y MIDI) para programas como OpenUtau o Synthesizer V.'])
S += box('Uso responsable', 'Clona solo tu propia voz o la de alguien que te haya dado permiso. La voz CHiAKi se descarga de su enlace oficial y se usa según sus condiciones.', PINK)
S += img('v8/voz.jpg', w=CW * 0.85, cap='Cuadro Voz: melodía, letra, programas de voz y canción con voz.')
S += [P('3.6 Tocar con la guitarra', 'h2')]
S += L(['Reconoce un acorde tocado y propone el más probable y los parecidos.',
        'Escribe en la tablatura la melodía, el lick o el arpegio que tocas.',
        'Reconoce una progresión rasgueada con claqueta: acordes por compás y el rasgueo.',
        'Todo el análisis se hace en el dispositivo: no se graba ni se envía nada.'])
S += [P('3.7 Aprender armonía', 'h2')]
S += L(['<b>Escalas y modos</b> en el mástil con intervalos de colores, y varias afinaciones (estándar, Drop D, DADGAD, Open G…).',
        '<b>775 progresiones de 48 estilos</b>, ordenadas por dificultad.',
        '<b>Acordes prestados</b>, dominantes secundarios y sustitutos, explicados.',
        '<b>Círculo de quintas</b> interactivo, <b>Ideas</b> por estilo, <b>Estudio</b> (oído, rearmonización, voicings) y <b>afinador</b>.'])
S += img('quintas.jpg', w=CW * 0.8, cap='Círculo de quintas interactivo.')
S += [P('3.8 Compartir y exportar', 'h2'),
      table([['Formato', 'Para qué'],
             ['MP3', 'Escuchar la canción en WhatsApp, correo o Telegram sin tener la app (con la voz si la tiene). Se codifica en el propio aparato.'],
             ['WAV', 'Audio sin pérdida para editar en otros programas.'],
             ['MIDI', 'Guitarra, bajo, melodía y batería en pistas separadas.'],
             ['Guitar Pro / MusicXML', 'Abrir la tablatura en Guitar Pro, MuseScore y otros editores.'],
             ['Cancionero PDF', 'Imprimir la canción con tablatura, diagramas y letra.'],
             ['.armonia / código', 'Pasar la canción a otra persona con Armonía; se abre con doble clic o pegando el código.']],
            [38 * mm, CW - 38 * mm])]

S += [PageBreak(), P('4. Instalación', 'h1'), P('4.1 Windows', 'h2')]
S += L(['<b>Instalador completo</b> (<i>Armonia-x.y.z-Instalador-Windows.zip</i>): descomprime y ejecuta el instalador. Se instala para tu usuario, sin pedir administrador, y asocia los archivos <i>.armonia</i>.',
        '<b>Actualización ligera</b> (<i>Armonia-x.y.z-Actualizacion-Windows.zip</i>): si ya tienes Armonía instalada, solo cambia lo necesario; pesa mucho menos.',
        '<b>Microsoft Store</b>: se actualiza sola.',
        '<b>Voz con IA</b>: en Voz, pulsa instalar; un <i>.bat</i> descarga Python, el motor y la voz. Deja un registro en Descargas si algo falla.'])
S += [P('4.2 Android', 'h2')]
S += L(['Descarga <i>Armonia-x.y.z-Android.apk</i> en el móvil o la tablet y ábrelo.',
        'La primera vez Android pide permitir «instalar apps de origen desconocido».',
        'Las nuevas versiones se instalan encima sin perder tus canciones.'])
S += box('Tus datos', 'Las canciones, tablaturas, ritmos y ajustes se guardan en el propio dispositivo. Desde Datos → Exportar / Importar puedes hacer copias de seguridad.', CYAN)

S += [P('5. Cómo está hecho', 'h1'),
      P('Armonía es una aplicación web sin paso de compilación (HTML, CSS y JavaScript sin frameworks) que se ejecuta dentro de un contenedor nativo: <b>Electron</b> en Windows y una <b>WebView</b> en Android. Un único código sirve para escritorio, móvil y tablet.')]
S += [table([['Capa', 'Archivos', 'Qué hace'],
             ['Datos', 'data.js, progs-extra.js, samples.js', 'Estilos, 775 progresiones, ritmos, 576 licks y muestras de guitarra y bajo.'],
             ['Núcleo musical', 'core.js', 'Notas, escalas, grados, 24 calidades de acorde, voicings, ritmos y licks. Verificado con 5.783 casos de prueba.'],
             ['Audio', 'audio.js', 'Sintetizador en AudioWorklet, render sin conexión a WAV, MIDI.'],
             ['Interfaz', 'ui.js, app.js, screens.js', 'Mástil, diagramas, tablatura, menús y pantallas.'],
             ['Compositor', 'compose.js', 'Canciones, reproducción, cancionero, compartir y exportar (MP3 con lamejs).'],
             ['Tablatura', 'tabeditor.js', 'Frases, licks, pistas (bajo y batería), arpegios y rasgueos.'],
             ['Voz', 'voice.js, ia/', 'Letra y melodía, voz DiffSinger y clon Seed-VC (servidores locales).'],
             ['Micrófono', 'listen.js', 'FFT, ataques, notas, acordes y rasgueo, sin servicios externos.']],
            [27 * mm, 45 * mm, CW - 72 * mm])]
S += [P('5.1 Estructura del repositorio', 'h2'),
      P('app/src/ &nbsp;&nbsp;aplicación (index.html, *.js, estilos, fuentes, vendor/)<br/>'
        'app/main.js, preload.js &nbsp;&nbsp;proceso principal de Electron (Windows)<br/>'
        'android/ &nbsp;&nbsp;proyecto Android (WebView y puente nativo)<br/>'
        'ia/ &nbsp;&nbsp;motor de voz y clon, instaladores .bat<br/>'
        'scripts/, tools/ &nbsp;&nbsp;compilación (instalador NSIS, MSIX, APK)<br/>'
        'docs/ &nbsp;&nbsp;manual, esta documentación y su fuente (docs/fuente/)', 'code'),
      P('Para probarla sin compilar: <font name="%s">cd app/src &amp;&amp; python3 -m http.server 8765</font> y abrir <i>http://localhost:8765</i>. La guía de compilación está en <i>docs/COMPILAR.md</i>.' % MONO)]

S += [P('6. Privacidad y licencias', 'h1')]
S += L(['Armonía <b>no recoge datos personales</b>, no tiene publicidad ni analítica y no necesita Internet para funcionar.',
        'El micrófono solo se usa cuando lo activas; el sonido se analiza en el dispositivo y no se envía.',
        'La voz con IA y el clon funcionan en tu PC; solo se conectan para descargar los componentes la primera vez.'])
S += [P('6.1 Componentes de terceros', 'h2'),
      table([['Componente', 'Uso', 'Licencia'],
             ['Electron', 'Contenedor de Windows', 'MIT'],
             ['lamejs', 'Codificar MP3', 'LGPL-3.0'],
             ['DiffSinger / OpenUtau (renderizador portado)', 'Voz cantada', 'Apache-2.0 / MIT'],
             ['Voz CHiAKi', 'Voz cantada (descarga oficial)', 'Condiciones de su autor; no se redistribuye'],
             ['Seed-VC', 'Clon de voz (programa aparte)', 'GPL-3.0'],
             ['Muestras de instrumentos (University of Iowa MIS)', 'Sonido de guitarra y bajo', 'Libre uso'],
             ['Inter, Outfit', 'Tipografías de la app', 'OFL'],
             ['mobile-drag-drop', 'Arrastrar con el dedo', 'MIT']],
            [62 * mm, 55 * mm, CW - 117 * mm])]
S += [P('6.2 Derechos', 'h2'),
      P('© 2026 43AYE3. Todos los derechos reservados. El código se publica para consulta y transparencia; para cualquier otro uso, contacta antes en <b>info@43aye3.es</b>.')]

S += [PageBreak(), P('7. Historial reciente', 'h1')]
S += [table([['Versión', 'Novedades'],
             ['8.8', 'Exportar y compartir la canción en MP3 (WhatsApp, correo…), con la voz si la tiene.'],
             ['8.7', 'Acordes o arpegio en la pista de acordes de la tablatura y en cada sección, aparte del fraseo.'],
             ['8.6', 'Arpegios sencillos («Empieza rápido») y arpegios de la canción.'],
             ['8.5', 'Pistas en la tablatura: bajo y batería editables, silenciar y solo; rasgueos de la canción; escala fija de la tónica en el mástil.'],
             ['8.4', 'Tu voz clonada desde el micrófono (Focusrite) y exportar la canción con voz.'],
             ['8.3', 'Voz con IA gratuita y local en el PC (DiffSinger, acelerada con NVIDIA).'],
             ['8.2', 'Voz: letra y melodía, exportación a programas de voz.'],
             ['8.1', 'Editor de tablatura al estilo de Guitar Pro y Componer más sencillo.'],
             ['8.0', 'Inglés, Guitar Pro / MusicXML, más afinaciones, bajo de 4/5 cuerdas, sincronización sin cuentas.']],
            [22 * mm, CW - 22 * mm])]
S += [Spacer(1, 10), P('El historial completo está en <i>CHANGELOG.md</i> del repositorio.')]
S += box('Contacto y apoyo', 'Errores e ideas: github.com/nativedu2/Armonia/issues · Correo: info@43aye3.es · Si Armonía te resulta útil, puedes apoyar el proyecto en paypal.me/43aye3.', GOLD)

doc = Doc(OUT, pagesize=A4, leftMargin=M, rightMargin=M, topMargin=20 * mm, bottomMargin=20 * mm,
          title='Armonía — Documentación', author='43AYE3', subject='Estudio de guitarra para aprender armonía y componer canciones')
fr = Frame(M, 18 * mm, CW, Hh - 38 * mm, id='f')
doc.addPageTemplates([PageTemplate('cover', frames=[Frame(0, 0, W, Hh)], onPage=cover), PageTemplate('body', frames=[fr], onPage=page)])
doc.multiBuild([Spacer(1, 1)] + S)
print(OUT)
