// Manual de Armonía dentro de la app (Windows y Android): índice, buscador, ayuda por pantalla e impresión en PDF.
'use strict';
(function (G) {
  const { h, icon, toast } = G.UI; const App = G.App;
  const K = s => '<kbd>' + s + '</kbd>';

  const CH = [
    ['inicio', 'Bienvenida', `
<p><b>Armonía</b> es un estudio de guitarra para aprender armonía y componer canciones: escalas, 775 progresiones por estilo, acordes prestados, círculo de quintas, afinador, un compositor de canciones, un editor de tablaturas y un editor de rasgueos. Suena con guitarras, bajo y batería reales.</p>
<p>Es <b>la misma aplicación en Windows y en Android</b> (móvil y tablet): mismas pantallas, mismas opciones y los mismos archivos para compartir.</p>
<h4>Las secciones</h4>
<ul>
<li><b>Inicio</b> (Windows): la pantalla de bienvenida. Elige lo que quieres hacer con una tarjeta grande, sigue con tu última canción o toca las <b>cuerdas animadas</b> pasando el ratón por encima (elige un acorde y pulsa <b>Rasguear</b>).</li>
<li><b>Componer</b>: tus canciones por bloques (verso, estribillo…), con acordes, letra, ritmos y tablatura.</li>
<li><b>Tablatura</b>: tres editores — frases y licks (con acordes de fondo y todas las técnicas), <b>arpegios</b> y <b>rasgueos</b>.</li>
<li><b>Escalas</b>: cualquier escala o modo en el mástil, con notas, intervalos y acordes.</li>
<li><b>Progresiones</b>: 48 estilos y 775 progresiones ordenadas por dificultad, con ritmos, fraseos y tablatura.</li>
<li><b>Prestados</b>: construye progresiones con intercambio modal, dominantes secundarios y sustitutos.</li>
<li><b>Ideas por estilo</b>: consejos para crear progresiones en cada uno de los 48 estilos, los acordes más usados, progresiones modelo, un botón para <b>inventar</b> progresiones nuevas del estilo y las <b>modulaciones</b> para cambiar de tono (también con el botón <b>🔀 Modular</b> de Componer).</li>
<li><b>Quintas</b>: el círculo de quintas interactivo.</li>
<li><b>Afinador</b>: con micrófono o de oído.</li>
<li><b>Estudio</b>: grabar progresiones y rasgueos con la guitarra, exportar, tus propios acordes y arpegios, y entrenamiento del oído.</li>
</ul>
<p>En Windows, el botón <b>Sencillo / Completo</b> de arriba oculta o muestra las opciones avanzadas de la barra superior (notación, cejilla y datos). Alt+0 vuelve al Inicio.</p>
<p>El botón <b>💡 Consejos</b> (abajo a la derecha) mira lo que estás haciendo en cada pantalla —tu canción, tu frase o riff, tu arpegio o tu rasgueo— y te da consejos concretos para mejorarlo, además de consejos generales de esa sección.</p>
<p class="tip">Consejo: el botón <b>? Ayuda</b> de arriba abre siempre el capítulo de la pantalla en la que estás.</p>`],

    ['guia', 'Guía rápida: tu primera canción en 5 minutos', `
<ol class="steps">
<li><b>Abre Componer</b> (es la primera sección). Pulsa <b>Componer por mí</b>, elige un estilo y <b>Componer</b>: ya tienes una canción completa con intro, versos y estribillos.</li>
<li><b>Escúchala</b> con ▶. Verás debajo la tablatura de toda la canción y el mástil iluminando lo que suena.</li>
<li><b>Hazla tuya</b>: toca un bloque (Verso, Estribillo…) y cambia sus acordes arrastrándolos desde la paleta. La pestaña «Sugeridos» te dice qué acorde suele venir después. Escribe la letra debajo de cada compás.</li>
<li><b>Añade un solo</b>: ve a <b>Tablatura</b>, pulsa <b>Acordes de fondo → Una progresión de la app…</b>, escribe tu melodía tocando el mástil y pulsa <b>Usar en Componer</b>.</li>
<li><b>Compártela</b>: en Componer pulsa <b>Compartir → Enviar la canción</b> (WhatsApp, correo…) o <b>Cancionero / PDF</b> para imprimir la tablatura con los acordes.</li>
</ol>
<p class="tip">Cada editor tiene arriba una tarjeta «Cómo empezar» con tres pasos. Si la cierras, la recuperas aquí, en Ayuda.</p>`],

    ['instalar', 'Instalar y actualizar', `
<h4>Windows (10 y 11, 64 bits)</h4>
<ol>
<li>Descomprime <code>Armonia-…-Windows-x64.zip</code> donde quieras (por ejemplo, en Documentos).</li>
<li>Abre <b>Armonia.exe</b> dentro de la carpeta <i>Armonia</i>.</li>
<li>La primera vez Windows puede decir «Windows protegió su PC»: pulsa <b>Más información → Ejecutar de todas formas</b> (la app no está firmada con un certificado comercial).</li>
<li>Opcional: clic derecho en Armonia.exe → <b>Anclar a Inicio</b> o <b>Enviar a → Escritorio (crear acceso directo)</b>.</li>
</ol>
<p><b>Actualizar:</b> descomprime la versión nueva y sustituye la carpeta antigua. Tus canciones, tablaturas y ritmos se conservan (se guardan en tu perfil de usuario, no en la carpeta).</p>
<h4>Android (móvil y tablet)</h4>
<ol>
<li>Copia <code>Armonia-…-Android.apk</code> al dispositivo (cable, Drive, WhatsApp…) y tócalo.</li>
<li>Si lo pide, permite <b>instalar apps de origen desconocido</b> para la app desde la que lo abres.</li>
<li>Se instala como <b>«Armonía»</b>. Es una app distinta de la antigua de tablet: puedes tener las dos.</li>
</ol>
<p><b>Actualizar:</b> instala el APK nuevo encima; tus datos se mantienen.</p>
<h4>Pasar tus cosas de un equipo a otro</h4>
<p>En el equipo de origen: <b>Datos → Exportar todos mis datos</b>. En el otro: <b>Datos → Importar y añadir</b> y elige ese archivo. Para una sola canción o tablatura usa <b>Compartir</b>.</p>`],

    ['basico', 'Primeros pasos', `
<h4>La pantalla</h4>
<ul>
<li><b>Windows y tablets:</b> las secciones están en la barra de la izquierda.</li>
<li><b>Móvil:</b> las secciones están en la barra de abajo.</li>
<li>Arriba a la derecha están los ajustes generales: <b>Notación</b> (C D E o Do Re Mi), <b>Sonido</b>, <b>Cejilla</b>, <b>Datos</b>, pantalla completa y <b>? Ayuda</b>.</li>
</ul>
<h4>Sonido</h4>
<ul>
<li>Por seguridad, el sonido se activa al primer toque o clic: si no oyes nada al abrir, toca cualquier parte de la pantalla.</li>
<li><b>Sonido → Automático</b> elige la guitarra según el estilo: española (flamenco, bossa, clásica…), distorsionada (rock, metal…), eléctrica (blues, funk, jazz…) o acústica. También puedes fijar una.</li>
<li>La barrita de colores de la izquierda (en Windows) es el medidor de nivel.</li>
</ul>
<h4>Cejilla y «sin barra»</h4>
<p><b>Cejilla</b> pone un capo virtual: los acordes suenan en su tono real y se dibujan con la forma que tocas sobre la cejilla. <b>Sin barra</b> prefiere acordes abiertos y formas en las cuerdas agudas, sin cejilla.</p>
<h4>Guardado</h4>
<p>Todo se guarda solo: canciones, tablaturas, rasgueos, progresiones y ritmos propios. No hace falta pulsar «guardar» salvo para poner nombre o añadir a tus bibliotecas.</p>`],

    ['componer', 'Componer canciones', `
<p>Una canción es una serie de <b>secciones</b> (Intro, Verso, Pre-estribillo, Estribillo, Puente, Solo, Interludio, Outro). Cada sección tiene sus <b>compases</b>, y en cada compás pones uno o dos acordes y la letra.</p>
<h4>Datos de la canción (arriba)</h4>
<ul>
<li>Título (escríbelo encima), <b>tonalidad</b> con − / + para transportar medio tono, <b>modo</b> (mayor, menor u otros), <b>estilo</b> y <b>tempo</b>.</li>
<li>Al cambiar de estilo, cada sección recibe un ritmo adecuado: verso arpegiado, estribillo con rasgueo completo, puente a medio tiempo…</li>
<li>▶ toca la canción entera; <b>Sección</b> repite solo la sección elegida; <b>Repetir canción</b> la pone en bucle.</li>
</ul>
<h4>Estructura</h4>
<ul>
<li>Los bloques de colores son las secciones. <b>Arrástralos</b> para cambiar el orden.</li>
<li><b>+ Sección</b> añade una nueva o repite una existente.</li>
<li>Clic derecho (en móvil, pulsación larga) en un bloque: renombrar, duplicar, mover, cambiar tipo o eliminar.</li>
</ul>
<h4>Compases</h4>
<ul>
<li><b>Sin arrastrar (ideal en tablet y móvil):</b> toca un compás y se abre <b>Elegir acorde</b>. Toca un acorde para oírlo y otra vez (o «Poner») para ponerlo. Pestañas: Sugeridos, De la tonalidad, Prestados y color, y <b>Cualquier acorde</b> (eliges la nota).</li>
<li>Debajo tienes <b>todos los tipos de acorde</b> para esa nota: tríadas, séptimas (7, maj7, m7, m7♭5, °7, m(maj7), 7sus4), sextas, sus2/sus4 y novenas (add9, 9, m9, maj9, 7♭9, 7♯9, m11, 13).</li>
<li>Activa «Después, seguir con el compás siguiente» para rellenar la sección compás a compás sin cerrar la ventana.</li>
<li>También puedes <b>arrastrar</b> un acorde de la paleta a un compás, o elegir un compás y tocar un acorde de la paleta.</li>
<li>Arrastra un acorde de un compás a otro para moverlo; con ${K('Ctrl')} se copia.</li>
<li>Clic derecho en un compás: ver digitaciones, cambiar calidad (m, 7, maj7, sus…), acorde prestado, <b>dividir</b> (dos acordes en el compás), copiar al siguiente, insertar o quitar compás.</li>
<li>Escribe la <b>letra</b> debajo de cada compás.</li>
<li>Arriba de la sección eliges cuántos compases tiene (2–16), cuántas veces se repite (×1–×4), su <b>ritmo</b>, su <b>fraseo</b> (melodía de guitarra), bajo y batería.</li>
<li>Un compás vacío (%) repite el acorde anterior.</li>
</ul>
<h4>Paleta de acordes</h4>
<ul>
<li><b>Sugeridos</b>: los acordes que suelen venir después del anterior en canciones reales, con el porcentaje.</li>
<li><b>De la tonalidad</b>: con su función (tónica = reposo, subdominante = movimiento, dominante = tensión).</li>
<li><b>Prestados y color</b>: de otros modos, dominantes secundarios, sustitutos tritonales y especiales.</li>
<li>Pasa el ratón (o toca) un acorde para verlo en el mástil.</li>
</ul>
<h4>Ayudas para componer</h4>
<ul>
<li><b>Rellenar con progresión…</b>: pone una progresión real del estilo en la sección.</li>
<li><b>Componer por mí</b>: crea una canción completa (estilo, carácter mayor/menor y estructura) como punto de partida.</li>
<li><b>Nueva</b>: en blanco o con una plantilla de estructura.</li>
</ul>
<h4>Tablatura y mástil</h4>
<p>Debajo verás el mástil y la <b>tablatura de toda la canción</b>: cada compás con su acorde y su diagrama, rasgueos, punteos, bajo, melodía, batería y letra. Mientras suena, el cursor sigue lo que se toca (desactívalo con «Seguir lo que suena»).</p>
<h4>Guardar, exportar y compartir</h4>
<ul>
<li><b>Mis canciones</b>: todas tus canciones (se guardan solas), duplicar, eliminar y <b>Abrir compartida</b>.</li>
<li><b>Cancionero / PDF</b>: tablatura de toda la canción con la forma de cada acorde encima y la letra debajo.</li>
<li><b>MIDI</b> (guitarra, bajo, melodía y batería en pistas separadas) y <b>WAV</b> (audio con las guitarras reales).</li>
<li><b>Compartir</b>: ver el capítulo «Compartir y datos».</li>
<li>${K('Ctrl')}+${K('Z')} deshacer · ${K('Ctrl')}+${K('Y')} rehacer · ${K('Supr')} vaciar compás · flechas: cambiar de compás.</li>
</ul>`],

    ['tablatura', 'Tablatura: frases y licks', `
<p>La sección <b>Tablatura</b> tiene tres editores: <b>✎ Frases y licks</b>, <b>🎸 Arpegios</b> y <b>⇅ Rasgueos</b>. Este capítulo explica el primero: escribir <b>arpegios, frases, licks, melodías y armonías</b> en tablatura, viendo arriba el mástil con la escala.</p>
<h4>Escribir notas</h4>
<ul>
<li><b>En el mástil:</b> toca un traste y la nota se escribe en esa cuerda, en la columna del cursor.</li>
<li><b>En la tablatura:</b> toca una columna y una cuerda para colocar el cursor (recuadro azul).</li>
<li><b>Teclado de trastes</b> (0–24): escribe el traste en la cuerda elegida.</li>
<li><b>Teclado del PC:</b> números = traste (dos cifras seguidas para 10–24), flechas ↑↓ cuerda, ←→ columna.</li>
<li><b>Avanzar al poner nota</b>: el cursor pasa solo a la siguiente columna; desactívalo para apilar notas (acordes).</li>
<li><b>Ver escala</b>: las notas de la tonalidad y escala elegidas, en color y con su intervalo.</li>
</ul>
<h4>Una frase, un lick o un arpegio por cada acorde de tu canción</h4>
<ol class="steps">
<li>En Componer pulsa <b>✎ Frase o arpegio por acorde</b> (o aquí, <b>🎵 Sobre mi canción</b>). Pasan <b>todos los acordes</b> de la canción: un compás por cada compás, con el nombre de cada sección.</li>
<li>Toca el acorde de un compás (debajo de la tablatura) y elige: <b>✎ Escribir aquí</b>, <b>🎤 Tocarlo con la guitarra</b>, <b>♪ Lick de la biblioteca</b> (se adapta al acorde) o <b>🎸 Arpegiarlo</b> (eliges el patrón). Cada compás puede llevar algo distinto.</li>
<li>Con <b>🎤 Grabar con la guitarra</b> tocas directamente desde el compás del cursor uno o varios compases; si activas «Oír los acordes mientras toco» (con auriculares) suenan los acordes de la canción mientras tocas.</li>
<li>Pulsa <b>Guardar en la canción</b>: cada frase va a su compás en Componer. Puedes elegir que en esos compases se quite el rasgueo para que suene solo tu frase o arpegio.</li>
</ol>
<p>En <b>🎸 Arpegios</b>, <b>Todos los acordes de mi canción</b> hace lo mismo con arpegios de verdad: da a cada acorde su propio patrón y «Usar en Componer» lo pone en cada compás.</p>
<h4>Acordes de fondo: la melodía va encima de los acordes</h4>
<ol>
<li>Pulsa <b>Acordes de fondo</b> y elige <b>Una progresión de la app…</b> (por estilo y dificultad, en tu tonalidad) o los acordes de <b>tu canción</b>. Toca cada acorde para cambiar su forma.</li>
<li>Elige cuánto dura cada acorde (1 o 2 compases), el <b>acompañamiento</b> (cualquier ritmo, arpegio o rasgueo), el bajo y el volumen.</li>
<li>Los acordes aparecen <b>debajo de tu tablatura</b>, con su diagrama, y suenan al reproducir. En el mástil se iluminan las <b>notas del acorde</b> del compás donde estás (con su intervalo) y el resto de la escala queda más tenue: así sabes qué notas «caen bien».</li>
<li>Toca un acorde del carril para escucharlo, cambiar su forma, su calidad o sustituirlo.</li>
</ol>
<h4>Rejilla, tamaño y figuras</h4>
<ul>
<li><b>Rejilla</b>: la figura de las notas nuevas (negras, corcheas, semicorcheas, fusas) y si son <b>tresillos</b>. <b>Tamaño</b> (S–XL): el zoom.</li>
<li><b>Figura</b>: cambia la duración de la columna (redonda a fusa), con <b>puntillo</b> o <b>tresillo</b>. <b>Silencio</b> deja la columna vacía.</li>
<li><b>Compás</b> (4/4, 3/4, 2/4, 5/4, 6/8, 12/8, 7/8): las barras se colocan solas.</li>
</ul>
<h4>Técnicas</h4>
<p>Selecciona la nota (o la columna) y pulsa la técnica; otra vez la quita.</p>
<table>
<tr><th>Técnica</th><th>Tecla</th><th>Qué hace</th></tr>
<tr><td>H/P</td><td>${K('H')}</td><td>Ligado: hammer-on si sube, pull-off si baja respecto a la nota anterior en la misma cuerda.</td></tr>
<tr><td>Slide</td><td>${K('S')}</td><td>Desliza desde la nota anterior.</td></tr>
<tr><td>Bend ½ · 1 · 1½ · 2</td><td>${K('B')} (1 tono)</td><td>Estira la cuerda medio tono, un tono, tono y medio o dos tonos.</td></tr>
<tr><td>Bend y soltar</td><td></td><td>Estira un tono y vuelve.</td></tr>
<tr><td>Pre-bend / Soltar</td><td></td><td>La nota empieza estirada; «Soltar» la devuelve.</td></tr>
<tr><td>Vibrato</td><td>${K('V')}</td><td>Vibrato.</td></tr>
<tr><td>P.M.</td><td>${K('M')}</td><td>Palm mute: apagado con la palma.</td></tr>
<tr><td>Muerta</td><td>${K('X')}</td><td>Nota muerta, percutida.</td></tr>
<tr><td>Armónico</td><td>${K('<')}</td><td>Armónico natural (traste 12, 7, 5…).</td></tr>
<tr><td>Tapping</td><td>${K('T')}</td><td>Nota con la mano derecha.</td></tr>
<tr><td>Dejar sonar</td><td>${K('L')}</td><td>La nota sigue sonando.</td></tr>
<tr><td>Acento &gt;</td><td>${K('>')}</td><td>Más fuerte.</td></tr>
<tr><td>(Fantasma)</td><td>${K('G')}</td><td>Muy suave.</td></tr>
<tr><td>Rasgueo ↓ / ↑</td><td></td><td>Rasguea la columna (todas sus notas) hacia abajo o arriba.</td></tr>
</table>
<h4>Arpegiar o rasguear una progresión</h4>
<ol>
<li><b>🎸 Arpegiar una progresión</b>: elige estilo, tonalidad y una progresión de la app (▶ para oírla). O <b>Arpegiar acordes…</b> para traerlos de tu canción, del editor de rasgueos o añadirlos a mano.</li>
<li>Toca cada acorde para cambiar su <b>forma</b>.</li>
<li>Elige <b>Arpegio</b> (ascendente, descendente, sube y baja, p-i-m-a-m-i, Travis, bajo + acorde, bloque) o <b>Rasgueo</b> (biblioteca o tus ★ ritmos), la figura, los compases por acorde y las repeticiones.</li>
<li><b>Escribir en la tablatura</b>: cada acorde queda con su nombre encima.</li>
</ol>
<h4>Más herramientas (⋯ Más)</h4>
<ul>
<li><b>Insertar fraseo de la biblioteca</b>: cualquiera de los 576 fraseos, escrito con sus técnicas.</li>
<li><b>Armonizar el compás</b> en terceras o sextas, o <b>doblar a la octava</b>; también toda la tablatura.</li>
<li><b>Transponer</b> ±1 semitono, <b>duplicar o borrar el compás</b>, <b>copiar y pegar columnas</b>, vaciar.</li>
</ul>
<h4>Escuchar, guardar y usar</h4>
<ul>
<li>▶ reproduce con todas las técnicas (y los acordes de fondo); <b>Bucle</b> y <b>Metrónomo</b>.</li>
<li><b>Guardar en Mis frases</b>: se guarda y además aparece como fraseo en «★ Mis frases» en toda la app.</li>
<li><b>Usar en Componer</b>: añade una sección «Solo» a tu canción con tu frase en cada compás (encima de sus acordes).</li>
<li><b>PDF</b> (tablatura con la forma del acorde encima de cada compás), <b>MIDI</b>, <b>WAV</b> y <b>Compartir</b>.</li>
</ul>
<p class="tip">En las tablaturas de Componer, Progresiones y Prestados, los licks, fraseos y melodías van en su propia línea <b>«Melodía» encima</b> de la tablatura de los acordes.</p>
<h4>Atajos del editor</h4>
<p>${K('0')}–${K('9')} traste · ${K('↑')}${K('↓')} cuerda · ${K('←')}${K('→')} columna · ${K('Supr')} borrar · ${K('.')} puntillo · ${K('R')} silencio · ${K('+')}/${K('−')} figura · ${K('Insert')} columna nueva · ${K('Espacio')} reproducir · ${K('Ctrl')}+${K('Z')}/${K('Y')} deshacer/rehacer · ${K('Ctrl')}+${K('C')}/${K('V')} copiar/pegar columna.</p>`],

    ['arpegios', 'Editor de arpegios', `
<p>En <b>Tablatura → 🎸 Arpegios</b> diseñas tus propios patrones de arpegio en una rejilla y los oyes sobre los acordes que quieras.</p>
<ol>
<li>Elige el <b>compás</b> (2/4, 3/4, 4/4, 6/8, 12/8), la <b>rejilla</b> (cuántas notas por tiempo: 1, 2, 3, 4, 6 u 8) y el <b>tamaño</b>.</li>
<li>Toca las casillas: una vez pone la nota, otra vez la <b>acentúa</b> (color rosa) y otra la quita. Varias voces en el mismo paso forman una <b>pinza</b>.</li>
<li>Las filas son <b>voces</b>: la voz 1 es la cuerda más grave que suena en cada acorde y la voz 6 la más aguda. Así el mismo patrón sirve para cualquier acorde. A la izquierda ves qué cuerda y traste toca cada voz en el acorde actual.</li>
<li>En <b>Acordes</b> elige <b>Una progresión de la app…</b>, los de <b>tu canción</b> o añádelos a mano; toca un acorde para cambiar su forma.</li>
<li>▶ lo reproduce en bucle con un cursor; puedes añadir bajo y batería.</li>
</ol>
<h4>Un arpegio distinto para cada acorde</h4>
<ol class="steps">
<li>Encima de la rejilla, en <b>Editando:</b>, toca el nombre de un acorde (o en su tarjeta, «🎸 Darle su propio arpegio»). Empieza con una copia del patrón general.</li>
<li>Cambia sus casillas o toca un arpegio de la <b>biblioteca</b>: solo afecta a ese acorde. Su tarjeta pone «🎸 arpegio propio».</li>
<li>Repite con los demás acordes. «Patrón general» es el que usan los acordes sin arpegio propio; «Volver al patrón general» o «Copiar a todos» deshacen o reparten el cambio.</li>
<li>▶ toca cada acorde con su arpegio. <b>Usar en Componer</b> añade una sección «Arpegio» con un compás por acorde, cada uno con su patrón (en Componer, clic derecho o «Más opciones» en un compás → «Ritmo o arpegio solo para este compás…»).</li>
</ol>
<p>En <b>Arpegiar acordes…</b> (editor de frases) cada tarjeta tiene también un botón <b>🎸</b> para elegir el patrón de ese acorde.</p>
<p>La <b>biblioteca</b> trae 14 arpegios (ascendente, descendente, p-i-m-a, p-i-m-a-m-i, Travis, bajo + pinza, folk alternado, clásico, balada 16, rock ballad, balada 6/8, vals, bossa, barroco).</p>
<ul>
<li><b>Guardar en Mis ritmos</b>: tu arpegio queda como ritmo para Progresiones, Prestados y Componer.</li>
<li><b>Escribir en la tablatura</b>: lo escribe sobre tus acordes en el editor de frases.</li>
<li><b>Usar en Componer</b>: lo pone como ritmo de la sección elegida de tu canción.</li>
<li><b>⇆ Invertir</b> da la vuelta al patrón; <b>Vaciar</b> lo borra.</li>
</ul>`],

    ['rasgueos', 'Editor de rasgueos', `
<p>En <b>Tablatura → ⇅ Rasgueos</b> diseñas patrones de rasgueo de forma visual.</p>
<ol>
<li>Elige el <b>compás</b> (2/4, 3/4, 4/4, 5/4, 6/8, 12/8) y la <b>rejilla</b>: cuántos golpes caben en cada tiempo (negra, corcheas, tresillos, semicorcheas, sextillos o fusas). El <b>tamaño</b> agranda las casillas.</li>
<li>Elige un <b>pincel</b>: ↓ abajo fuerte o suave, ↑ arriba fuerte o suave, ✕ golpe apagado (chuck), PM palm mute, • corto, B solo el bajo, · silencio.</li>
<li>Toca las casillas para pintar el patrón (tocar de nuevo con el mismo pincel la vacía). Debajo de cada casilla ves cómo se cuenta: 1 y 2 y… o 1 e y a.</li>
<li>Ajusta el <b>tempo</b>, el <b>swing</b>, y si suenan el bajo y la batería.</li>
<li>En «Suena sobre» elige la tonalidad y los acordes, o pulsa <b>Una progresión de la app…</b> para usar los de cualquier progresión.</li>
</ol>
<p>La <b>biblioteca</b> trae 20 rasgueos reales (pop, folk, balada, rock, punk, reggae, ska, funk, bossa nova, rumba flamenca, vals, 6/8, country, shuffle, bachata, calypso, galope en palm mute, disco, hip-hop…): toca uno para cargarlo y modificarlo.</p>
<p><b>Guardar en Mis ritmos</b> lo deja disponible en todos los selectores de ritmo; <b>Usar en Componer</b> lo pone como ritmo de la sección elegida de tu canción.</p>`],

    ['microfono', 'Tocar con la guitarra (micrófono)', `
<p>Armonía puede <b>escucharte</b> por el micrófono del móvil, la tablet o el PC y escribir lo que tocas. Funciona mejor con la guitarra cerca del micrófono, en un sitio tranquilo y tocando limpio.</p>
<h4>Un acorde</h4>
<ol class="steps">
<li>Toca un compás en Componer (o cualquier acorde en Tablatura) para abrir <b>Elegir acorde</b>.</li>
<li>Pulsa <b>🎤 Tócalo con la guitarra</b>, rasguea el acorde una vez y déjalo sonar unos 2 segundos.</li>
<li>Aparece la pestaña <b>«Lo que has tocado»</b>: el primero es el más probable y al lado tienes otros parecidos (por ejemplo Dm7, Dm, Dm9). Toca el bueno o ajusta el tipo abajo, y pulsa «Poner».</li>
</ol>
<h4>Una progresión con su rasgueo</h4>
<ol class="steps">
<li>En Componer, en la sección que quieras, pulsa <b>🎤 Grabar progresión</b>.</li>
<li>Elige cuántos compases, el tempo y la rejilla (corcheas o semicorcheas). Pulsa <b>● Grabar</b>: suena un compás de claqueta (1-2-3-4) y empiezas a tocar.</li>
<li>Al terminar ves el acorde de cada compás (uno o dos) y el rasgueo que has hecho (↓ ↑). Toca un acorde para corregirlo.</li>
<li><b>Poner acordes y rasgueo en la sección</b> rellena los compases y guarda tu rasgueo en Mis ritmos como «🎤 Rasgueo grabado».</li>
</ol>
<p>El sentido de cada golpe (abajo o arriba) se deduce del ritmo, como se rasguea con la mano en movimiento continuo; puedes corregirlo en el campo del rasgueo o en el editor de rasgueos. En <b>⇅ Rasgueos</b> también hay un botón <b>🎤 Grabar con la guitarra</b>.</p>
<h4>Una melodía, un lick o un arpegio</h4>
<ol class="steps">
<li>En <b>Tablatura → Frases y licks</b>, coloca el cursor donde quieras y pulsa <b>🎤 Grabar con la guitarra</b>.</li>
<li>Toca nota a nota al ritmo de la claqueta. Armonía detecta cada nota (aunque las anteriores sigan sonando, como en un arpegio) y la coloca en la cuerda y traste más cómodos.</li>
<li>Revisa la lista, pulsa ▶ para oírla y <b>Escribir en la tablatura</b>. Después puedes cambiar cualquier nota de cuerda, añadir bends o ligados.</li>
</ol>
<p>En <b>🎸 Arpegios</b>, <b>🎤 Grabarlo con la guitarra</b>: pisa un acorde y toca el arpegio durante un compás; se convierte en las casillas del patrón (y el acorde se añade a la lista).</p>
<div class="tip">Consejos: usa la <b>claqueta mientras tocas</b> solo con auriculares (si suena por el altavoz, el micrófono la oye). Si las notas salen desplazadas, toca un poco más pegado a la claqueta o baja el tempo. En Android hay que permitir el micrófono la primera vez.</div>

<h4>Si salen notas que no has tocado</h4>
<ul>
<li>En la ventana de grabación tienes el <b>Filtro de ruido</b>: <b>Normal</b> va bien casi siempre; usa <b>Fuerte</b> si aparecen notas de más (habitación ruidosa, golpes en la guitarra, cuerdas que resuenan) y <b>Suave</b> si se pierden notas flojas.</li>
<li>Armonía ajusta sola la afinación de tu guitarra aunque esté un poco alta o baja, quita el zumbido y el ruido de fondo y no hace caso a la claqueta si se cuela por el altavoz. Aun así, con <b>auriculares</b> y la guitarra cerca del micrófono sale mejor.</li>
<li>Toca limpio y apaga con la mano las cuerdas que no usas: las cuerdas al aire que resuenan pueden escribirse como notas.</li>
</ul>`],
    ['escalas', 'Escalas', `
<ul>
<li>Elige la <b>tónica</b>, la <b>escala</b> (35 escalas y modos por categorías) y el <b>instrumento</b> (guitarra, Drop D, DADGAD, Open G, bajo de 4 y 5 cuerdas, ukelele).</li>
<li><b>Mostrar</b>: notas, intervalos o solo puntos. La tónica va con anillo.</li>
<li><b>Posición</b>: todo el mástil o cajas de 5 trastes.</li>
<li><b>Zurdo</b> invierte el mástil.</li>
<li><b>Tocar escala</b> la reproduce subiendo y bajando; toca una nota del mástil o de la lista para oírla.</li>
<li>En escalas de siete notas verás sus <b>acordes</b> (tríadas y cuatriadas); toca uno para ver sus digitaciones.</li>
</ul>`],

    ['progresiones', 'Progresiones', `
<ul>
<li>A la izquierda, los <b>48 estilos</b> agrupados por familias y <b>★ Mis progresiones</b> (las que subes desde Prestados).</li>
<li>Las progresiones de cada estilo están <b>ordenadas por dificultad</b>: ★ Fácil, ★★ Intermedio, ★★★ Avanzado y ★★★★ Experto (cuenta acordes distintos, séptimas y extensiones, prestados, cejillas…).</li>
<li>Cambia la <b>tonalidad</b> con la fila de notas.</li>
<li>Toca una tarjeta de acorde para: ver sus digitaciones (y elegir otra), cambiar su calidad, cambiarlo por un prestado, ponerle un fraseo propio o restaurarlo. El punto de color indica de dónde viene el acorde.</li>
<li><b>Ritmo</b>: elige entre cientos de ritmos y sus variaciones; <b>Crear / editar</b> abre el editor de ritmos por pasos (guitarra, bajo, batería y melodía).</li>
<li><b>Fraseo</b>: una melodía de guitarra para toda la progresión, o 🎲 uno distinto por acorde; «Fraseo sigue cada acorde» lo adapta a cada grado.</li>
<li>Debajo verás la tablatura del ritmo (con el diagrama de cada acorde) y el mástil en directo.</li>
<li><b>Usar en Componer</b> la añade como sección de tu canción; <b>Abrir en el editor</b> la lleva a Prestados.</li>
</ul>`],

    ['prestados', 'Acordes prestados', `
<ul>
<li>Elige la <b>tonalidad</b> y el <b>modo base</b> (jónico, dórico, frigio, lidio, mixolidio, eólico, locrio, menor armónica, menor melódica).</li>
<li>La <b>paleta</b> muestra los acordes del modo y los prestados de los demás modos, dominantes secundarios, sustitutos tritonales y acordes especiales, cada grupo con su color. Elige tríadas o cuatriadas.</li>
<li>Toca un acorde para añadirlo a tu progresión. En la progresión: arrastra para reordenar, ✕ para quitar, y toca una tarjeta para moverla, cambiar calidad, sustituirla o duplicarla.</li>
<li>Elige género, ritmo y tempo, y escúchala.</li>
<li><b>Guardar</b> / <b>Cargar</b> tus progresiones, y <b>Subir a Progresiones</b> con tu nombre para tenerla en «★ Mis progresiones».</li>
</ul>`],

    ['quintas', 'Círculo de quintas', `
<ul>
<li><b>Gira la rueda</b> arrastrando o toca una tonalidad. Toca el centro para alternar mayor y menor.</li>
<li>Verás la armadura, la relativa, la dominante, la subdominante y los acordes diatónicos (tríadas y cuatriadas); toca uno para escucharlo.</li>
<li><b>Cadencia I–IV–V–I</b> la reproduce en esa tonalidad.</li>
</ul>`],

    ['afinador', 'Afinador', `
<ol>
<li>Pulsa <b>Activar micrófono</b> y acepta el permiso (en Android lo pide la primera vez; en Windows revisa Configuración → Privacidad → Micrófono si no funciona).</li>
<li>Toca una cuerda al aire y deja que suene. La aguja se pone <b>verde</b> cuando está afinada (±3 cents); si está baja, aprieta la clavija; si está alta, aflójala.</li>
</ol>
<ul>
<li><b>Modo</b>: por cuerdas (reconoce la cuerda más cercana; toca una cuerda de la lista para fijarla) o cromático.</li>
<li><b>Afinación</b>: estándar, medio tono o un tono abajo, Drop D, Drop C#, DADGAD, Open G, D, E, A, ukelele y bajo.</li>
<li><b>Calibración</b> del La4 entre 430 y 450 Hz.</li>
<li>Sin micrófono puedes afinar de oído tocando las <b>notas de referencia</b> (y repetirlas en bucle).</li>
</ul>`],

    ['estudio', 'Estudio', `
<ul>
<li><b>🎤 Grabar progresión y rasgueo</b>: pulsa <b>Grabar con la guitarra</b>, elige compás, rejilla, tempo y número de compases, espera el compás de claqueta y rasguea tu progresión (un acorde por compás). Armonía escribe los acordes, adivina la tonalidad y saca tu rasgueo. Escúchalo con ▶, toca un acorde para corregirlo, retoca el rasgueo y luego <b>★ Guárdalo en Mis progresiones</b> (con su rasgueo), <b>Llévalo a Componer</b> como una sección nueva, guarda <b>solo el rasgueo</b> en Mis ritmos o <b>ábrelo en el editor de rasgueos</b>.</li>
<li><b>Exportar</b>: la progresión de Progresiones o de Prestados en MIDI multipista, WAV o una hoja de acordes para imprimir.</li>
<li><b>Mis acordes y arpegios</b>: pisa un acorde en el mástil (toca un traste para ponerlo o quitarlo) y Armonía le pone nombre. Graba un arpegio tocando las cuerdas (<b>Paso a paso</b> o <b>En directo</b> con metrónomo), escúchalo y guárdalo en Mis acordes o en ★ Mis ritmos.</li>
<li><b>Oído musical</b>: adivina intervalos, tipos de acorde o grados dentro de una tonalidad, con aciertos y racha.</li>
</ul>`],

    ['compartir', 'Compartir y datos', `
<h4>Compartir una canción o una tablatura</h4>
<p>Pulsa <b>Compartir</b> en Componer o en Tablatura. Se envía todo: estructura, acordes, letra, tonalidad, tempo, estilo, ritmos y fraseos (y tus ritmos propios si los usa) o la tablatura con sus técnicas.</p>
<ul>
<li><b>Enviar</b> (archivo <code>.armonia</code>): en Android se abre el menú de compartir del sistema (WhatsApp, Gmail, Telegram, Drive…). En Windows se guarda el archivo para que lo adjuntes en tu correo o en WhatsApp Web.</li>
<li><b>Copiar código</b>: un texto <code>ARMONIA1:…</code> que puedes pegar en cualquier chat o correo.</li>
<li><b>En texto</b>: cancionero (acordes, digitaciones y letra) o tablatura ASCII para quien no tenga la app.</li>
<li><b>PDF</b>: tablatura con la forma de los acordes encima. En Windows se abre la ventana de imprimir (elige «Guardar como PDF»); en Android, la impresora del sistema (elige «Guardar como PDF»).</li>
</ul>
<h4>Abrir lo que te envían</h4>
<ul>
<li><b>Android</b>: toca el archivo <code>.armonia</code> en WhatsApp, Gmail o Archivos y ábrelo con Armonía. También puedes compartir el código a Armonía.</li>
<li><b>Windows y Android</b>: Componer → <b>Mis canciones → Abrir compartida</b> (o Tablatura → Mis frases → Abrir compartida): elige el archivo o pega el código.</li>
</ul>
<h4>Dónde se guardan los archivos exportados</h4>
<ul>
<li><b>Windows</b>: te pregunta dónde guardar (MIDI, WAV, datos…).</li>
<li><b>Android</b>: en <b>Descargas/Armonia</b>.</li>
</ul>
<h4>Copia de seguridad</h4>
<p><b>Datos → Exportar todos mis datos</b> crea un archivo con tus ritmos, progresiones, canciones y acordes. <b>Importar y añadir</b> lo suma a lo que tienes; <b>Importar y reemplazar</b> lo sustituye.</p>`],

    ['atajos', 'Atajos y gestos', `
<h4>Windows (teclado y ratón)</h4>
<table>
<tr><td>${K('Espacio')}</td><td>Reproducir / parar en la pantalla actual</td></tr>
<tr><td>${K('F11')}</td><td>Pantalla completa</td></tr>
<tr><td>${K('F1')}</td><td>Ayuda de la pantalla actual</td></tr>
<tr><td>${K('Alt')}+${K('1')}…${K('8')}</td><td>Cambiar de sección</td></tr>
<tr><td>${K('Esc')}</td><td>Cerrar un diálogo</td></tr>
<tr><td>${K('Ctrl')}+${K('Z')} / ${K('Ctrl')}+${K('Y')}</td><td>Deshacer / rehacer (Componer, Tablatura)</td></tr>
<tr><td>Clic derecho</td><td>Más opciones en compases y secciones</td></tr>
<tr><td>Arrastrar</td><td>Acordes a compases, secciones, tarjetas de Prestados</td></tr>
</table>
<h4>Android (táctil)</h4>
<table>
<tr><td>Mantener pulsado ¼ s y arrastrar</td><td>Arrastrar acordes, secciones y tarjetas</td></tr>
<tr><td>Pulsación larga</td><td>Menú de opciones (como el clic derecho)</td></tr>
<tr><td>Botón atrás</td><td>Cierra menús y diálogos; desde otra sección vuelve a Componer</td></tr>
<tr><td>Girar el dispositivo</td><td>La app se adapta a vertical y horizontal</td></tr>
</table>`],

    ['problemas', 'Solución de problemas', `
<dl>
<dt>No suena nada</dt><dd>Toca cualquier parte de la pantalla (el sonido se activa con el primer toque), sube el volumen del sistema y comprueba que el dispositivo de salida es el correcto. En Android, la app se silencia al salir de ella.</dd>
<dt>Windows dice «Windows protegió su PC»</dt><dd>Más información → Ejecutar de todas formas. Sale porque la app no tiene un certificado comercial.</dd>
<dt>El afinador no reacciona</dt><dd>Acepta el permiso del micrófono. En Windows: Configuración → Privacidad y seguridad → Micrófono → permite el acceso a las aplicaciones de escritorio. Acerca la guitarra y toca fuerte una cuerda al aire.</dd>
<dt>No se abre un archivo compartido</dt><dd>Usa Mis canciones (o Mis frases) → Abrir compartida → Abrir archivo, o pide que te envíen el código.</dd>
<dt>Va lento en un equipo antiguo</dt><dd>Usa el tamaño S en la tablatura, desactiva «Diagramas» en Componer y cierra otras aplicaciones.</dd>
<dt>Quiero empezar de cero</dt><dd>Haz antes una copia con Datos → Exportar. Luego, en Windows, borra la carpeta de datos de Armonía de tu perfil; en Android, Ajustes → Apps → Armonía → Almacenamiento → Borrar datos.</dd>
</dl>`],

    ['creditos', 'Créditos', `
<p>Muestras de instrumentos: University of Iowa Musical Instrument Samples (guitarra acústica), Karoryfer Samples (guitarra eléctrica y bajo) y Freesound (guitarra española), recopiladas en tonejs-instruments (licencia MIT). Tipografías Outfit e Inter (SIL Open Font License). Arrastrar con el dedo: mobile-drag-drop (MIT).</p>`]
  ];
  const IMGS = {
    inicio: [['win-componer', 'Componer en Windows'], ['phone-componer', 'Componer en el móvil', 1], ['phone-tablatura-tab', 'Tablatura en el móvil', 1], ['phone-quintas', 'Quintas en el móvil', 1]],
    basico: [['win-escalas', 'La pantalla en Windows: secciones a la izquierda y ajustes arriba'], ['phone-escalas', 'En el móvil: secciones abajo', 1]],
    componer: [['win-componer', 'Componer: datos de la canción, estructura, compases y paleta'], ['win-componer-tab', 'Tablatura de toda la canción con la melodía encima de los acordes'], ['phone-componer', 'Componer en el móvil', 1], ['phone-componer-tab', 'Tablatura de la canción en el móvil', 1]],
    tablatura: [['win-tablatura', 'Editor de frases: mástil con la escala, rejilla, figuras y técnicas'], ['win-tablatura-tab', 'Tablatura con bends, ligados, slides, vibrato, P.M., armónicos… y los acordes de fondo debajo'], ['win-progpicker', 'Elegir una progresión de la app para arpegiar o como acordes de fondo'], ['phone-tablatura', 'En el móvil', 1], ['phone-tablatura-tab', 'Tablatura en el móvil', 1]],
    arpegios: [['win-arpegios', 'Editor de arpegios: voces × pasos, acentos y pinzas'], ['phone-arpegios', 'En el móvil', 1]],
    rasgueos: [['win-rasgueos', 'Editor de rasgueos con la biblioteca'], ['phone-rasgueos', 'En el móvil', 1]],
    escalas: [['win-escalas', 'Escalas en el mástil'], ['phone-escalas', 'En el móvil', 1]],
    progresiones: [['win-progresiones', 'Progresiones por estilo y nivel'], ['phone-progresiones', 'En el móvil', 1]],
    prestados: [['win-prestados', 'Paleta de acordes prestados'], ['phone-prestados', 'En el móvil', 1]],
    quintas: [['win-quintas', 'Círculo de quintas'], ['phone-quintas', 'En el móvil', 1]],
    afinador: [['win-afinador', 'Afinador con aguja'], ['phone-afinador', 'En el móvil', 1]],
    estudio: [['win-estudio', 'Estudio: Mis acordes y arpegios'], ['phone-estudio', 'En el móvil', 1]],
    compartir: [['win-compartir', 'Compartir una canción']],
    ayuda: [['win-ayuda', 'La ayuda dentro de la app']]
  };
  const figs = (id, base) => (IMGS[id] || []).map(([f, cap, ph]) => '<figure class="' + (ph ? 'phone' : '') + '"><img src="' + (base || 'help-img/') + f + '.jpg" alt="' + cap + '" loading="lazy"><figcaption>' + cap + '</figcaption></figure>').join('');
  const BY_SCREEN = { componer: 'componer', tablatura: 'tablatura', escalas: 'escalas', progresiones: 'progresiones', prestados: 'prestados', quintas: 'quintas', afinador: 'afinador', estudio: 'estudio' };

  const screen = { title: 'Ayuda', sub: 'Manual de Armonía para Windows y Android', st: { ch: 'inicio', q: '' },
    render(v) {
      const st = this.st; const dev = window.AndroidBridge ? 'Android' : 'Windows';
      const idx = h('div', { class: 'panel side', style: { padding: '10px' } });
      const content = h('div', { class: 'panel pad help' });
      const search = h('input', { class: 'inp', placeholder: 'Buscar en la ayuda…', value: st.q, style: { width: '100%', marginBottom: '8px' } });
      const show = () => {
        idx.querySelectorAll('.li').forEach(x => x.remove());
        const q = st.q.trim().toLowerCase(); const strip = s => s.replace(/<[^>]+>/g, ' ');
        const list = CH.filter(c => !q || (c[1] + ' ' + strip(c[2])).toLowerCase().includes(q));
        for (const c of list) idx.append(h('div', { class: 'li' + (c[0] === st.ch ? ' on' : ''), onclick: () => { st.ch = c[0]; show(); content.scrollIntoView({ block: 'start' }); } }, h('b', null, c[1])));
        const c = CH.find(x => x[0] === st.ch) || CH[0];
        content.innerHTML = '<h2>' + c[1] + '</h2>' + c[2] + figs(c[0]);
        if (q) { const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'); content.querySelectorAll('p, li, td, dd').forEach(el => { if (el.children.length === 0 && re.test(el.textContent)) el.innerHTML = el.textContent.replace(re, '<mark>$1</mark>'); }); }
        const i = CH.indexOf(c);
        content.append(h('div', { class: 'row', style: { marginTop: '22px', justifyContent: 'space-between' } },
          i > 0 ? h('button', { class: 'btn sm', onclick: () => { st.ch = CH[i - 1][0]; show(); } }, icon('left'), CH[i - 1][1]) : h('span'),
          i < CH.length - 1 ? h('button', { class: 'btn sm primary', onclick: () => { st.ch = CH[i + 1][0]; show(); } }, CH[i + 1][1], icon('right')) : h('span')));
      };
      search.addEventListener('input', () => { st.q = search.value; const q = st.q.trim().toLowerCase(); const first = CH.find(c => (c[1] + ' ' + c[2].replace(/<[^>]+>/g, ' ')).toLowerCase().includes(q)); if (q && first) st.ch = first[0]; show(); });
      idx.append(search, h('div', { class: 'small muted', style: { margin: '2px 4px 8px' } }, 'Estás usando la versión de ' + dev + '.'), h('button', { class: 'btn sm', style: { margin: '0 4px 8px' }, onclick: () => { G.Help.resetTips(); toast('Las tarjetas «Cómo empezar» volverán a salir en cada editor'); } }, '💡 Volver a mostrar «Cómo empezar»'));
      v.append(h('div', { class: 'split' }, h('div', { class: 'col' }, idx, h('button', { class: 'btn', onclick: printAll }, icon('prog'), 'Imprimir / guardar el manual en PDF')), content));
      show();
    } };
  function printAll() {
    G.UI.printDoc('Manual de Armonía', doc => {
      const st = doc.createElement('style');
      st.textContent = "figure{margin:10px 0;break-inside:avoid}figure img{width:100%;border:1px solid #ccc;border-radius:8px}figure.phone{display:inline-block;width:31%;margin-right:2%;vertical-align:top}figcaption{font-size:11px;color:#666}body{font-family:'Segoe UI',Roboto,Arial,sans-serif;padding:30px;color:#111;line-height:1.5;max-width:860px;margin:auto}h1{font-size:30px}h2{margin-top:34px;border-bottom:2px solid #333;padding-bottom:4px;break-after:avoid}h4{margin:18px 0 6px}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border:1px solid #bbb;padding:5px 8px;text-align:left;vertical-align:top}kbd{border:1px solid #888;border-radius:4px;padding:0 5px;font-size:12px}code{background:#eee;padding:0 4px;border-radius:3px}.tip{background:#f3f3f3;padding:8px 12px;border-radius:6px}dt{font-weight:700;margin-top:10px}";
      doc.head.append(st);
      doc.body.innerHTML = '<h1>Manual de Armonía</h1><p>Windows y Android · ' + CH.map(c => c[1]).join(' · ') + '</p>' + CH.map(c => '<h2>' + c[1] + '</h2>' + c[2] + figs(c[0], location.origin + '/help-img/')).join('');
    });
  }
  // tarjeta «Cómo empezar» en cada editor (se cierra con «Entendido»)
  function howto(key, title, steps, ch) {
    const S = App.S; S.tips = S.tips || {};
    if (S.tips[key]) return null;
    const el = h('div', { class: 'howto fade-in' }, h('div', { class: 'howto-t' }, '💡 ' + title),
      h('ol', null, steps.map(x => h('li', { html: x }))),
      h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => { S.tips[key] = 1; App.save(); el.remove(); } }, 'Entendido'), h('button', { class: 'btn sm', onclick: () => G.Help.open(ch) }, '? Ver la ayuda completa')));
    return el;
  }
  App.screens.ayuda = screen;
  G.Help = { howto, resetTips() { App.S.tips = {}; App.save(); }, open(ch) { screen.st.ch = ch || (App.current === 'tablatura' ? ['tablatura', 'arpegios', 'rasgueos'][App.screens.tablatura.st.mode || 0] : BY_SCREEN[App.current]) || 'inicio'; screen.st.q = ''; App.go('ayuda'); }, chapters: CH };
})(window);
