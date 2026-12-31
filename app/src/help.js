// Manual de Armonía dentro de la app (Windows y Android): índice, buscador, ayuda por pantalla e impresión en PDF.
'use strict';
(function (G) {
  const { h, icon, toast } = G.UI; const App = G.App;
  const K = s => '<kbd>' + s + '</kbd>';

  const CH_ES = [
    ['inicio', 'Bienvenida', `
<p><b>Armonía</b> es un estudio de guitarra para aprender armonía y componer canciones: escalas, 775 progresiones por estilo, acordes prestados, círculo de quintas, afinador, un compositor de canciones, un editor de tablaturas y un editor de rasgueos. Suena con guitarras, bajo y batería reales.</p>
<p>Es <b>la misma aplicación en Windows y en Android</b> (móvil y tablet): mismas pantallas, mismas opciones y los mismos archivos para compartir. Toda la interfaz está en <b>español e inglés</b> (botón de idioma arriba).</p>
<h4>Las secciones</h4>
<ul>
<li><b>Inicio</b> (Windows): la pantalla de bienvenida. Elige lo que quieres hacer con una tarjeta grande, sigue con tu última canción o toca las <b>cuerdas animadas</b> pasando el ratón por encima (elige un acorde y pulsa <b>Rasguear</b>).</li>
<li><b>Componer</b>: tus canciones por bloques (verso, estribillo…), con acordes, letra, ritmos y tablatura.</li>
<li><b>Tablatura</b>: tres editores — frases y licks (con acordes de fondo y todas las técnicas), <b>arpegios</b> y <b>rasgueos</b>. También para bajo de 4 y 5 cuerdas.</li>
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
<p>Usa <b>Datos → ⟳ Sincronizar con otros dispositivos</b> (ver «Compartir y datos»). También puedes, en el equipo de origen, <b>Datos → Exportar todos mis datos</b> y en el otro <b>Datos → Importar y añadir</b>. Para una sola canción o tablatura usa <b>Compartir</b>.</p>`],

    ['basico', 'Primeros pasos', `
<h4>La pantalla</h4>
<ul>
<li><b>Windows y tablets:</b> las secciones están en la barra de la izquierda.</li>
<li><b>Móvil:</b> las secciones están en la barra de abajo.</li>
<li>Arriba a la derecha están los ajustes generales: <b>Notación</b> (C D E o Do Re Mi), <b>Sonido</b>, <b>Afinación</b>, <b>Cejilla</b>, <b>Datos</b>, <b>idioma</b> (ES / EN), pantalla completa y <b>? Ayuda</b>.</li>
</ul>
<h4>Sonido</h4>
<ul>
<li>Por seguridad, el sonido se activa al primer toque o clic: si no oyes nada al abrir, toca cualquier parte de la pantalla.</li>
<li><b>Sonido → Automático</b> elige la guitarra según el estilo: española (flamenco, bossa, clásica…), distorsionada (rock, metal…), eléctrica (blues, funk, jazz…) o acústica. También puedes fijar una.</li>
<li>La barrita de colores de la izquierda (en Windows) es el medidor de nivel.</li>
</ul>
<h4>Idioma</h4>
<p>El botón <b>ES / EN</b> cambia toda la app entre español e inglés. Armonía empieza siempre en español; tu elección se recuerda.</p>
<h4>Afinación</h4>
<p><b>Afinación</b> cambia la afinación de la guitarra en toda la app: estándar, medio tono abajo, un tono abajo, <b>Drop D</b>, Drop C♯, Drop C, <b>DADGAD</b>, <b>Open G</b>, Open D, Open E, Open A y Open C. Los diagramas de acordes, las tablaturas y el sonido se adaptan: Armonía busca la forma más cómoda de cada acorde en las cuerdas nuevas.</p>
<h4>Cejilla y «sin barra»</h4>
<p><b>Cejilla</b> pone un capo virtual: los acordes suenan en su tono real y se dibujan con la forma que tocas sobre la cejilla. <b>Sin barra</b> prefiere acordes abiertos y formas en las cuerdas agudas, sin cejilla.</p>
<h4>Guardado</h4>
<p>Todo se guarda solo: canciones, tablaturas, rasgueos, progresiones y ritmos propios. No hace falta pulsar «guardar» salvo para poner nombre o añadir a tus bibliotecas.</p>`],

    ['componer', 'Componer canciones', `
<p>Una canción es una serie de <b>secciones</b> (Intro, Verso, Pre-estribillo, Estribillo, Puente, Solo, Interludio, Outro). Cada sección tiene sus <b>compases</b>, y en cada compás pones uno o dos acordes y la letra.</p>
<h4>🎤 Voz que canta tu letra</h4>
<ul>
<li>Pulsa <b>🎤 Voz</b> y <b>pega la letra entera</b>: Armonía la coloca sola sobre tu música, cada estrofa en una sección cantada (o en la que pongas encima: [Verso], [Estribillo], [Puente]) y cada verso repartido por los compases según sus sílabas. Los estribillos que falten repiten la letra del estribillo. También puedes escribirla en la casilla «letra…» de cada compás.</li>
<li>Armonía <b>inventa una melodía</b> para tu letra con tus acordes, tu tonalidad y tu tempo: separa las sílabas, pone la acentuada en el pulso y termina cada frase en una nota larga. <b>🎲</b> da otra melodía (para toda la canción o solo una sección). Elige voz de mujer o de hombre.</li>
<li>Con <b>Oír la melodía guía</b>, al reproducir la canción una voz sencilla canta la melodía (las vocales de la letra) sobre tu música.</li>
<li>Para una voz real con IA: exporta <b>Voz con letra (MusicXML)</b> y la <b>Música sin voz (WAV)</b>, ábrelos en <b>OpenUtau</b> (gratis) o <b>Synthesizer V</b>, elige una voz que cante en español y exporta la voz en WAV.</li>
<li>Pulsa <b>Cargar la voz cantada</b>: se guarda con la canción y suena a tiempo con tu música (también al escuchar solo una sección). Puedes ajustar su volumen y adelantarla o atrasarla en milisegundos.</li>
<li><b>En el PC, voz con IA en segundo plano:</b> en 🎤 Voz pulsa <b>Instalar la voz con IA (gratis)</b> una vez: se abre un instalador que descarga Python, el motor DiffSinger y la voz CHiAKi (2–3 GB) y la prepara para tu tarjeta gráfica (NVIDIA con CUDA; otras con DirectML). Al terminar oirás una prueba cantada. Después, <b>Cantar mi canción con IA</b> hace que la voz cante tu letra con tu melodía sobre tu música, y queda guardada en la canción. Crédito: «Vocal: CHiAKi (DiffSinger)».</li>
<li><b>Tu voz clonada (PC):</b> en 🎤 Voz → «Tu voz clonada», instala el clon una vez (gratis, unos 5 GB), pulsa <b>Grabar mi voz</b> y habla o canta de 10 a 30 segundos sin música. Con «Cantar con mi voz» activado, «Cantar mi canción con IA» hace que la canción la cante tu propia voz (la melodía no cambia; la octava se ajusta sola o la eliges tú). Clona solo tu voz o la de alguien que te dé permiso. Motor: Seed-VC (GPL-3.0).</li>
<li><b>MP3 para WhatsApp:</b> Exportar ▾ → <b>MP3 (para WhatsApp)</b> lo guarda en MP3 (pesa unas diez veces menos que el WAV), y <b>📲 Compartir MP3 (WhatsApp, correo…)</b> —o Compartir → <b>Canción en MP3</b>— abre el menú de compartir para mandarlo por WhatsApp, correo, Telegram… En el PC lo guarda y lo adjuntas tú. Si hay voz cantada, va mezclada.</li>
<li><b>Exportar la canción con voz:</b> «Exportar canción con voz (WAV)» en 🎤 Voz, o Exportar ▾ → WAV: la música y la voz cantada mezcladas en un solo archivo.</li>
<li>En el móvil y la tablet no hace falta instalar nada: abre la canción compartida (.armonia) y la voz cantada suena con ▶.</li>
<li>Si una palabra se parte mal en sílabas, sepárala con guiones en la letra: <i>a-mor</i>.</li>
</ul>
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
<li><b>Pistas de la canción</b> (panel debajo de los compases): cinco carriles, <b>Acordes, Arpegios, Licks, Baterías y Bajos</b>, con una casilla por compás. Toca una o varias casillas de un carril (<b>Mayús+clic</b> para un tramo, <b>Ctrl+clic</b> para sumar o quitar; en el móvil cada toque suma) y pulsa <b>Poner en los N compases</b>: se rellena solo lo elegido, repitiendo la pista si es más corta. Así un arpegio puede sonar solo en algunos compases, y <b>🔇 Sin guitarra</b> deja compases sin acordes. <b>Quitar</b> lo borra de lo elegido. Con clic derecho tienes el menú rápido. Cada pista se compone aparte en <b>Tablatura</b> y se guarda con 💾.</li>
<li><b>Pistas de toda la canción</b> (arriba, junto al título): <b>Acordes, Fraseo, Bajo, Batería y Voz</b>, cada una con <b>M</b> (silenciar), <b>S</b> (solo) y volumen. Pulsa S en Bajo y ▶ para oír solo el bajo de principio a fin; «Todas» vuelve a la mezcla completa. Componer funciona como el <b>máster</b>: aquí se junta todo lo compuesto en Tablatura, y al exportar (MP3, WAV) o compartir se usa esta mezcla, con sus volúmenes y lo que esté silenciado.</li>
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
<li><b>MIDI</b> (guitarra, bajo, melodía y batería en pistas separadas), <b>WAV</b> (audio con las guitarras reales) y <b>MusicXML</b> (cifrado, secciones y letra para Guitar Pro, MuseScore o TuxGuitar).</li>
<li><b>Compartir</b>: ver el capítulo «Compartir y datos».</li>
<li>${K('Ctrl')}+${K('Z')} deshacer · ${K('Ctrl')}+${K('Y')} rehacer · ${K('Supr')} vaciar compás · flechas: cambiar de compás.</li>
</ul>`],

    ['tablatura', 'Tablatura: frases y licks', `
<p>La sección <b>Tablatura</b> tiene tres editores: <b>✎ Frases y licks</b>, <b>🎸 Arpegios</b> y <b>⇅ Rasgueos</b>. Este capítulo explica el primero: escribir <b>arpegios, frases, licks, melodías y armonías</b>. Funciona <b>como Guitar Pro</b>: partitura y tablatura juntas en el centro, la barra de figuras y técnicas a la izquierda (arriba en el móvil) y el mástil abajo.</p>
<h4>La pantalla (como Guitar Pro)</h4>
<ul>
<li><b>Arriba:</b> ▶, nombre, tempo, compás, tonalidad, escala e instrumento (en el móvil, en <b>⚙ Tono y compás</b>), deshacer, Guardar, <b>Archivo ▾</b> (mis frases, nueva, exportar PDF, MusicXML, MIDI, WAV, compartir) y <b>🎤 Grabar ▾</b>.</li>
<li><b>Barra de herramientas:</b> <b>Figura</b> (redonda… semifusa, puntillo, tresillo, silencio), <b>Técnica</b> (ligado, slide, bend, vibrato, palm mute, muteada, armónico, tapping, acento, nota fantasma, rasgueo) y <b>Editar</b> (insertar, borrar, avanzar solo, ver/ocultar partitura 𝄚, ver escala).</li>
<li><b>Centro:</b> pentagrama con clave, armadura, figuras, plicas y barras, y debajo la tablatura. Toca una nota en cualquiera de los dos para poner el cursor.</li>
<li><b>Abajo:</b> el mástil (toca un traste para escribir la nota) y, en tablet y móvil, el teclado de trastes 0–24.</li>
</ul>
<h4>Escribir con el teclado (atajos de Guitar Pro)</h4>
<ul>
<li><b>Números</b>: traste en la cuerda del cursor (dos cifras seguidas para 10–24). El cursor no avanza solo: pulsa <b>→</b> para pasar al siguiente tiempo.</li>
<li><b>← →</b> tiempo · <b>↑ ↓</b> cuerda · <b>Ctrl+← →</b> compás · <b>Inicio / Fin</b>.</li>
<li><b>+</b> acorta la figura y <b>−</b> la alarga · <b>.</b> puntillo · <b>/</b> tresillo · <b>R</b> silencio.</li>
<li>Técnicas: <b>H</b> ligado, <b>S</b> slide, <b>B</b> bend, <b>V</b> vibrato, <b>P</b> palm mute, <b>X</b> muteada, <b>L</b> ligadura, <b>T</b> tapping, <b>A</b> acento, <b>O</b> nota fantasma, <b>&lt;</b> armónico.</li>
<li><b>Insert</b> añade un tiempo · <b>Supr</b> borra · <b>Espacio</b> reproduce · <b>Ctrl+Z / Ctrl+Y</b> deshacer y rehacer.</li>
<li>Si una figura no cabe en el compás, Armonía la ajusta sola para que el compás siempre cuadre.</li>
<li><b>Ver escala</b>: las notas de la tonalidad y escala elegidas, en color y con su intervalo.</li>
<li><b>Con el micrófono (opcional):</b> <b>🎤</b> te deja tocar la frase con tu guitarra y las notas se escriben solas: <b>por compases</b> (desde el compás del cursor, sustituyendo lo que haya; con «Escribir y grabar el compás siguiente» vas grabando ideas compás a compás), <b>al final</b> de la tablatura o <b>donde está el cursor</b>. En la ventana de grabación ves la <b>escala en el mástil</b> (y las notas del acorde de fondo). Ver «Tocar con la guitarra».</li>
</ul>
<h4>Guitarra o bajo</h4>
<p><b>Instrumento</b> cambia la tablatura entre <b>Guitarra</b>, <b>Bajo 4</b> (Mi La Re Sol) y <b>Bajo 5</b> (Si Mi La Re Sol). Las cuerdas, el mástil, el sonido y las exportaciones se adaptan; las notas que ya tenías pasan a las cuerdas nuevas.</p>
<h4>Una frase, un lick o un arpegio por cada acorde de tu canción</h4>
<ol class="steps">
<li>En Componer pulsa <b>✎ Frase o arpegio por acorde</b> (o aquí, <b>🎵 Sobre mi canción</b>). Pasan <b>todos los acordes</b> de la canción: un compás por cada compás, con el nombre de cada sección.</li>
<li>Toca el acorde de un compás (debajo de la tablatura) y elige: <b>✎ Escribir aquí</b>, <b>🎤 Tocarlo con la guitarra</b>, <b>♪ Lick de la biblioteca</b> (se adapta al acorde) o <b>🎸 Arpegiarlo</b> (eliges el patrón). Cada compás puede llevar algo distinto.</li>
<li>Con <b>🎤 Grabar con la guitarra</b> tocas directamente desde el compás del cursor uno o varios compases; si activas «Oír los acordes mientras toco» (con auriculares) suenan los acordes de la canción mientras tocas.</li>
<li>Pulsa <b>Guardar en la canción</b>: cada frase va a su compás en Componer. Puedes elegir que en esos compases se quite el rasgueo para que suene solo tu frase o arpegio.</li>
</ol>
<p>En <b>🎸 Arpegios</b>, <b>Todos los acordes de mi canción</b> hace lo mismo con arpegios de verdad: da a cada acorde su propio patrón y «Usar en Componer» lo pone en cada compás.</p>
<h4>Pistas: guitarra, acordes, bajo y batería</h4>
<p>Debajo de la barra de arriba está la fila <b>Pistas</b>. Cada pista tiene <b>M</b> (silenciar), <b>S</b> (solo: que suene solo esa, o las que tengan S) y su volumen. Así compones <b>por pistas</b>, aparte de Componer: <b>✎ Acordes</b> elige los acordes compás a compás (sonando en rasgueo o arpegio), <b>✎ Guitarra</b> tu frase o lick, <b>✎ Bajo</b> (con sonido de bajo) y <b>✎ Batería</b>. ▶ lo toca todo de principio a fin; con S oyes una sola. Al terminar, <b>Guardar en la canción</b> o <b>Usar en Componer</b> lo junta todo en tu canción, compás a compás: la <b>frase o lick</b>, los <b>acordes</b> que elegiste con su <b>rasgueo</b> o <b>arpegio</b>, el <b>bajo</b> y la <b>batería</b>. Si la pista Acordes está en M, donde hay frase suena solo la frase. Así puedes editar oyendo solo tu frase, solo el bajo o solo la batería.</p>
<ul>
<li><b>✎ Bajo</b>: el bajo se edita en la <b>tablatura de guitarra</b>, igual que una frase (cuerdas E A D G), y suena como un bajo, una octava más grave. La primera vez te escribe el bajo que tocaría Armonía con tus acordes de fondo: cámbialo a tu gusto. Debajo aparece también la <b>tablatura de bajo de 4 cuerdas</b> (Mi La Re Sol) con las mismas notas: puedes editar en cualquiera de las dos y se sincronizan solas (toca una casilla y escribe el traste con el teclado, con los botones 0–12 o en el mástil). Debajo de cada nota aparece su nombre en cifrado americano (C, D, E…), y el mástil muestra en las 4 cuerdas graves las notas de la escala con ese mismo cifrado.</li>
<li><b>✎ Batería</b>: una rejilla por compás con <b>bombo, caja y charles</b>. Viene hecha con la batería del ritmo; toca una casilla para pasar de suave a fuerte y a vacía. «Original» la devuelve como era y «⇐ Copiar» copia el compás anterior.</li>
<li><b>Acordes / Arpegio</b> (en la pista Acordes): elige si los acordes de fondo suenan <b>rasgueados</b> o en el <b>arpegio</b> que elijas (🎸). Tu frase o lick va aparte, en su propia pista. Al guardar en la canción, esos compases tocan el arpegio y conservan tu frase.</li>
<li><b>✎ Guitarra</b> vuelve a tu frase. <b>Guardar en la canción</b> (o «Usar en Componer») lleva también tu bajo y tu batería a esos compases de la canción.</li>
</ul>
<h4>Mis pistas: bajos, guitarras, baterías, acordes, arpegios y rasgueos</h4>
<p>Arriba en Tablatura tienes una pestaña para cada cosa: <b>✎ Frases y licks</b>, <b>🎸 Arpegios</b>, <b>⇅ Rasgueos</b>, <b>🥁 Baterías</b> y <b>🎸 Bajos</b>. Los rasgueos se guardan en <b>Mis rasgueos</b>. El botón dorado <b>➜ A mi canción</b> lleva todo lo compuesto a tu canción, y en Componer los carriles de Pistas de la canción incluyen también <b>Rasgueos</b>.</p>
<p>Compón cada parte por su lado: <b>Archivo → Componer un bajo nuevo / una batería nueva</b>, o en la pestaña 🎸 Arpegios. En la fila Pistas, el botón <b>💾</b> de cada pista la guarda en su biblioteca: el bajo en <b>Mis bajos</b>, la frase o lick en <b>Mis guitarras</b>, la batería en <b>Mis baterías</b>, los acordes en <b>Mis acordes</b> y los arpegios en <b>Mis arpegios</b>. <b>📚 Mis pistas</b> las muestra todas para cargarlas, abrirlas, renombrarlas o borrarlas. Luego, en Componer, las colocas en los carriles de <b>Pistas de la canción</b>.</p>
<h4>Guitarra MIDI (Fishman TriplePlay)</h4>
<p>En el PC puedes componer tocando una <b>guitarra MIDI</b>. Conecta el receptor USB de la TriplePlay y pulsa <b>🎸 MIDI</b> junto a «🎤 Grabar». La TriplePlay manda cada cuerda por su canal, así que Armonía sabe la <b>cuerda y el traste exactos</b> (si tu modelo numera al revés, cambia «Canal 1 es»). Con otro aparato MIDI elige «Por nota».</p>
<ul>
<li><b>Escribir al tocar</b>: cada nota (o acorde) se escribe en la casilla elegida con la figura elegida y se pasa a la siguiente.</li>
<li><b>Grabar en tiempo real</b>: suena un compás de claqueta, tocas y se escribe ajustado a negras, corcheas o semicorcheas.</li>
<li><b>Para el bajo</b>: pulsa antes <b>✎ Bajo</b> en Pistas. Lo que toques en las cuatro cuerdas graves se escribe en la tablatura de guitarra y en la de bajo de 4 cuerdas a la vez, y suena una octava más grave.</li>
</ul>
<h4>Acordes de fondo: la melodía va encima de los acordes</h4>
<ol>
<li>Pulsa <b>Acordes de fondo</b> y elige <b>Una progresión de la app…</b> (por estilo y dificultad, en tu tonalidad) o los acordes de <b>tu canción</b>. Toca cada acorde para cambiar su forma.</li>
<li>Elige cuánto dura cada acorde (1 o 2 compases), el <b>acompañamiento</b> (cualquier ritmo, arpegio o rasgueo), el bajo y el volumen.</li>
<li>Los acordes aparecen <b>debajo de tu tablatura</b>, con su diagrama, y suenan al reproducir. En el mástil se ve siempre la <b>escala de la tónica</b> (la tonalidad de la tablatura), fija: no cambia con cada acorde.</li>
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
<li><b>PDF</b> (tablatura con la forma del acorde encima de cada compás), <b>MIDI</b>, <b>WAV</b>, <b>Guitar Pro / MusicXML</b> (pentagrama + tablatura con la afinación y las técnicas) y <b>Compartir</b>.</li>
</ul>
<p class="tip">En las tablaturas de Componer, Progresiones y Prestados, los licks, fraseos y melodías van en su propia línea <b>«Melodía» encima</b> de la tablatura de los acordes.</p>
<h4>Atajos del editor</h4>
<p>${K('0')}–${K('9')} traste · ${K('↑')}${K('↓')} cuerda · ${K('←')}${K('→')} columna · ${K('Supr')} borrar · ${K('.')} puntillo · ${K('R')} silencio · ${K('+')}/${K('−')} figura · ${K('Insert')} columna nueva · ${K('Espacio')} reproducir · ${K('Ctrl')}+${K('Z')}/${K('Y')} deshacer/rehacer · ${K('Ctrl')}+${K('C')}/${K('V')} copiar/pegar columna.</p>`],

    ['arpegios', 'Editor de arpegios', `
<p>En <b>Tablatura → 🎸 Arpegios</b> diseñas tus propios patrones de arpegio en una rejilla y los oyes sobre los acordes que quieras.</p>
<p><b>La forma más sencilla:</b> pulsa uno de <b>Empieza rápido</b> (Ascendente, Travis, Bajo + pinza…), toca las casillas para cambiarlo y dale a ▶. Abajo, en <b>Arpegios de tu canción</b>, pulsa <b>✎ Editar este</b> para abrir el arpegio de una parte o <b>⇩ Poner aquí el mío</b> para ponerlo en esa parte (también cambia un rasgueo por tu arpegio). Es opcional.</p>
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
<p><b>Guardar en Mis ritmos</b> lo deja disponible en todos los selectores de ritmo; <b>Usar en Componer</b> lo pone como ritmo de la sección elegida de tu canción.</p>
<p><b>Rasgueos de tu canción</b> (abajo): pulsa <b>✎ Editar este</b> en una parte para abrir su rasgueo, cámbialo y pulsa <b>⇩ Poner aquí el mío</b>. Es opcional; conserva el bajo y la batería de ese ritmo. Las partes con arpegio se cambian en 🎸 Arpegios.</p>`],

    ['microfono', 'Tocar con la guitarra (micrófono)', `
<p>Armonía puede <b>escucharte</b> por el micrófono del móvil, la tablet o el PC y escribir lo que tocas. El micrófono es siempre <b>opcional</b>: solo se enciende cuando pulsas un botón 🎤. Funciona mejor con la guitarra cerca del micrófono, en un sitio tranquilo y tocando limpio.</p>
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
<p><b>Sentido del rasgueo</b> (en la ventana de grabación): <b>Automático</b> sigue el movimiento de la mano como un péndulo (abajo en los tiempos, arriba entre ellos) y usa el sonido de las cuerdas graves para detectar excepciones; <b>Todo hacia abajo</b> para punk, metal o rasgueos solo hacia abajo; <b>Alterno (↓↑)</b> fuerza el péndulo estricto. Siempre puedes corregirlo en el campo del rasgueo o en el editor de rasgueos. En <b>⇅ Rasgueos</b> también hay un botón <b>🎤 Grabar con la guitarra</b>.</p>
<h4>Una melodía, un lick o un arpegio</h4>
<ol class="steps">
<li>En <b>Tablatura → Frases y licks</b>, coloca el cursor donde quieras y pulsa <b>🎤 Grabar con la guitarra</b>.</li>
<li>Toca nota a nota al ritmo de la claqueta. Armonía detecta cada nota (aunque las anteriores sigan sonando, como en un arpegio) y la coloca en la cuerda y traste más cómodos.</li>
<li>Revisa la lista, pulsa ▶ para oírla y <b>Escribir en la tablatura</b>. Después puedes cambiar cualquier nota de cuerda, añadir bends o ligados.</li>
</ol>
<p>En <b>Cómo vas a tocar</b> elige <b>Nota a nota (melodía, lick)</b> para frases y solos: Armonía sigue el tono de tu guitarra en el tiempo y escribe también los <b>ligados</b> (hammer-on y pull-off), los <b>slides</b>, los <b>bends</b> (y bend y soltar) y el <b>vibrato</b>, aunque no haya golpe de púa. Usa <b>Dejando sonar (arpegio)</b> cuando las notas se solapan.</p>
<p><b>¿Dónde tocabas en el mástil?</b> El sonido dice qué nota es, pero no en qué cuerda la tocaste (un Do4 es el traste 1 de la 2ª o el traste 5 de la 3ª). Tras grabar, elige la zona donde tenías la mano (al aire, traste 3, 5, 7, 9 o 12) y la tablatura se escribe con tus trastes. Se recuerda para la próxima vez.</p>
<p><b>💾 Guardar el audio de esta toma</b> guarda lo que llegó al micrófono en un archivo WAV, por si quieres revisarlo o enviarlo para mejorar el reconocimiento.</p>
<p><b>Empieza a escribir</b>: con <b>En la primera nota que toques</b> (recomendado) no se escribe el silencio del principio aunque tardes en empezar: tu primera nota cae en el primer tiempo y el resto mantiene su ritmo. Si la frase empieza con silencios a propósito (una anacrusa, una entrada a contratiempo), elige <b>Respetando los silencios</b> y sigue la claqueta, mejor con auriculares. En los dos casos los bends, ligados y slides que hagas en la guitarra se escriben en la tablatura, en la misma cuerda que la nota anterior. Cada nota dura en la rejilla lo que sonó en tu guitarra: si la apagas antes, se escribe el silencio que queda hasta la siguiente.</p>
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
<li><b>Guitar Pro / MusicXML</b>: un archivo <code>.musicxml</code> que se abre en Guitar Pro, MuseScore, TuxGuitar, Sibelius o Finale. Las tablaturas van como pentagrama + tablatura con su afinación y técnicas (bends, ligados, slides, armónicos, palm mute…); las canciones, con el cifrado, las secciones y la letra.</li>
</ul>
<h4>Abrir lo que te envían</h4>
<ul>
<li><b>Android</b>: toca el archivo <code>.armonia</code> en WhatsApp, Gmail o Archivos y ábrelo con Armonía. También puedes compartir el código a Armonía.</li>
<li><b>Windows y Android</b>: Componer → <b>Mis canciones → Abrir compartida</b> (o Tablatura → Mis frases → Abrir compartida): elige el archivo o pega el código.</li>
</ul>
<h4>Sincronizar entre dispositivos</h4>
<p><b>Datos → ⟳ Sincronizar con otros dispositivos</b> (o <b>⟳ Sincronizar</b> en Inicio) mantiene iguales tus canciones, frases, ritmos y progresiones en el PC, el móvil y la tablet, <b>sin cuentas</b>:</p>
<ul>
<li><b>☁️ Automática con una carpeta en la nube</b> (Windows): elige tu carpeta de OneDrive, Google Drive o Dropbox. Armonía guarda ahí una copia cada vez que cambias algo y, al abrirse, recoge lo que hayas hecho en otros ordenadores.</li>
<li><b>📲 Con el móvil o la tablet</b>: <b>Enviar copia</b> (Drive, WhatsApp, correo…) y en el otro dispositivo abre el archivo o pulsa <b>Abrir copia recibida</b>.</li>
<li>Las copias se <b>juntan</b>: de cada canción o tablatura se queda la versión más reciente y no se borra nada.</li>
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
<p>Muestras de instrumentos: University of Iowa Musical Instrument Samples (guitarra acústica), Karoryfer Samples (guitarra eléctrica y bajo) y Freesound (guitarra española), recopiladas en tonejs-instruments (licencia MIT). Tipografías Outfit e Inter (SIL Open Font License). Arrastrar con el dedo: mobile-drag-drop (MIT). MP3: lamejs (LGPL-3.0, en vendor/lame.min.js).</p>`]
  ];
  const CH_EN = [
  ['inicio', 'Welcome', `
<p><b>Armonía</b> is a guitar studio for learning harmony and composing songs: scales, 775 progressions by style, borrowed chords, circle of fifths, tuner, a song composer, a tablature editor and a strum editor. It sounds with real guitars, bass and drums.</p>
<p>It is <b>the same app on Windows and Android</b> (phone and tablet): same screens, same options and the same files to share. The whole interface is available in <b>English and Spanish</b> (top bar → language button).</p>
<h4>The sections</h4>
<ul>
<li><b>Home</b> (Windows): the welcome screen. Choose what you want to do with a big card, continue with your last song or play the <b>animated strings</b> by hovering over them (choose a chord and press <b>Strum</b>).</li>
<li><b>Compose</b>: your songs in blocks (verse, chorus…), with chords, lyrics, rhythms and tablature.</li>
<li><b>Tablature</b>: three editors — phrases and licks (with backing chords and every technique), <b>arpeggios</b> and <b>strums</b>. Also for 4 and 5-string bass.</li>
<li><b>Scales</b>: any scale or mode on the fretboard, with notes, intervals and chords.</li>
<li><b>Progressions</b>: 48 styles and 775 progressions sorted by difficulty, with rhythms, phrases and tablature.</li>
<li><b>Borrowed</b>: build progressions with modal interchange, secondary dominants and substitutes.</li>
<li><b>Ideas by style</b>: tips for creating progressions in each of the 48 styles, the most used chords, model progressions, a button to <b>invent</b> new progressions in the style and the <b>modulations</b> to change key (also with the <b>🔀 Modulate</b> button in Compose).</li>
<li><b>Fifths</b>: the interactive circle of fifths.</li>
<li><b>Tuner</b>: with the microphone or by ear.</li>
<li><b>Studio</b>: record progressions and strums with the guitar, export, your own chords and arpeggios, and ear training.</li>
</ul>
<p>On Windows, the <b>Simple / Full</b> button at the top hides or shows the advanced options in the top bar (notation, capo and data). Alt+0 goes back Home.</p>
<p>The <b>💡 Tips</b> button (bottom right) looks at what you're doing on each screen —your song, your phrase or riff, your arpeggio or your strum— and gives you concrete tips to improve it, plus general tips for that section.</p>
<p class="tip">Tip: the <b>? Help</b> button at the top always opens the chapter for the screen you're on.</p>`],
  ['guia', 'Quick guide: your first song in 5 minutes', `
<ol class="steps">
<li><b>Open Compose</b> (it's the first section). Press <b>Compose for me</b>, choose a style and <b>Compose</b>: you now have a complete song with intro, verses and choruses.</li>
<li><b>Listen to it</b> with ▶. Below you'll see the tablature of the whole song and the fretboard lighting up what's playing.</li>
<li><b>Make it yours</b>: tap a block (Verse, Chorus…) and change its chords by dragging them from the palette. The «Suggested» tab tells you which chord usually comes next. Write the lyrics under each bar.</li>
<li><b>Add a solo</b>: go to <b>Tablature</b>, press <b>Backing chords → A progression from the app…</b>, write your melody by tapping the fretboard (or play it on your guitar with 🎤) and press <b>Use in Compose</b>.</li>
<li><b>Share it</b>: in Compose press <b>Share → Send the song</b> (WhatsApp, email…), <b>Songbook / PDF</b> to print the tablature with the chords, or <b>MusicXML</b> to open it in Guitar Pro or MuseScore.</li>
</ol>
<p class="tip">Each editor has a «How to start» card at the top with three steps. If you close it, you can get it back here, in Help.</p>`],
  ['instalar', 'Install and update', `
<h4>Windows (10 and 11, 64-bit)</h4>
<ol>
<li>Install it from the <b>Microsoft Store</b> (it updates by itself), or run the installer <code>Armonia-…-Setup.exe</code>, or unzip <code>Armonia-…-Windows-x64.zip</code> wherever you like.</li>
<li>Open <b>Armonía</b> from the Start menu (or <b>Armonia.exe</b> inside the <i>Armonia</i> folder).</li>
<li>With the zip, the first time Windows may say «Windows protected your PC»: press <b>More info → Run anyway</b>.</li>
</ol>
<p><b>Update:</b> the Store version updates automatically; otherwise install the new version over the old one. Your songs, tablatures and rhythms are kept (they're stored in your user profile, not in the folder).</p>
<h4>Android (phone and tablet)</h4>
<ol>
<li>Install it from <b>Google Play</b>, or copy <code>Armonia-…-Android.apk</code> to the device (cable, Drive, WhatsApp…) and tap it.</li>
<li>With the APK, if asked, allow <b>installing apps from unknown sources</b> for the app you open it from.</li>
<li>It installs as <b>«Armonía»</b>.</li>
</ol>
<p><b>Update:</b> install the new version over the old one; your data is kept.</p>
<h4>Moving your things from one device to another</h4>
<p>Use <b>Data → ⟳ Sync with other devices</b> (see «Share and data»). You can also use <b>Data → Export all my data</b> on the source device and <b>Data → Import and add</b> on the other one. For a single song or tablature use <b>Share</b>.</p>`],
  ['basico', 'Getting started', `
<h4>The screen</h4>
<ul>
<li><b>Windows and tablets:</b> the sections are in the bar on the left.</li>
<li><b>Phone:</b> the sections are in the bar at the bottom.</li>
<li>At the top right are the general settings: <b>Language</b>, <b>Notation</b> (C D E or Do Re Mi), <b>Sound</b>, <b>Tuning</b>, <b>Capo</b>, <b>Data</b>, full screen and <b>? Help</b>.</li>
</ul>
<h4>Language</h4>
<p>The <b>EN / ES</b> button switches the whole app between English and Spanish. Armonía starts in Spanish by default; your choice is remembered.</p>
<h4>Sound</h4>
<ul>
<li>For safety, sound turns on at the first tap or click: if you hear nothing when opening, tap anywhere on the screen.</li>
<li><b>Sound → Automatic</b> chooses the guitar by style: Spanish (flamenco, bossa, classical…), distorted (rock, metal…), electric (blues, funk, jazz…) or acoustic. You can also fix one.</li>
<li>The little colored bar on the left (on Windows) is the level meter.</li>
</ul>
<h4>Tuning</h4>
<p><b>Tuning</b> changes the guitar tuning for the whole app: standard, half step down, whole step down, <b>Drop D</b>, Drop C♯, Drop C, <b>DADGAD</b>, <b>Open G</b>, Open D, Open E, Open A and Open C. Chord diagrams, tablatures and playback adapt to the tuning: Armonía looks for the most comfortable shape of each chord on the new strings.</p>
<h4>Capo and «no barre»</h4>
<p><b>Capo</b> puts a virtual capo on: chords sound at their real pitch and are drawn with the shape you play over the capo. <b>No barre</b> prefers open chords and shapes on the high strings, without barre.</p>
<h4>Saving</h4>
<p>Everything saves automatically: songs, tablatures, strums, progressions and your own rhythms. You don't need to press «save» except to give something a name or add it to your libraries.</p>`],
  ['componer', 'Composing songs', `
<p>A song is a series of <b>sections</b> (Intro, Verse, Pre-chorus, Chorus, Bridge, Solo, Interlude, Outro). Each section has its <b>bars</b>, and in each bar you put one or two chords and the lyrics.</p>
<h4>🎤 A voice that sings your lyrics</h4>
<ul>
<li>Press <b>🎤 Voice</b> and <b>paste all the lyrics</b>: Armonía places them over your music by itself, each verse in a sung section (or the one you name above it: [Verse], [Chorus], [Bridge]) and each line spread over the bars by its syllables. Missing choruses repeat the chorus lyrics. You can also type them in the “lyrics…” box of each bar.</li>
<li>Armonía <b>invents a melody</b> for your lyrics over your chords, key and tempo: it splits syllables, puts the stressed one on the beat and ends each phrase on a long note. <b>🎲</b> gives another melody (whole song or one section). Choose a female or male voice.</li>
<li>With <b>Hear the guide melody</b>, a simple voice sings the melody (the vowels of the lyrics) over your music when you play the song.</li>
<li>For a real AI voice: export <b>Voice with lyrics (MusicXML)</b> and the <b>Music without voice (WAV)</b>, open them in <b>OpenUtau</b> (free) or <b>Synthesizer V</b>, choose a voice and export the voice as WAV.</li>
<li>Press <b>Load the sung voice</b>: it is saved with the song and plays in time with your music (also when playing one section). You can set its volume and nudge it earlier or later in milliseconds.</li>
<li><b>On the PC, AI voice in the background:</b> in 🎤 Voice press <b>Install the AI voice (free)</b> once: an installer downloads Python, the DiffSinger engine and the CHiAKi voice (2–3 GB) and sets it up for your graphics card (NVIDIA with CUDA; others with DirectML). At the end you will hear a sung test. Then <b>Sing my song with AI</b> makes the voice sing your lyrics with your melody over your music, saved in the song. Credit: “Vocal: CHiAKi (DiffSinger)”.</li>
<li><b>Your cloned voice (PC):</b> in 🎤 Voice → “Your cloned voice”, install the clone once (free, about 5 GB), press <b>Record my voice</b> and speak or sing for 10 to 30 seconds with no music. With “Sing with my voice” on, “Sing my song with AI” makes your own voice sing the song (the melody stays; the octave adjusts by itself or you choose it). Only clone your own voice or that of someone who gives you permission. Engine: Seed-VC (GPL-3.0).</li>
<li><b>MP3 for WhatsApp:</b> Export ▾ → <b>MP3 (for WhatsApp)</b> saves it as MP3 (about ten times smaller than WAV), and <b>📲 Share MP3 (WhatsApp, email…)</b> —or Share → <b>Song as MP3</b>— opens the share menu to send it by WhatsApp, email, Telegram… On PC it saves it and you attach it. If there's a sung voice, it's mixed in.</li>
<li><b>Export the song with voice:</b> “Export song with voice (WAV)” in 🎤 Voice, or Export ▾ → WAV: the music and the sung voice mixed into one file.</li>
<li>On phones and tablets nothing needs installing: open the shared song (.armonia) and the sung voice plays with ▶.</li>
<li>If a word is split wrongly into syllables, split it with hyphens in the lyrics: <i>to-night</i>.</li>
</ul>
<h4>Song details (top)</h4>
<ul>
<li>Title (type over it), <b>key</b> with − / + to transpose a half step, <b>mode</b> (major, minor or others), <b>style</b> and <b>tempo</b>.</li>
<li>When you change style, each section gets a suitable rhythm: arpeggiated verse, chorus with full strum, half-time bridge…</li>
<li>▶ plays the whole song; <b>Section</b> repeats only the selected section; <b>Repeat song</b> puts it in a loop.</li>
</ul>
<h4>Structure</h4>
<ul>
<li>The colored blocks are the sections. <b>Drag them</b> to change the order.</li>
<li><b>+ Section</b> adds a new one or repeats an existing one.</li>
<li>Right-click (on a phone, long press) on a block: rename, duplicate, move, change type or delete.</li>
</ul>
<h4>Bars</h4>
<ul>
<li><b>Without dragging (ideal on tablets and phones):</b> tap a bar and <b>Choose chord</b> opens. Tap a chord to hear it and again (or «Set») to set it. Tabs: Suggested, From the key, Borrowed and color, and <b>Any chord</b> (you choose the note).</li>
<li>Below you have <b>every chord type</b> for that note: triads, sevenths (7, maj7, m7, m7♭5, °7, m(maj7), 7sus4), sixths, sus2/sus4 and ninths (add9, 9, m9, maj9, 7♭9, 7♯9, m11, 13).</li>
<li>Turn on «Then continue with the next bar» to fill the section bar by bar without closing the window.</li>
<li>You can also <b>drag</b> a chord from the palette to a bar, or choose a bar and tap a palette chord.</li>
<li>Drag a chord from one bar to another to move it; with <kbd>Ctrl</kbd> it's copied.</li>
<li><b>Song tracks</b> (panel below the bars): five lanes, <b>Chords, Arpeggios, Licks, Drums and Bass</b>, one cell per bar. Tap one or several cells in a lane (<b>Shift+click</b> for a range, <b>Ctrl+click</b> to add or remove; on a phone each tap adds) and press <b>Put in the N bars</b>: only the selection is filled, repeating the track if it's shorter. So an arpeggio can play in just some bars, and <b>🔇 No guitar</b> leaves bars without chords. <b>Remove</b> clears the selection. Right-click opens the quick menu. Each track is composed separately in <b>Tablature</b> and saved with 💾.</li>
<li><b>Whole-song tracks</b> (top, next to the title): <b>Chords, Phrasing, Bass, Drums and Voice</b>, each with <b>M</b> (mute), <b>S</b> (solo) and volume. Press S on Bass and ▶ to hear only the bass from start to end; «All» brings back the full mix. Compose works as the <b>master</b>: everything composed in Tablature comes together here, and exporting (MP3, WAV) or sharing uses this mix, with its volumes and whatever is muted.</li>
<li>Right-click on a bar: see fingerings, change quality (m, 7, maj7, sus…), borrowed chord, <b>split</b> (two chords in the bar), copy to the next one, insert or remove a bar.</li>
<li>Write the <b>lyrics</b> under each bar.</li>
<li>Above the section you choose how many bars it has (2–16), how many times it repeats (×1–×4), its <b>rhythm</b>, its <b>phrase</b> (guitar melody), bass and drums.</li>
<li>An empty bar (%) repeats the previous chord.</li>
</ul>
<h4>Chord palette</h4>
<ul>
<li><b>Suggested</b>: the chords that usually follow the previous one in real songs, with the percentage.</li>
<li><b>From the key</b>: with their function (tonic = rest, subdominant = movement, dominant = tension).</li>
<li><b>Borrowed and color</b>: from other modes, secondary dominants, tritone substitutes and specials.</li>
<li>Hover over (or tap) a chord to see it on the fretboard.</li>
</ul>
<h4>Composing aids</h4>
<ul>
<li><b>Fill with progression…</b>: puts a real progression of the style into the section.</li>
<li><b>🎤 Record progression</b>: strum on your guitar and Armonía writes the chords and the strum.</li>
<li><b>Compose for me</b>: creates a complete song (style, major/minor character and structure) as a starting point.</li>
<li><b>New</b>: blank or with a structure template.</li>
<li><b>🔀 Modulate</b>: changes key from a section onwards (optional).</li>
</ul>
<h4>Tablature and fretboard</h4>
<p>Below you'll see the fretboard and the <b>tablature of the whole song</b>: each bar with its chord and diagram, strums, picking, bass, melody, drums and lyrics. While it plays, the cursor follows what's being played (turn it off with «Follow what's playing»).</p>
<h4>Save, export and share</h4>
<ul>
<li><b>My songs</b>: all your songs (they save automatically), duplicate, delete and <b>Open shared</b>.</li>
<li><b>Songbook / PDF</b>: tablature of the whole song with each chord shape above and the lyrics below.</li>
<li><b>MIDI</b> (guitar, bass, melody and drums on separate tracks), <b>WAV</b> (audio with the real guitars) and <b>MusicXML</b> (chord symbols, sections and lyrics for Guitar Pro, MuseScore or TuxGuitar).</li>
<li><b>Share</b>: see the «Share and data» chapter.</li>
<li><kbd>Ctrl</kbd>+<kbd>Z</kbd> undo · <kbd>Ctrl</kbd>+<kbd>Y</kbd> redo · <kbd>Del</kbd> clear bar · arrows: change bar.</li>
</ul>`],
  ['tablatura', 'Tablature: phrases and licks', `
<p>The <b>Tablature</b> section has three editors: <b>✎ Phrases and licks</b>, <b>🎸 Arpeggios</b> and <b>⇅ Strums</b>. This chapter explains the first one: writing <b>arpeggios, phrases, licks, melodies and harmonies</b>. It works <b>like Guitar Pro</b>: notation and tablature together in the middle, the note-value and technique bar on the left (on top on phones) and the fretboard at the bottom.</p>
<h4>The screen (like Guitar Pro)</h4>
<ul>
<li><b>Top:</b> ▶, name, tempo, time signature, key, scale and instrument (on phones, under <b>⚙ Key and meter</b>), undo, Save, <b>File ▾</b> (my phrases, new, export PDF, MusicXML, MIDI, WAV, share) and <b>🎤 Record ▾</b>.</li>
<li><b>Toolbar:</b> <b>Note value</b> (whole… 32nd, dot, triplet, rest), <b>Technique</b> (hammer/pull, slide, bend, vibrato, palm mute, dead note, harmonic, tapping, accent, ghost note, strum) and <b>Edit</b> (insert, delete, auto-advance, show/hide notation 𝄚, show scale).</li>
<li><b>Middle:</b> staff with clef, key signature, note values, stems and beams, with the tablature below. Tap a note in either to place the cursor.</li>
<li><b>Bottom:</b> the fretboard (tap a fret to write the note) and, on tablets and phones, the 0–24 fret keypad.</li>
</ul>
<h4>Typing on the keyboard (Guitar Pro shortcuts)</h4>
<ul>
<li><b>Numbers</b>: fret on the cursor's string (two digits in a row for 10–24). The cursor does not move by itself: press <b>→</b> for the next beat.</li>
<li><b>← →</b> beat · <b>↑ ↓</b> string · <b>Ctrl+← →</b> bar · <b>Home / End</b>.</li>
<li><b>+</b> shortens the note and <b>−</b> lengthens it · <b>.</b> dot · <b>/</b> triplet · <b>R</b> rest.</li>
<li>Techniques: <b>H</b> hammer-on/pull-off, <b>S</b> slide, <b>B</b> bend, <b>V</b> vibrato, <b>P</b> palm mute, <b>X</b> dead note, <b>L</b> tie, <b>T</b> tapping, <b>A</b> accent, <b>O</b> ghost note, <b>&lt;</b> harmonic.</li>
<li><b>Insert</b> adds a beat · <b>Delete</b> removes · <b>Space</b> plays · <b>Ctrl+Z / Ctrl+Y</b> undo and redo.</li>
<li>If a note value does not fit in the bar, Armonía adjusts it so the bar always adds up.</li>
<li><b>Show scale</b>: the notes of the chosen key and scale, in color and with their interval.</li>
<li><b>With the microphone (optional):</b> <b>🎤</b> lets you play the phrase on your guitar and the notes are written for you: <b>by bars</b> (from the cursor's bar, replacing what is there; «Write and record the next bar» lets you record ideas bar by bar), <b>at the end</b> of the tablature or <b>at the cursor</b>. The recording window shows the <b>scale on the fretboard</b> (and the backing chord's notes). See «Playing with the guitar».</li>
</ul>
<h4>Guitar or bass</h4>
<p><b>Instrument</b> switches the tablature between <b>Guitar</b>, <b>4-string bass</b> (E A D G) and <b>5-string bass</b> (B E A D G). The strings, the fretboard, playback and exports adapt; the notes you'd already written are moved to the new strings.</p>
<h4>A phrase, lick or arpeggio for each chord of your song</h4>
<ol class="steps">
<li>In Compose press <b>✎ Phrase or arpeggio per chord</b> (or here, <b>🎵 Over my song</b>). <b>All the chords</b> of the song come over: one bar for each bar, with the name of each section.</li>
<li>Tap the chord of a bar (under the tablature) and choose: <b>✎ Write here</b>, <b>🎤 Play it on your guitar</b>, <b>♪ Lick from the library</b> (it adapts to the chord) or <b>🎸 Arpeggiate it</b> (you choose the pattern). Each bar can have something different.</li>
<li>With <b>🎤 Record with the guitar</b> you play directly from the cursor's bar for one or several bars; if you turn on «Hear the chords while I play» (with headphones) the song's chords play while you play.</li>
<li>Press <b>Save to the song</b>: each phrase goes to its bar in Compose. You can choose to remove the strum in those bars so only your phrase or arpeggio plays.</li>
</ol>
<p>In <b>🎸 Arpeggios</b>, <b>All the chords of my song</b> does the same with real arpeggios: it gives each chord its own pattern and «Use in Compose» puts it in each bar.</p>
<h4>Tracks: guitar, chords, bass and drums</h4>
<p>Below the top bar is the <b>Tracks</b> row. Each track has <b>M</b> (mute), <b>S</b> (solo: only that one plays, or those with S) and its volume, so you can edit hearing only your phrase, only the bass or only the drums. So you compose <b>by tracks</b>, apart from Compose: <b>✎ Chords</b> picks chords bar by bar (strummed or arpeggiated), <b>✎ Guitar</b> your phrase or lick, <b>✎ Bass</b> (with bass sound) and <b>✎ Drums</b>. ▶ plays everything from start to end; with S you hear just one. When done, <b>Save to the song</b> or <b>Use in Compose</b> joins everything into your song, bar by bar: the <b>phrase or lick</b>, the <b>chords</b> you chose with their <b>strum</b> or <b>arpeggio</b>, the <b>bass</b> and the <b>drums</b>. If the Chords track is on M, only the phrase plays where there is one.</p>
<ul>
<li><b>✎ Bass</b>: the bass is edited on the <b>guitar tablature</b>, like a phrase (strings E A D G), and it sounds like a bass, one octave lower. The first time it writes the bass Armonía would play over your backing chords: change it as you like. Below it you also get the <b>4-string bass tab</b> (E A D G) with the same notes: edit in either one and they stay in sync (tap a cell and type the fret with the keyboard, the 0–12 buttons or the fretboard). Each note shows its letter name (C, D, E…), and the fretboard shows the scale notes on the 4 low strings with letter names.</li>
<li><b>✎ Drums</b>: one grid per bar with <b>kick, snare and hi-hat</b>. It comes with the rhythm's drums; tap a cell to go soft → strong → empty. «Original» restores it and «⇐ Copy» copies the previous bar.</li>
<li><b>Chords / Arpeggio</b> (on the Chords track): choose whether the backing chords are <b>strummed</b> or played in the <b>arpeggio</b> you pick (🎸). Your phrase or lick stays separate, on its own track. When you save to the song, those bars play the arpeggio and keep your phrase.</li>
<li><b>✎ Guitar</b> goes back to your phrase. <b>Save to the song</b> (or «Use in Compose») also takes your bass and drums to those bars of the song.</li>
</ul>
<h4>My tracks: basses, guitars, drums, chords, arpeggios and strums</h4>
<p>At the top of Tablature there's a tab for each: <b>✎ Phrases & licks</b>, <b>🎸 Arpeggios</b>, <b>⇅ Strums</b>, <b>🥁 Drums</b> and <b>🎸 Bass</b>. Strums are saved to <b>My strums</b>. The gold <b>➜ To my song</b> button takes everything you composed to your song, and in Compose the Song tracks lanes also include <b>Strums</b>.</p>
<p>Compose each part on its own: <b>File → Compose a new bass / new drums</b>, or in the 🎸 Arpeggios tab. On the Tracks row, each track's <b>💾</b> button saves it to its library: the bass to <b>My basses</b>, the phrase or lick to <b>My guitars</b>, the drums to <b>My drums</b>, the chords to <b>My chords</b> and arpeggios to <b>My arpeggios</b>. <b>📚 My tracks</b> lists them to load, open, rename or delete. Then, in Compose, place them on the <b>Song tracks</b> lanes.</p>
<h4>MIDI guitar (Fishman TriplePlay)</h4>
<p>On PC you can compose by playing a <b>MIDI guitar</b>. Plug in the TriplePlay USB receiver and press <b>🎸 MIDI</b> next to «🎤 Record». The TriplePlay sends each string on its own channel, so Armonía knows the <b>exact string and fret</b> (if your model numbers them the other way, change «Channel 1 is»). With other MIDI gear choose «By note».</p>
<ul>
<li><b>Write as I play</b>: each note (or chord) is written in the selected cell with the selected note value and moves to the next one.</li>
<li><b>Record in real time</b>: one bar of count-in, you play, and it's written snapped to quarters, eighths or sixteenths.</li>
<li><b>For the bass</b>: press <b>✎ Bass</b> on Tracks first. What you play on the four low strings goes to the guitar tab and the 4-string bass tab at once, and sounds an octave lower.</li>
</ul>
<h4>Backing chords: the melody goes over the chords</h4>
<ol>
<li>Press <b>Backing chords</b> and choose <b>A progression from the app…</b> (by style and difficulty, in your key) or the chords of <b>your song</b>. Tap each chord to change its shape.</li>
<li>Choose how long each chord lasts (1 or 2 bars), the <b>accompaniment</b> (any rhythm, arpeggio or strum), the bass and the volume.</li>
<li>The chords appear <b>under your tablature</b>, with their diagram, and play back. The fretboard always shows the <b>scale of the tonic</b> (the tab's key), fixed: it doesn't change with each chord.</li>
<li>Tap a chord in the lane to hear it, change its shape or quality, or replace it.</li>
</ol>
<h4>Grid, size and note values</h4>
<ul>
<li><b>Grid</b>: the note value for new notes (quarters, eighths, sixteenths, thirty-seconds) and whether they're <b>triplets</b>. <b>Size</b> (S–XL): the zoom.</li>
<li><b>Note value</b>: changes the column's duration (whole to thirty-second), with <b>dot</b> or <b>triplet</b>. <b>Rest</b> leaves the column empty.</li>
<li><b>Time signature</b> (4/4, 3/4, 2/4, 5/4, 6/8, 12/8, 7/8): the bar lines are placed automatically.</li>
</ul>
<h4>Techniques</h4>
<p>Select the note (or the column) and press the technique; pressing it again removes it.</p>
<table>
<tr><th>Technique</th><th>Key</th><th>What it does</th></tr>
<tr><td>H/P</td><td><kbd>H</kbd></td><td>Hammer-on if it goes up, pull-off if it goes down from the previous note on the same string.</td></tr>
<tr><td>Slide</td><td><kbd>S</kbd></td><td>Slides from the previous note.</td></tr>
<tr><td>Bend ½ · 1 · 1½ · 2</td><td><kbd>B</kbd> (1 step)</td><td>Bends the string a half step, a whole step, a step and a half or two steps.</td></tr>
<tr><td>Bend and release</td><td></td><td>Bends a whole step and comes back.</td></tr>
<tr><td>Pre-bend / Release</td><td></td><td>The note starts bent; «Release» brings it back.</td></tr>
<tr><td>Vibrato</td><td><kbd>V</kbd></td><td>Vibrato.</td></tr>
<tr><td>P.M.</td><td><kbd>M</kbd></td><td>Palm mute: muted with the palm.</td></tr>
<tr><td>Dead</td><td><kbd>X</kbd></td><td>Dead, percussive note.</td></tr>
<tr><td>Harmonic</td><td><kbd>&lt;</kbd></td><td>Natural harmonic (fret 12, 7, 5…).</td></tr>
<tr><td>Tapping</td><td><kbd>T</kbd></td><td>Note with the right hand.</td></tr>
<tr><td>Let ring</td><td><kbd>L</kbd></td><td>The note keeps ringing.</td></tr>
<tr><td>Accent &gt;</td><td><kbd>&gt;</kbd></td><td>Louder.</td></tr>
<tr><td>(Ghost)</td><td><kbd>G</kbd></td><td>Very soft.</td></tr>
<tr><td>Strum ↓ / ↑</td><td></td><td>Strums the column (all its notes) down or up.</td></tr>
</table>
<h4>Arpeggiate or strum a progression</h4>
<ol>
<li><b>🎸 Arpeggiate a progression</b>: choose style, key and a progression from the app (▶ to hear it). Or <b>Arpeggiate chords…</b> to bring them from your song or the strum editor, or add them by hand.</li>
<li>Tap each chord to change its <b>shape</b>.</li>
<li>Choose <b>Arpeggio</b> (ascending, descending, up and down, p-i-m-a-m-i, Travis, bass + chord, block) or <b>Strum</b> (library or your ★ rhythms), the note value, the bars per chord and the repeats.</li>
<li><b>Write in the tablature</b>: each chord gets its name above it.</li>
</ol>
<h4>More tools (⋯ More)</h4>
<ul>
<li><b>Insert phrase from the library</b>: any of the 576 phrases, written with its techniques.</li>
<li><b>Harmonize the bar</b> in thirds or sixths, or <b>double at the octave</b>; also the whole tablature.</li>
<li><b>Transpose</b> ±1 semitone, <b>duplicate or delete the bar</b>, <b>copy and paste columns</b>, clear.</li>
</ul>
<h4>Listen, save and use</h4>
<ul>
<li>▶ plays with every technique (and the backing chords); <b>Loop</b> and <b>Metronome</b>.</li>
<li><b>Save to My phrases</b>: it's saved and also appears as a phrase in «★ My phrases» throughout the app.</li>
<li><b>Use in Compose</b>: adds a «Solo» section to your song with your phrase in each bar (over its chords).</li>
<li><b>PDF</b> (tablature with the chord shape above each bar), <b>MIDI</b>, <b>WAV</b>, <b>Guitar Pro / MusicXML</b> (staff + tablature with tuning and techniques) and <b>Share</b>.</li>
</ul>
<p class="tip">In the tablatures of Compose, Progressions and Borrowed, licks, phrases and melodies go on their own <b>«Melody» line above</b> the chord tablature.</p>
<h4>Editor shortcuts</h4>
<p><kbd>0</kbd>–<kbd>9</kbd> fret · <kbd>↑</kbd><kbd>↓</kbd> string · <kbd>←</kbd><kbd>→</kbd> column · <kbd>Del</kbd> delete · <kbd>.</kbd> dot · <kbd>R</kbd> rest · <kbd>+</kbd>/<kbd>−</kbd> note value · <kbd>Insert</kbd> new column · <kbd>Space</kbd> play · <kbd>Ctrl</kbd>+<kbd>Z</kbd>/<kbd>Y</kbd> undo/redo · <kbd>Ctrl</kbd>+<kbd>C</kbd>/<kbd>V</kbd> copy/paste column.</p>`],
  ['arpegios', 'Arpeggio editor', `
<p>In <b>Tablature → 🎸 Arpeggios</b> you design your own arpeggio patterns on a grid and hear them over any chords you like.</p>
<p><b>The easiest way:</b> press one of <b>Quick start</b> (Ascending, Travis, Bass + pinch…), tap the cells to change it and press ▶. Below, in <b>Arpeggios of your song</b>, press <b>✎ Edit this one</b> to open a part's arpeggio or <b>⇩ Put mine here</b> to put it in that part (it also replaces a strum with your arpeggio). It's optional.</p>
<ol>
<li>Choose the <b>time signature</b> (2/4, 3/4, 4/4, 6/8, 12/8), the <b>grid</b> (how many notes per beat: 1, 2, 3, 4, 6 or 8) and the <b>size</b>.</li>
<li>Tap the cells: once adds the note, again <b>accents</b> it (pink) and again removes it. Several voices on the same step make a <b>pinch</b>.</li>
<li>The rows are <b>voices</b>: voice 1 is the lowest string that sounds in each chord and voice 6 the highest. That way the same pattern works for any chord. On the left you see which string and fret each voice plays in the current chord.</li>
<li>In <b>Chords</b> choose <b>A progression from the app…</b>, the ones from <b>your song</b> or add them by hand; tap a chord to change its shape.</li>
<li>▶ plays it in a loop with a cursor; you can add bass and drums.</li>
</ol>
<h4>A different arpeggio for each chord</h4>
<ol class="steps">
<li>Above the grid, in <b>Editing:</b>, tap a chord name (or on its card, «🎸 Give it its own arpeggio»). It starts with a copy of the general pattern.</li>
<li>Change its cells or tap an arpeggio from the <b>library</b>: it only affects that chord. Its card says «🎸 own arpeggio».</li>
<li>Repeat with the other chords. «General pattern» is the one used by chords without their own arpeggio; «Back to the general pattern» or «Copy to all» undo or spread the change.</li>
<li>▶ plays each chord with its arpeggio. <b>Use in Compose</b> adds an «Arpeggio» section with one bar per chord, each with its pattern (in Compose, right-click or «More options» on a bar → «Rhythm or arpeggio only for this bar…»).</li>
</ol>
<p>In <b>Arpeggiate chords…</b> (phrase editor) each card also has a <b>🎸</b> button to choose the pattern for that chord.</p>
<p>The <b>library</b> has 14 arpeggios (ascending, descending, p-i-m-a, p-i-m-a-m-i, Travis, bass + pinch, alternating folk, classical, ballad 16, rock ballad, ballad 6/8, waltz, bossa, baroque).</p>
<ul>
<li><b>Save to My rhythms</b>: your arpeggio becomes a rhythm for Progressions, Borrowed and Compose.</li>
<li><b>Write in the tablature</b>: writes it over your chords in the phrase editor.</li>
<li><b>Use in Compose</b>: sets it as the rhythm of the selected section of your song.</li>
<li><b>⇆ Reverse</b> flips the pattern; <b>Clear</b> erases it.</li>
</ul>`],
  ['rasgueos', 'Strum editor', `
<p>In <b>Tablature → ⇅ Strums</b> you design strum patterns visually.</p>
<ol>
<li>Choose the <b>time signature</b> (2/4, 3/4, 4/4, 5/4, 6/8, 12/8) and the <b>grid</b>: how many hits fit in each beat (quarter, eighths, triplets, sixteenths, sextuplets or thirty-seconds). <b>Size</b> makes the cells bigger.</li>
<li>Choose a <b>brush</b>: ↓ down strong or soft, ↑ up strong or soft, ✕ muted hit (chuck), PM palm mute, • short, B bass only, · rest.</li>
<li>Tap the cells to paint the pattern (tapping again with the same brush clears it). Under each cell you see how it's counted: 1 and 2 and… or 1 e and a.</li>
<li>Adjust the <b>tempo</b>, the <b>swing</b>, and whether bass and drums play.</li>
<li>In «Plays over» choose the key and the chords, or press <b>A progression from the app…</b> to use the ones from any progression.</li>
</ol>
<p>The <b>library</b> has 20 real strums (pop, folk, ballad, rock, punk, reggae, ska, funk, bossa nova, flamenco rumba, waltz, 6/8, country, shuffle, bachata, calypso, palm-mute gallop, disco, hip-hop…): tap one to load it and modify it.</p>
<p><b>Save to My rhythms</b> makes it available in every rhythm selector; <b>Use in Compose</b> sets it as the rhythm of the selected section of your song.</p>
<p><b>Strums of your song</b> (below): press <b>✎ Edit this one</b> on a part to open its strum, change it and press <b>⇩ Put mine here</b>. It's optional and keeps that rhythm's bass and drums. Parts with an arpeggio are changed in 🎸 Arpeggios.</p>`],
  ['microfono', 'Playing with the guitar (microphone)', `
<p>Armonía can <b>listen to you</b> through the microphone of your phone, tablet or PC and write what you play. The microphone is always <b>optional</b>: it only turns on when you press a 🎤 button. It works best with the guitar close to the microphone, in a quiet place and playing cleanly.</p>
<h4>A chord</h4>
<ol class="steps">
<li>Tap a bar in Compose (or any chord in Tablature) to open <b>Choose chord</b>.</li>
<li>Press <b>🎤 Play it on your guitar</b>, strum the chord once and let it ring for about 2 seconds.</li>
<li>The <b>«What you played»</b> tab appears: the first one is the most likely and next to it you have similar ones (for example Dm7, Dm, Dm9). Tap the right one or adjust the type below, and press «Set».</li>
</ol>
<h4>A progression with its strum</h4>
<ol class="steps">
<li>In Compose, in the section you want, press <b>🎤 Record progression</b>.</li>
<li>Choose how many bars, the tempo and the grid (eighths or sixteenths). Press <b>● Record</b>: one bar of click plays (1-2-3-4) and you start playing.</li>
<li>When you finish you see the chord of each bar (one or two) and the strum you played (↓ ↑). Tap a chord to fix it.</li>
<li><b>Put chords and strum in the section</b> fills the bars and saves your strum to My rhythms as «🎤 Recorded strum».</li>
</ol>
<p><b>Strum direction</b> (in the recording window): <b>Automatic</b> follows the movement of the hand like a pendulum (down on the beats, up between them) and uses the sound of the low strings to spot exceptions; <b>All down</b> is for punk, metal or downstroke-only playing; <b>Alternating (↓↑)</b> forces the strict pendulum. You can always fix it in the strum field or in the strum editor. In <b>⇅ Strums</b> there's also a <b>🎤 Record with the guitar</b> button.</p>
<h4>A melody, lick or arpeggio</h4>
<ol class="steps">
<li>In <b>Tablature → Phrases and licks</b>, place the cursor wherever you want and press <b>🎤 Record with the guitar</b>.</li>
<li>Play note by note to the click. Armonía detects each note (even if the previous ones are still ringing, as in an arpeggio) and places it on the most comfortable string and fret.</li>
<li>Check the list, press ▶ to hear it and <b>Write in the tablature</b>. Then you can move any note to another string or add bends or hammer-ons.</li>
</ol>
<p>In <b>How you will play</b> choose <b>Note by note (melody, lick)</b> for phrases and solos: Armonía follows your guitar's pitch over time and also writes <b>hammer-ons and pull-offs</b>, <b>slides</b>, <b>bends</b> (and bend and release) and <b>vibrato</b>, even without a pick attack. Use <b>Letting notes ring (arpeggio)</b> when the notes overlap.</p>
<p><b>Where were you playing on the neck?</b> The sound tells which note it is, but not which string you played it on (a C4 is fret 1 on the 2nd string or fret 5 on the 3rd). After recording, choose where your hand was (open, fret 3, 5, 7, 9 or 12) and the tablature is written with your frets. It is remembered for next time.</p>
<p><b>💾 Save the audio of this take</b> saves what reached the microphone as a WAV file, to check it or send it to improve recognition.</p>
<p><b>Start writing</b>: with <b>At the first note you play</b> (recommended) the silence at the start isn't written even if you begin late: your first note lands on beat 1 and the rest keeps its rhythm. If the phrase starts with rests on purpose (a pickup, an offbeat entry), choose <b>Keeping the rests</b> and follow the click, ideally with headphones. Either way, the bends, hammer-ons and slides you play are written in the tablature, on the same string as the previous note. Each note lasts on the grid as long as it rang on your guitar: if you mute it early, the rest until the next note is written.</p>
<p>In <b>🎸 Arpeggios</b>, <b>🎤 Record it with the guitar</b>: fret a chord and play the arpeggio for one bar; it becomes the pattern cells (and the chord is added to the list).</p>
<div class="tip">Tips: use the <b>click while you play</b> only with headphones (if it plays through the speaker, the microphone hears it). If notes come out shifted, play a little tighter to the click or lower the tempo. On Android you have to allow the microphone the first time.</div>
<h4>If notes you didn't play show up</h4>
<ul>
<li>The recording window has the <b>Noise filter</b>: <b>Normal</b> works almost always; use <b>Strong</b> if extra notes appear (noisy room, knocks on the guitar, sympathetic strings) and <b>Soft</b> if quiet notes get lost.</li>
<li>Armonía adjusts automatically to your guitar's tuning even if it's a little sharp or flat, removes hum and background noise and ignores the click if it leaks through the speaker. Even so, with <b>headphones</b> and the guitar close to the microphone it works better.</li>
<li>Play cleanly and mute the strings you're not using with your hand: ringing open strings can be written as notes.</li>
</ul>`],
  ['escalas', 'Scales', `
<ul>
<li>Choose the <b>tonic</b>, the <b>scale</b> (35 scales and modes by category) and the <b>instrument</b> (guitar, Drop D, DADGAD, Open G, 4 and 5-string bass, ukulele).</li>
<li><b>Show</b>: notes, intervals or dots only. The tonic has a ring.</li>
<li><b>Position</b>: the whole neck or 5-fret boxes.</li>
<li><b>Left-handed</b> flips the fretboard.</li>
<li><b>Play scale</b> plays it up and down; tap a note on the fretboard or in the list to hear it.</li>
<li>In seven-note scales you'll see their <b>chords</b> (triads and seventh chords); tap one to see its fingerings.</li>
</ul>`],
  ['progresiones', 'Progressions', `
<ul>
<li>On the left, the <b>48 styles</b> grouped by family and <b>★ My progressions</b> (the ones you upload from Borrowed).</li>
<li>Each style's progressions are <b>sorted by difficulty</b>: ★ Easy, ★★ Intermediate, ★★★ Advanced and ★★★★ Expert (it counts different chords, sevenths and extensions, borrowed chords, barres…).</li>
<li>Change the <b>key</b> with the row of notes.</li>
<li>Tap a chord card to: see its fingerings (and choose another), change its quality, replace it with a borrowed one, give it its own phrase or restore it. The colored dot shows where the chord comes from.</li>
<li><b>Rhythm</b>: choose among hundreds of rhythms and their variations; <b>Create / edit</b> opens the step rhythm editor (guitar, bass, drums and melody).</li>
<li><b>Phrase</b>: a guitar melody for the whole progression, or 🎲 a different one per chord; «Phrase follows each chord» adapts it to each degree.</li>
<li>Below you'll see the rhythm tablature (with each chord's diagram) and the live fretboard.</li>
<li><b>Use in Compose</b> adds it as a section of your song; <b>Open in the editor</b> takes it to Borrowed.</li>
</ul>`],
  ['prestados', 'Borrowed chords', `
<ul>
<li>Choose the <b>key</b> and the <b>base mode</b> (Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian, harmonic minor, melodic minor).</li>
<li>The <b>palette</b> shows the chords of the mode and the ones borrowed from the other modes, secondary dominants, tritone substitutes and special chords, each group with its color. Choose triads or seventh chords.</li>
<li>Tap a chord to add it to your progression. In the progression: drag to reorder, ✕ to remove, and tap a card to move it, change its quality, replace it or duplicate it.</li>
<li>Choose genre, rhythm and tempo, and listen to it.</li>
<li><b>Save</b> / <b>Load</b> your progressions, and <b>Upload to Progressions</b> with your name to have it in «★ My progressions».</li>
</ul>`],
  ['quintas', 'Circle of fifths', `
<ul>
<li><b>Turn the wheel</b> by dragging or tap a key. Tap the center to switch major and minor.</li>
<li>You'll see the key signature, the relative, the dominant, the subdominant and the diatonic chords (triads and seventh chords); tap one to hear it.</li>
<li><b>I–IV–V–I cadence</b> plays it in that key.</li>
</ul>`],
  ['afinador', 'Tuner', `
<ol>
<li>Press <b>Turn on microphone</b> and accept the permission (on Android it asks the first time; on Windows check Settings → Privacy → Microphone if it doesn't work).</li>
<li>Play an open string and let it ring. The needle turns <b>green</b> when it's in tune (±3 cents); if it's flat, tighten the peg; if it's sharp, loosen it.</li>
</ol>
<ul>
<li><b>Mode</b>: by string (it recognizes the nearest string; tap a string in the list to fix it) or chromatic.</li>
<li><b>Tuning</b>: standard, half step or whole step down, Drop D, Drop C#, DADGAD, Open G, D, E, A, ukulele and bass.</li>
<li><b>Calibration</b> of A4 between 430 and 450 Hz.</li>
<li>Without a microphone you can tune by ear by playing the <b>reference notes</b> (and repeating them in a loop).</li>
</ul>`],
  ['estudio', 'Studio', `
<ul>
<li><b>🎤 Record progression and strum</b>: press <b>Record with the guitar</b>, choose time signature, grid, tempo and number of bars, wait for the count-in bar and strum your progression (one chord per bar). Armonía writes the chords, guesses the key and gets your strum. Listen with ▶, tap a chord to fix it, touch up the strum and then <b>★ Save it to My progressions</b> (with its strum), <b>Take it to Compose</b> as a new section, save <b>only the strum</b> to My rhythms or <b>open it in the strum editor</b>.</li>
<li><b>Export</b>: the progression from Progressions or Borrowed as multitrack MIDI, WAV or a chord sheet to print.</li>
<li><b>My chords and arpeggios</b>: fret a chord on the fretboard (tap a fret to add or remove it) and Armonía names it. Record an arpeggio by playing the strings (<b>Step by step</b> or <b>Live</b> with metronome), listen to it and save it to My chords or ★ My rhythms.</li>
<li><b>Ear training</b>: guess intervals, chord types or degrees within a key, with score and streak.</li>
</ul>`],
  ['compartir', 'Share and data', `
<h4>Share a song or tablature</h4>
<p>Press <b>Share</b> in Compose or Tablature. Everything is sent: structure, chords, lyrics, key, tempo, style, rhythms and phrases (and your own rhythms if it uses them) or the tablature with its techniques.</p>
<ul>
<li><b>Send</b> (<code>.armonia</code> file): on Android the system share menu opens (WhatsApp, Gmail, Telegram, Drive…). On Windows the file is saved so you can attach it to your email or WhatsApp Web.</li>
<li><b>Copy code</b>: an <code>ARMONIA1:…</code> text you can paste in any chat or email.</li>
<li><b>As text</b>: songbook (chords, fingerings and lyrics) or ASCII tablature for people without the app.</li>
<li><b>PDF</b>: tablature with the chord shapes above. On Windows the print window opens (choose «Save as PDF»); on Android, the system printer (choose «Save as PDF»).</li>
<li><b>Guitar Pro / MusicXML</b>: a <code>.musicxml</code> file that opens in Guitar Pro, MuseScore, TuxGuitar, Sibelius or Finale. Tablatures go as staff + tablature with their tuning and techniques (bends, hammer-ons, slides, harmonics, palm mute…); songs go with chord symbols, sections and lyrics.</li>
</ul>
<h4>Open what you're sent</h4>
<ul>
<li><b>Android</b>: tap the <code>.armonia</code> file in WhatsApp, Gmail or Files and open it with Armonía. You can also share the code to Armonía.</li>
<li><b>Windows and Android</b>: Compose → <b>My songs → Open shared</b> (or Tablature → My phrases → Open shared): choose the file or paste the code.</li>
</ul>
<h4>Sync between devices</h4>
<p><b>Data → ⟳ Sync with other devices</b> (or <b>⟳ Sync</b> on Home) keeps your songs, phrases, rhythms and progressions the same on your PC, phone and tablet, <b>without accounts</b>:</p>
<ul>
<li><b>☁️ Automatic with a cloud folder</b> (Windows): choose your OneDrive, Google Drive or Dropbox folder. Armonía saves a copy there every time you change something and, when it opens, picks up what you've done on other computers.</li>
<li><b>📲 With your phone or tablet</b>: <b>Send copy</b> (Drive, WhatsApp, email…) and on the other device open the file or press <b>Open received copy</b>.</li>
<li>The copies are <b>merged</b>: for each song or tablature the most recent version is kept and nothing is deleted.</li>
</ul>
<h4>Where exported files are saved</h4>
<ul>
<li><b>Windows</b>: it asks where to save (MIDI, WAV, MusicXML, data…).</li>
<li><b>Android</b>: in <b>Downloads/Armonia</b>.</li>
</ul>
<h4>Backup</h4>
<p><b>Data → Export all my data</b> creates a file with your rhythms, progressions, songs and chords. <b>Import and add</b> adds it to what you have; <b>Import and replace</b> replaces it.</p>`],
  ['atajos', 'Shortcuts and gestures', `
<h4>Windows (keyboard and mouse)</h4>
<table>
<tr><td><kbd>Space</kbd></td><td>Play / stop on the current screen</td></tr>
<tr><td><kbd>F11</kbd></td><td>Full screen</td></tr>
<tr><td><kbd>F1</kbd></td><td>Help for the current screen</td></tr>
<tr><td><kbd>Alt</kbd>+<kbd>1</kbd>…<kbd>8</kbd></td><td>Change section</td></tr>
<tr><td><kbd>Esc</kbd></td><td>Close a dialog</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Ctrl</kbd>+<kbd>Y</kbd></td><td>Undo / redo (Compose, Tablature)</td></tr>
<tr><td>Right-click</td><td>More options on bars and sections</td></tr>
<tr><td>Drag</td><td>Chords to bars, sections, Borrowed cards</td></tr>
</table>
<h4>Android (touch)</h4>
<table>
<tr><td>Hold ¼ s and drag</td><td>Drag chords, sections and cards</td></tr>
<tr><td>Long press</td><td>Options menu (like right-click)</td></tr>
<tr><td>Back button</td><td>Closes menus and dialogs; from another section it goes back to Compose</td></tr>
<tr><td>Rotate the device</td><td>The app adapts to portrait and landscape</td></tr>
</table>`],
  ['problemas', 'Troubleshooting', `
<dl>
<dt>Nothing plays</dt><dd>Tap anywhere on the screen (sound turns on with the first tap), turn up the system volume and check that the output device is the right one. On Android, the app goes silent when you leave it.</dd>
<dt>Windows says «Windows protected your PC»</dt><dd>More info → Run anyway. It appears with the zip version, which has no commercial certificate. The Microsoft Store version doesn't show it.</dd>
<dt>The tuner doesn't react</dt><dd>Accept the microphone permission. On Windows: Settings → Privacy & security → Microphone → allow desktop apps to access it. Bring the guitar closer and play an open string hard.</dd>
<dt>A shared file won't open</dt><dd>Use My songs (or My phrases) → Open shared → Open file, or ask them to send you the code.</dd>
<dt>It's slow on an old computer</dt><dd>Use size S in the tablature, turn off «Diagrams» in Compose and close other apps.</dd>
<dt>I want to start from scratch</dt><dd>Make a copy first with Data → Export. Then, on Windows, delete Armonía's data folder in your profile; on Android, Settings → Apps → Armonía → Storage → Clear data.</dd>
</dl>`],
  ['creditos', 'Credits', `
<p>Instrument samples: University of Iowa Musical Instrument Samples (acoustic guitar), Karoryfer Samples (electric guitar and bass) and Freesound (Spanish guitar), collected in tonejs-instruments (MIT license). Outfit and Inter typefaces (SIL Open Font License). Finger dragging: mobile-drag-drop (MIT). MP3: lamejs (LGPL-3.0, in vendor/lame.min.js).</p>`],
  ];
  const EN = G.I18n && G.I18n.lang === 'en';
  const CH = EN ? CH_EN : CH_ES;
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
  const figs = (id, base) => (IMGS[id] || []).map(([f, cap0, ph]) => (cap => '<figure class="' + (ph ? 'phone' : '') + '"><img src="' + (base || 'help-img/') + f + '.jpg" alt="' + cap + '" loading="lazy"><figcaption>' + cap + '</figcaption></figure>')(G.I18n ? G.I18n.t(cap0) : cap0)).join('');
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
        if (EN) content.setAttribute('data-noi18n', ''); content.innerHTML = '<h2>' + c[1] + '</h2>' + c[2] + figs(c[0]);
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
      doc.body.innerHTML = (EN ? '<h1>Armonía manual</h1><p>Windows and Android · ' : '<h1>Manual de Armonía</h1><p>Windows y Android · ') + CH.map(c => c[1]).join(' · ') + '</p>' + CH.map(c => '<h2>' + c[1] + '</h2>' + c[2] + figs(c[0], location.origin + '/help-img/')).join('');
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
