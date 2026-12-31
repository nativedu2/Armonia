# Cambios

## 8.9.5 — diciembre de 2026

- Multipista de Componer: elegir **una o varias casillas** de un carril (Mayús+clic tramo, Ctrl+clic sumar) y poner ahí lo de tus bibliotecas; se rellena solo lo elegido, repitiendo la pista si es más corta.
- **🔇 Sin guitarra** en los compases elegidos; los arpegios pueden sonar solo en algunos compases.
- «➜ A mi canción» guarda también cada pista en su biblioteca para usarla en el multipista.

## 8.9.4 — diciembre de 2026

- Tablatura con una pestaña para cada cosa: **Frases y licks, Arpegios, Rasgueos, Baterías y Bajos**.
- **Mis rasgueos**: los rasgueos se guardan en su biblioteca; nuevo carril **Rasgueos** en las Pistas de la canción de Componer.
- Botón **➜ A mi canción** en la fila de pistas para llevar todo lo compuesto a la canción.

## 8.9.3 — diciembre de 2026

- **Mis pistas**: cada parte se compone aparte y se guarda en su biblioteca con 💾: **Mis bajos**, **Mis guitarras** (frases y licks), **Mis baterías**, **Mis acordes** y **Mis arpegios**. Archivo → Componer un bajo nuevo / una batería nueva.
- Componer: panel **Pistas de la canción** con cinco carriles (Acordes, Arpegios, Licks, Baterías y Bajos), una casilla por compás para poner o quitar lo de tus bibliotecas.
- Casillas para **borrar varios a la vez** en Mis bajos, guitarras, baterías, acordes, arpegios, Mis frases y Mis canciones.
- Arreglados los botones de confirmar de la batería y de «Poner en toda la canción».

## 8.9.2 — diciembre de 2026

- Todo lo compuesto en Tablatura va a la canción: frase o lick, **acordes** elegidos en la pista (con su **rasgueo** o **arpegio**), **bajo** y **batería**, compás a compás. «Usar en Componer» incluye también los compases que solo tienen acordes, bajo o batería.
- Componer como **máster**: la mezcla de pistas (M, S y volumen) se usa también al exportar MP3 y WAV.

## 8.9.1 — diciembre de 2026

- Componer: fila de **Pistas de toda la canción** (Acordes, Fraseo, Bajo, Batería y Voz) con silenciar, solo y volumen: oír solo el bajo, solo el fraseo… de principio a fin.
- Tablatura: componer por pistas aparte de Componer; **✎ Acordes** elige los acordes de la pista compás a compás (rasgueo o arpegio).
- Bajo: al editarlo, las notas suenan con **sonido de bajo**; la tablatura de 4 cuerdas muestra el nombre de cada nota y el mástil las notas de la escala en **cifrado americano** (C, D, E…).

## 8.9.0 — diciembre de 2026

- Tablatura: **guitarra MIDI** (Fishman TriplePlay y otras) en el PC. Un canal por cuerda: cuerda y traste exactos. «Escribir al tocar» nota a nota (los acordes van en la misma columna) y «Grabar en tiempo real» con claqueta y ajuste a negras, corcheas o semicorcheas.
- Funciona también para el **bajo**: con ✎ Bajo activo, lo que tocas se escribe en la tablatura de guitarra y en la de bajo de 4 cuerdas a la vez.
- Windows: permiso de MIDI en la app; la actualización ligera también actualiza los archivos de la voz con IA.

## 8.8.1 — diciembre de 2026

- Tablatura: al editar el bajo aparece debajo una **tablatura de bajo de 4 cuerdas** (Mi La Re Sol) con las mismas notas; se puede editar en cualquiera de las dos y se sincronizan (teclado, botones 0–12 o mástil).

## 8.8.0 — diciembre de 2026

- Componer: exportar la canción en **MP3** (con la voz si la tiene) y **compartirla** por WhatsApp, correo, Telegram… (Exportar ▾ y Compartir → «Canción en MP3»). Codificado en el propio aparato con lamejs (LGPL-3.0).

## 8.7.0 — diciembre de 2026

- Tablatura: la pista Acordes elige **Acordes / Arpegio**; el arpegio elegido suena en vez del rasgueo y tu frase o lick va aparte. Al guardar en la canción, esos compases tocan el arpegio y conservan la frase.
- Componer: cada sección elige si la guitarra toca acordes o un arpegio (aparte del fraseo); la tablatura de la canción lo muestra.
- Poner un arpegio en la canción ya no borra el fraseo ni los licks.

## 8.6.0 — diciembre de 2026

- Arpegios: botones «Empieza rápido» (Ascendente, Travis, Bajo + pinza…) para tener un arpegio con un toque y cambiarlo.
- Nuevo panel «Arpegios de tu canción»: abrir el arpegio de cada parte, editarlo y volver a ponerlo (opcional), conservando su bajo y batería.
- Cada parte guarda su propio rasgueo o arpegio con nombre propio (p. ej. «Mi arpegio · Verso»).

## 8.5.1 — diciembre de 2026

- Tablatura: el mástil muestra siempre la escala de la tónica (la tonalidad), fija; ya no cambia con el acorde de cada compás.

## 8.5.0 — diciembre de 2026

- Tablatura: fila de **Pistas** (Guitarra, Acordes, Bajo, Batería) con M (silenciar), S (solo) y volumen.
- El **bajo** se edita en la tablatura de guitarra y suena una octava más grave; viene escrito por defecto según los acordes de fondo.
- La **batería** se edita en una rejilla por compás (bombo, caja, charles), partiendo de la del ritmo.
- «Guardar en la canción» / «Usar en Componer» llevan tu bajo y tu batería a esos compases; Componer y la exportación los tocan.
- Rasgueos: nuevo panel **Rasgueos de tu canción** para abrir el rasgueo de cada parte, editarlo y volver a ponerlo (opcional).

## 8.4.1 — diciembre de 2026
- Clon de voz: el instalador añade las librerías que Seed-VC usa sin declararlas (flatten-dict, julius, ffmpy, rich, argbind…) y comprueba que todo carga antes de bajar los modelos. Antes fallaba con «No module named 'flatten_dict'» y la canción seguía con la voz de CHiAKi.
- Grabar tu voz eligiendo la entrada (Focusrite u otra interfaz), con medidor de nivel, sin filtros por defecto y usando el canal que lleva la voz.
- Si «Cantar con mi voz» está activado pero el clon no está listo, Armonía lo dice claramente.

## 8.4.0 — diciembre de 2026
- **Tu voz clonada (PC)**: grabas de 10 a 30 s con el micro y la canción la canta tu propia voz. CHiAKi canta la letra y la melodía y el clon (Seed-VC, modo voz cantada a 44,1 kHz) le pone tu timbre; la octava se ajusta sola o la eliges.
  - `ia/instalar-clon.bat`: Python propio, PyTorch 2.8 con CUDA 12.8 (RTX serie 50), Seed-VC 0.4.3 y sus modelos. Registro en Descargas.
  - `ia/clon/armonia_clon.py` (GPL-3.0, programa aparte): servidor en 127.0.0.1:8778.
- **Exportar la canción con voz**: WAV estéreo con la música y la voz cantada mezcladas (Exportar ▾ → WAV o en 🎤 Voz).

## 8.3.2 — diciembre de 2026
- Corregido: si la voz con IA arrancaba mientras se instalaba, se quedaba en «No encuentro la voz» hasta reiniciar Armonía. Ahora lo reintenta sola.
- Probado en un PC real (RTX 5060, CUDA): CHiAKi canta una canción de 152 s y queda guardada en la canción.

## 8.3.1 — diciembre de 2026
- Corregido: el botón «Instalar la voz con IA» daba «spawn cmd.exe ENOENT» en algunos PC. Ahora abre el instalador como un doble clic y nunca muestra errores del proceso principal.
- El instalador fija las rutas de Windows por sí mismo (curl, tar, PowerShell).

## 8.3.0 — diciembre de 2026
- **Voz con IA en el PC, gratis y en segundo plano**: botón «🎤 Cantar mi canción con IA» en Componer → 🎤 Voz. La voz CHiAKi (DiffSinger) canta tu letra con tu melodía sobre tu música y queda guardada en la canción.
  - Autoinstalador `instalar-ia.bat` (también desde el botón «Instalar la voz con IA»): Python privado, ONNX Runtime para la GPU (NVIDIA CUDA; si no, DirectML; si no, CPU), la voz CHiAKi desde su web oficial y una prueba cantada. Registro en Descargas.
  - Motor `ia/armonia_voz.py`: sigue el renderizador DiffSinger de OpenUtau (fonemas con el G2P español de OpenUtau, duraciones, tono, varianza, acústico, vocoder) y sirve en 127.0.0.1:8777; Armonía lo arranca solo.
- Móvil y tablet: abren la canción compartida con su voz y la tocan.
- Actualización ligera para Windows (`Armonia-VER-Actualizacion-Windows.zip`).

## 8.2.0 — diciembre de 2026
- **🎤 Voz que canta tu letra** (Componer → 🎤 Voz):
  - Pega la letra entera y Armonía la coloca sola sobre tu música: cada estrofa en una sección cantada (o la indicada con [Verso], [Estribillo], [Puente]), cada verso repartido por los compases según sus sílabas; los estribillos que falten repiten la letra.
  - Melodía inventada con tus acordes, tonalidad y tempo: sílabas en español con su acento en el pulso, sinalefa, frases que terminan en nota larga; 🎲 otra melodía por canción o sección; voz de mujer u hombre.
  - Voz guía dentro de la app que canta las vocales de la melodía sobre tu canción.
  - Exporta la voz con letra (MusicXML y MIDI) y la música sin voz (WAV) para OpenUtau o Synthesizer V.
  - Carga la voz cantada (WAV/MP3): se guarda con la canción y suena a tiempo, con volumen y ajuste en ms.
  - Al compartir la canción (.armonia) viaja con su voz: el móvil y la tablet la abren y la tocan.

## 8.1.0 — diciembre de 2026
- Editor de frases y licks rehecho **como Guitar Pro**: partitura y tablatura juntas, barra de figuras y técnicas, mástil abajo y teclado de trastes en tablet y móvil.
- Atajos de teclado de Guitar Pro: números = traste, + acorta y − alarga la figura, . puntillo, / tresillo, R silencio, letras para las técnicas, Ctrl+←→ por compás.
- Corregido: cada tecla actuaba dos o tres veces tras cambiar de pantalla (editor de frases y Componer); las cifras rápidas se unían en trastes de dos cifras; las figuras que no cabían descuadraban el compás.
- Componer más sencillo: exportaciones en «Exportar ▾» y lo menos usado (fraseo, modular, repetir, bajo, batería, diagramas) en «⋯ Más opciones».
- Ayuda y manual actualizados.

## 8.0.4 — diciembre de 2026
- **Tus trastes en la tablatura**: tras grabar con la guitarra eliges dónde tenías la mano (al aire, traste 3, 5, 7, 9 o 12) y las notas se colocan en esa zona del mástil; se recuerda para la próxima toma.
- **💾 Guardar el audio de la toma** (WAV) para revisar lo que oyó Armonía.

## 8.0.3 — diciembre de 2026
- **Tomas de guitarra más fiables**: el seguidor de tono trabaja con más resolución, corrige errores de octava y de quinta (armónicos del ataque y de la cola), separa bien las notas repetidas y corrige las notas del modo «Dejando sonar» y de los arpegios. En pruebas con guitarra simulada (micro de móvil, sala y ruido): melodías del 86 % al 98 % de notas exactas; arpegios que se dejan sonar del 45 % al 89 %.

## 8.0.2 — diciembre de 2026
- **Ideas por estilo**: tonalidades mayores y menores; las progresiones del otro modo se muestran en la relativa.
- **Estudio → Mis acordes y arpegios**: al grabar con la guitarra se respeta la forma pisada en pantalla y solo se escriben notas del acorde; el mástil muestra el nombre de cada nota.
- **Tablatura**: se escribe en negras por defecto; grabar **por compases** (y encadenar compás a compás), al final o en el cursor; el mástil con la escala se ve en la ventana de grabación. Las duraciones, silencios, bends, ligados y slides tocados se escriben con su figura.

## 8.0.1 — diciembre de 2026
- **Grabar frases con la guitarra**: nueva opción «Empieza a escribir». Con «En la primera nota que toques» no se escribe el silencio del principio aunque tardes en empezar. Con «Respetando los silencios» se sigue la claqueta, para anacrusas o entradas a contratiempo.
- Cada nota dura en la rejilla lo que sonó en la guitarra; si la apagas antes, se escribe el silencio hasta la siguiente.
- Los ligados y slides se escriben en la misma cuerda que la nota anterior, y los bends y el vibrato nunca en una cuerda al aire. La lista de notas grabadas muestra las técnicas detectadas.

## 8.0.0 — diciembre de 2026
- **Interfaz en inglés**: toda la app, la ayuda y el manual en pantalla, con botón **ES / EN**. El español sigue siendo el idioma principal.
- **Afinaciones**: Drop D, Drop C♯, Drop C, DADGAD, Open G/D/E/A/C, medio tono y un tono abajo. Acordes, mástil, tablatura y sonido se adaptan.
- **Bajo de 4 y 5 cuerdas** en el editor de tablatura.
- **Exportar a Guitar Pro / MusicXML**: tablaturas (pentagrama + TAB con técnicas) y canciones (cifrado, secciones y letra).
- **Micrófono**: modo «Nota a nota» para frases y solos que reconoce ligados, slides, bends (y bend y soltar) y vibrato; nuevo «Sentido del rasgueo» (Automático / Todo hacia abajo / Alterno).
- **Sincronización entre dispositivos** sin cuentas: carpeta en la nube automática (Windows) o copia por Drive, WhatsApp o correo.
- **Arpegios**: en la canción suenan solo las notas de tu patrón (misma digitación que en el editor y sin fraseo encima); al grabar un arpegio solo se escriben las notas exactas.
- **Google Play**: paquete .aab (targetSdk 36) y ficha completa en `store/google-play/`.

## 7.3.0 — diciembre de 2026
- **Inicio** (Windows): pantalla de bienvenida animada, cuerdas interactivas que suenan al pasar el ratón, 8 accesos directos y «Continúa donde lo dejaste».
- **Modo sencillo**, menú agrupado (Crear / Aprender / Útiles) con indicador deslizante y animaciones renovadas.
- **💡 Consejos inteligentes** en todas las secciones: analizan tu canción, frase, arpegio o rasgueo y proponen mejoras concretas.
- **Ideas por estilo**: consejos para crear progresiones en los 48 estilos, estadísticas reales, progresiones modelo e «Inventar».
- **Modulaciones** (opcionales): 7 formas de cambiar de tono, para escuchar y aplicar a una sección (🔀 Modular en Componer).

## 7.2.0
- Android: botones más grandes, menú inferior con nombres completos, círculo de quintas que cabe en pantalla, carga más rápida, pantalla encendida mientras suena, teclas de volumen y compensación automática del retraso del micrófono.

## 7.1.0 — diciembre de 2026
- **Micrófono mucho más preciso**: descarta golpes, ruido de púa, zumbido y la claqueta que se cuela; comprueba que cada nota tenga sus armónicos y siga sonando; corrige errores de octava y de subarmónicos; ajusta sola la afinación de la guitarra aunque esté algo alta o baja.
- **Filtro de ruido** (Suave / Normal / Fuerte) en la ventana de grabación.
- En pruebas con ruido de sala, zumbido, golpes y claqueta, las notas falsas bajan de ~50 % a ~2 %.

## 7.0.0 — diciembre de 2026
- **Estudio → 🎤 Grabar progresión y rasgueo**: rasguea tu progresión con la guitarra y Armonía escribe los acordes, la tonalidad y el rasgueo. Escúchalo, corrige acordes y guárdalo en Mis progresiones, en Mis ritmos, llévalo a Componer o ábrelo en el editor de rasgueos.
- **Estudio → Mis acordes y arpegios → 🎤 Grabar con la guitarra**: toca un arpegio y se escriben el acorde y la cuerda de cada paso.
- El rasgueo «típico» se calcula casilla a casilla cuando no hay dos compases iguales.

## 6.9.0 — diciembre de 2026
- Una frase, un lick o un arpegio distinto **en cada acorde** de la canción: «✎ Frase o arpegio por acorde» pasa todos los acordes de Componer a la tablatura y «Guardar en la canción» los devuelve.
- Tocar con la guitarra directamente sobre uno o varios compases, oyendo los acordes de la canción.
- Arpegios: «Todos los acordes de mi canción» y ritmo propio por compás.
- El instalador de Windows incluye el manual en PDF.

## 6.8.0
- **Micrófono**: reconocer acordes, escribir melodías, licks y arpegios tocados, y progresiones con su rasgueo.

## 6.7.0
- Un patrón de arpegio distinto por acorde.
- Instalador de Windows (NSIS) con asociación de archivos `.armonia`.

## 6.6.0
- Elegir acordes tocando el compás (sin arrastrar), con todos los tipos de acorde.

## 6.5.0
- Sección **Tablatura**: editor de frases y licks con técnicas, editor de arpegios por voces y editor de rasgueos.
- Melodía encima de los acordes en la tablatura de la canción; cancionero PDF en tablatura.
- Manual integrado (F1) y en PDF.

## 6.4.0
- App de Android (móvil y tablet) con el mismo código que Windows.
- Compartir canciones por archivo, código, WhatsApp o correo.

## 6.0 – 6.3
- Versión multiplataforma: compositor de canciones, 775 progresiones por dificultad y tablatura de toda la canción.
