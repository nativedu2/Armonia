# Armonía · Ficha para la Microsoft Store (Partner Center)

Cuenta: **info@43aye3.es** · Idioma de la ficha: **Español (España) — es-ES**. El paquete MSIX declara es-ES, así que la ficha tiene que estar en ese idioma.

---

## 1. Reservar el nombre
Partner Center → **Aplicaciones y juegos** → **Nuevo producto** → **Aplicación MSIX o PWA** → nombre:

1. **Armonía** (si está libre)
2. Alternativas si está ocupado: **Armonía · Estudio de guitarra** · **Armonía Guitarra** · **Armonía 43AYE3**

---

## 2. Identidad del producto (la necesito para generar el MSIX)
Tu app → **Administración del producto → Identidad del producto**. Copia estos tres valores:

- `Package/Identity/Name` (ejemplo: `43AYE3.Armonia`)
- `Package/Identity/Publisher` (ejemplo: `CN=1A2B3C4D-…`)
- `Package/Properties/PublisherDisplayName` (ejemplo: `43AYE3`)

El MSIX se genera con esos tres valores exactos. Si no coinciden, Partner Center rechaza el paquete.

---

## 3. Precios y disponibilidad
- **Mercados:** todos (o solo España y Latinoamérica, si lo prefieres)
- **Visibilidad:** Pública
- **Precio:** Gratis (o el precio que decidas). Sin prueba.
- **Programación:** publicar en cuanto se apruebe

---

## 4. Propiedades
- **Categoría:** Música · **Subcategoría** (si la pide): Instrumentos / Aprendizaje · **Categoría secundaria:** Educación
- **Privacidad:** «¿Accede, recopila o transmite información personal?» → **Sí**. Usa el micrófono, que es una capacidad sensible, y la Store exige entonces una política de privacidad. Política: la del punto 9.
- **Sitio web:** https://www.43aye3.es (o la página de la app, si la creas)
- **Contacto de soporte:** info@43aye3.es
- **Declaraciones de producto:**
  - ☐ Accesible (déjalo sin marcar si no lo has probado con lector de pantalla)
  - ☑ Los clientes pueden instalar la app en unidades extraíbles
  - ☑ Copia de seguridad de datos de OneDrive
- **Requisitos del sistema:**
  - Mínimos: Windows 10 versión 1809 o posterior, 64 bits, 4 GB de RAM, 500 MB libres
  - Recomendados: 8 GB de RAM, micrófono (para el afinador y para tocar con la guitarra), auriculares o altavoces
- **Funciones / hardware:** Micrófono (opcional, recomendado) · Teclado y ratón · Táctil

---

## 5. Clasificación por edades (cuestionario IARC)
- Categoría: **Utilidad / Productividad / Referencia / Educación** (no es un juego)
- ¿Violencia, miedo, sexo, lenguaje soez, drogas, juegos de azar? → **No** a todo
- ¿Los usuarios pueden comunicarse o compartir contenido entre sí dentro de la app? → **No**. Se comparte con el menú del sistema, sin chat ni red propia.
- ¿Comparte la ubicación del usuario? → **No**
- ¿Permite compras digitales? → **No**
- ¿Navegación web sin restricciones? → **No**

Resultado esperado: **PEGI 3 / ESRB Everyone / Todos los públicos**.

---

## 6. Paquetes
Sube **`Armonia-<versión>.msix`**. Lo genero con tu identidad del punto 2. Va sin firmar: lo firma la Store.

- **Familia de dispositivos:** Windows 10/11 Desktop (solo Escritorio)
- **Capacidades declaradas:**
  - `runFullTrust`: aplicación de escritorio. Partner Center pide justificarla:
    > Armonía es una aplicación de escritorio (Electron) empaquetada como MSIX. Necesita runFullTrust porque es una app Win32 completa: motor de audio en tiempo real, exportación de archivos (PDF, MIDI, WAV) y apertura de archivos .armonia. No instala servicios ni controladores, y no modifica el sistema.
  - `microphone`: afinador y reconocimiento de lo que se toca con la guitarra.

---

## 7. Ficha de la tienda (es-ES)

### Nombre del producto
Armonía

### Descripción breve (máx. 1.000 caracteres; se ve arriba)
El estudio de guitarra para aprender armonía y componer tus canciones. Escalas en el mástil, 775 progresiones ordenadas por dificultad, acordes prestados, círculo de quintas, afinador, compositor de canciones con tablatura y editores de frases, licks, arpegios y rasgueos. Y ahora también te escucha: toca un acorde, una melodía o una progresión con tu guitarra y Armonía la escribe por ti.

### Descripción (máx. 10.000 caracteres)
Armonía es un estudio completo de guitarra para entender la armonía y convertirla en canciones. Todo se ve en el mástil, todo suena con guitarras reales y todo se puede tocar, escuchar y exportar.

COMPONER
• Escribe tu canción por secciones (intro, verso, estribillo, puente…), con uno o dos acordes por compás y la letra debajo.
• Toca un compás y elige el acorde en una ventana muy clara: sugerencias según lo que suele venir después, acordes de la tonalidad, prestados y dominantes secundarios, y cualquier acorde con todos sus tipos (séptimas, sextas, sus, novenas…).
• «Componer por mí» y «Rellenar con progresión» te dan un punto de partida real del estilo que elijas.
• Debajo del mástil ves la tablatura de toda la canción, con la melodía encima, el diagrama de cada acorde y la letra.
• Exporta el cancionero en PDF con tablatura y digitaciones, y la canción en MIDI y WAV.

TABLATURA: FRASES, LICKS, ARPEGIOS Y RASGUEOS
• Editor de frases y licks con el mástil y la escala encima: bends, ligados, slides, vibrato, palm mute, armónicos, tapping y más.
• Pasa todos los acordes de tu canción y escribe una frase, un lick o un arpegio distinto en cada acorde.
• Editor de arpegios por voces (pinzas, acentos) con 14 patrones listos y un patrón distinto para cada acorde si quieres.
• Editor de rasgueos con 20 ritmos (pop, rumba, reggae, bossa, funk…).
• Tamaño de rejilla, tresillos, compases simples y compuestos.

TOCA CON TU GUITARRA (MICRÓFONO)
• Toca un acorde y Armonía lo reconoce.
• Toca una melodía, un lick o un arpegio y se escriben las notas en la tablatura, en la cuerda y traste más cómodos.
• Rasguea una progresión al ritmo de la claqueta: se ponen los acordes de cada compás y tu rasgueo.
• Todo el sonido se analiza en tu equipo. No se graba ni se envía a ninguna parte.

APRENDER ARMONÍA
• Escalas y modos en el mástil, con intervalos de colores.
• 775 progresiones de 48 estilos (pop, rock, blues, jazz, flamenco, bossa, soul, reggae…), ordenadas por dificultad de Fácil a Experto.
• Acordes prestados y sustitutos explicados, y círculo de quintas interactivo.
• Afinador cromático y por cuerdas.
• Estudio: práctica, oído, rearmonización y voicings.

COMPARTIR
• Envía tus canciones y tablaturas como archivo .armonia o como código para pegar. Se abren con doble clic.

Incluye un manual con capturas y ayuda dentro de la app (tecla F1).

### Novedades de esta versión
- Una frase, un lick o un arpegio distinto en cada acorde de tu canción.
- Toca con la guitarra y Armonía escribe las notas, los acordes y el rasgueo.
- Editor de arpegios con un patrón por acorde.
- Elegir acordes tocando el compás, con todos los tipos de acorde.

### Características del producto (hasta 20, máx. 200 caracteres cada una)
1. Compositor de canciones por secciones, con letra, tablatura y diagramas de acordes
2. Elige cada acorde tocando el compás: sugerencias, tonalidad, prestados y todos los tipos de acorde
3. 775 progresiones de 48 estilos ordenadas por dificultad
4. Editor de frases y licks con bends, ligados, slides, vibrato y más
5. Una frase, lick o arpegio distinto en cada acorde de tu canción
6. Editor de arpegios por voces con un patrón por acorde
7. Editor de rasgueos con 20 ritmos listos
8. Toca con tu guitarra: reconoce acordes, notas y rasgueos por el micrófono
9. Escalas y modos en el mástil con intervalos de colores
10. Acordes prestados, dominantes secundarios y sustitutos
11. Círculo de quintas interactivo
12. Afinador cromático y por cuerdas
13. Exporta PDF con tablatura, MIDI y WAV
14. Comparte canciones y tablaturas como archivo o código
15. Manual completo con capturas y ayuda integrada (F1)

### Términos de búsqueda (hasta 7)
guitarra · acordes · tablatura · armonía · progresiones · componer canciones · afinador

### Capturas de pantalla (escritorio, 1920×1080 PNG; carpeta `capturas/`)
| Archivo | Texto alternativo / pie |
|---|---|
| 01-componer.png | Compón tu canción por secciones, con letra y acordes |
| 02-componer-tab.png | La tablatura de toda la canción, con la melodía encima y el diagrama de cada acorde |
| 03-elegir-acorde.png | Toca un compás y elige el acorde: sugeridos, de la tonalidad, prestados y todos los tipos |
| 04-tablatura.png | Editor de frases y licks con el mástil y la escala encima |
| 05-tablatura-tab.png | Bends, ligados, slides y vibrato sobre los acordes de fondo |
| 06-arpegios.png | Editor de arpegios por voces, con un patrón por acorde |
| 07-rasgueos.png | Editor de rasgueos con 20 ritmos listos |
| 08-progresiones.png | 775 progresiones de 48 estilos, por dificultad |
| 09-escalas.png | Escalas y modos en el mástil |
| 10-quintas.png | Círculo de quintas interactivo |

### Logotipos e imágenes (carpeta `imagenes/`)
- Logotipo de la tienda 1:1 300×300: `logo-tienda-300x300.png`
- Arte de caja 1:1: `caja-1x1-1080.png` / `caja-1x1-2160.png`
- Póster 2:3: `poster-2x3-720x1080.png` / `poster-2x3-1440x2160.png`
- Portada 16:9 (superhéroe): `portada-16x9-1920x1080.png` / `portada-16x9-3840x2160.png`

### Copyright y marca
© 2026 43AYE3. Todos los derechos reservados.

### Términos de licencia adicionales
(Vacío: se aplican los términos estándar de la Microsoft Store.)

---

## 8. Notas para la certificación
> Armonía no necesita cuenta ni conexión a Internet. Para probar el micrófono: Componer → toca un compás → «🎤 Tócalo con la guitarra» (o el Afinador). Si no hay micrófono, el resto de la app funciona igual. Ayuda: tecla F1 o botón «? Ayuda».

---

## 9. Política de privacidad
Archivo `politica-privacidad.html` (publícalo en https://www.43aye3.es/armonia/privacidad) o pega el texto de `politica-privacidad.txt` en el campo de texto de Partner Center.
