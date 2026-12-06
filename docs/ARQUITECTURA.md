# Arquitectura de Armonía

Armonía es una aplicación web sin paso de compilación (HTML, CSS y JavaScript «vanilla») que se ejecuta dentro de un contenedor nativo:

- **Windows:** Electron 45.
- **Android:** WebView nativa.

Un único código sirve para escritorio, móvil y tablet.

## 1. Capas

| Capa | Archivos | Qué hace |
|---|---|---|
| Datos | `data.js`, `progs-extra.js`, `samples.js` | Estilos, 775 progresiones, ritmos, 576 licks y muestras PCM de guitarra acústica, eléctrica, nylon y bajo (base64, 16 bits) |
| Núcleo musical | `core.js`, `difficulty.js` | Teoría: notas, escalas, grados romanos, calidades de acorde, voicings con y sin cejilla, ritmos, aplicación de licks, puntuación de dificultad |
| Audio | `audio.js` | Sintetizador en AudioWorklet, planificación por *frames*, render sin conexión a WAV y exportación MIDI |
| Interfaz | `ui.js`, `app.js`, `screens.js` | Componentes (mástil, diagramas, tablatura, menús, modales), navegación y pantallas: Escalas, Progresiones, Prestados, Quintas, Afinador, Estudio |
| Compositor | `compose.js` | Canciones por secciones y compases, paleta y selector de acordes, reproducción, cancionero PDF, compartir |
| Tablatura | `tabeditor.js` | Editores de frases/licks, arpegios por voces y rasgueos; acordes de fondo; enlace con la canción |
| Micrófono | `listen.js` | Grabación, detección de ataques, notas, acordes y rasgueo |
| Ayuda | `help.js`, `help-img/` | Manual integrado con buscador, capturas e impresión a PDF |

## 2. Núcleo musical (`core.js`)

Es un port línea a línea del motor Java de la primera versión de Armonía para Android.

- Un exportador (`tools/exporter-java`) volcó los datos y **5.783 vectores de prueba** desde el motor original.
- `app/test/core.test.mjs` comprueba que el port da exactamente los mismos resultados.

Conceptos clave:

- **Acorde (`Chord`)**: grado relativo a la tonalidad (`rel`, `letterOff`), calidad (`q`, una de 24) y origen (diatónico, prestado, secundario, sustituto). Se serializa como `rel,letter,q,origin,label`.
- **Voicing**: `Voicing.forChord(raíz, calidad)` devuelve varias digitaciones (`frets[0]` = 6.ª cuerda; −1 = cuerda al aire muda).
- **Ritmo (`Rhythm`)**: cadenas por paso para guitarra (`gtr`), bajo, melodía y articulación, y batería (`kick`, `snare`, `hat`), con `beats`, `steps` y `swing`.
  - Guitarra: `D`/`d` abajo fuerte o suave, `U`/`u` arriba, `P` palm mute, `X` golpe apagado, `1`–`6` cuerda desde el bajo.
  - Códigos ≥ 256 = máscara de voces para pinzas y arpegios (+64 = acento).
- **Licks**: melodías por grados o por trastes (`fretToken`) que se transponen a cada acorde con `Licks.apply`.

## 3. Motor de audio (`audio.js`)

- **AudioWorklet** con bancos de muestras por instrumento. Cada nota se reproduce con transposición, envolvente, *pan* por cuerda y reverb de 4 líneas.
- **Rasgueos realistas**: cada cuerda arranca con un pequeño desfase (≈16 ms abajo, 12 ms arriba).
- **Técnicas de tablatura**: `bend {from,to,start,len,hold}`, vibrato, armónicos, ligados, slides y notas muertas.
- **Planificación** en *frames* de 44,1 kHz, independiente del reloj de la interfaz.
- **Exportación**: el mismo motor en un `OfflineAudioContext` genera el WAV, y un escritor propio genera el MIDI (guitarra, bajo, melodía y batería en canal 10).

> Electron y WebView necesitan un origen seguro para cargar el AudioWorklet: Windows sirve la app por `app://armonia/` y Android por `https://armonia.app/` (interceptado).

## 4. Reconocimiento por micrófono (`listen.js`)

Todo es código propio; no hay servicios externos:

1. **FFT radix-2** y ventana de Hann.
2. **Ataques (onsets)**: flujo espectral logarítmico con umbral adaptativo.
3. **Notas**: en cada ataque se resta el espectro de antes al de después y se busca el tono con mayor **salencia armónica** (suma ponderada de 6 armónicos, con corrección de octava). Así funciona también con arpegios en los que las notas anteriores siguen sonando.
4. **Acordes**: estimación multinota iterativa (se extrae la nota más fuerte y se atenúan sus armónicos), plegado a 12 clases (croma) y comparación con plantillas de 19 calidades, con *priors* y el bajo.
5. **Rasgueo**:
   - Los ataques se cuantizan a la rejilla del compás.
   - La dirección sigue la regla del péndulo de la mano (abajo en las partes fuertes de la subdivisión, arriba en las débiles).
   - La intensidad decide si el golpe es fuerte o suave.
6. **Tablatura**:
   - Programación dinámica para elegir cuerda y traste con el menor movimiento de mano.
   - Cuantización a figuras sin cruzar barras de compás.

Resultados con audio sintetizado:
- Acordes: 10/12 en primera opción, 12/12 entre las dos primeras.
- Arpegio de 8 notas: 8/8, con tiempos exactos.

## 5. Plataformas

### Windows (`app/main.js`, `scripts/build-win.sh`)
- Electron 45, ventana sin marco con *title bar overlay*, instancia única.
- Abre los archivos `.armonia` recibidos por línea de comandos.
- Distribución:
  - **Instalador NSIS** (`scripts/installer.nsi`) por usuario, sin administrador, con asociación `.armonia` y el manual incluido.
  - **MSIX** para la Microsoft Store (`tools/msix.py`): empaquetador propio que genera el manifiesto, el *block map* SHA-256 por bloques de 64 KB y `[Content_Types].xml`.

### Android (`android/`, `scripts/build-android.sh`)
- `MainActivity` con WebView. Sirve los *assets* como `https://armonia.app/`.
- Puente `AndroidBridge` con estas funciones:
  - `save` (MediaStore, Descargas/Armonia)
  - `share` (menú de compartir con `FilesProvider` propio)
  - `shareText`, `copy`
  - `print` (PrintManager / PDF)
- Permiso de micrófono en tiempo de ejecución, botón atrás y apertura de `.armonia` desde WhatsApp o Gmail.
- Compilado solo con APIs de nivel 23 (`javac` + `dalvik-exchange` + `aapt` + `zipalign` + `apksigner`).

## 6. Datos del usuario

Las canciones, tablaturas, ritmos propios y ajustes se guardan en el almacenamiento local de la app (`localStorage`). Desde **Datos → Exportar / Importar** se hacen copias de seguridad en JSON.
