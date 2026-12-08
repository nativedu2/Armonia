# Armonía en Google Play: todo lo que te pide Play Console

## 0. Antes de empezar (lo haces tú)
1. Entra en **https://play.google.com/console/signup** con tu cuenta de Google.
2. Elige **cuenta personal** (o de organización si tienes empresa con número D-U-N-S).
3. Paga la cuota única de **25 US$** y completa la **verificación de identidad** (documento y, a veces, verificación del teléfono). Puede tardar unos días.
4. **Importante, cuentas personales nuevas:** antes de publicar para todos, Google exige una **prueba cerrada con al menos 12 probadores durante 14 días seguidos**, y que la usen de verdad. Después pides el «acceso a producción». Cuenta con unas 3 semanas en total para la primera publicación.

## 1. Crear la app
- Nombre: **Armonía – Guitarra y composición**
- Idioma predeterminado: **Español (España) – es-ES**
- Aplicación o juego: **Aplicación** · Gratis o de pago: **Gratis**
- Paquete del archivo: `com.acordes.armonia.studio` (ya va dentro del .aab)

## 2. Archivo que subes
- **Armonia-8.0.0-GooglePlay.aab** (versión 8.0.0, código 80, targetSdk 36 como exige Play).
- **Firma de apps de Google Play:** acepta la opción recomendada. El .aab va firmado con la clave de subida de Armonía (la misma del APK). Guarda bien esa clave: Play la pedirá en cada actualización.

## 3. Ficha de Play Store (es-ES)
**Descripción breve (máx. 80):**
Compón canciones, escribe tablaturas y toca con tu guitarra: Armonía te escucha.

**Descripción completa:**
Armonía es un estudio de guitarra completo para aprender armonía y componer tus canciones. Todo funciona sin conexión, sin cuentas y sin anuncios.

🎵 COMPONER
• Crea canciones por bloques (intro, verso, estribillo, puente…) con acordes, letra, ritmo, bajo y batería.
• «Componer por mí» crea una canción completa del estilo que elijas como punto de partida.
• Acordes sugeridos según canciones reales, acordes prestados, dominantes secundarios y modulaciones.

🎸 TABLATURA
• Escribe frases, licks y solos con todas las técnicas: bends, ligados, slides, vibrato, armónicos, palm mute…
• Editor de arpegios y de rasgueos, con biblioteca de patrones reales.
• Guitarra o bajo de 4 y 5 cuerdas.

🎤 TOCA Y ARMONÍA TE ESCUCHA
• Rasguea y escribe los acordes y el rasgueo.
• Toca una melodía y la pasa a tablatura, con ligados, slides, bends y vibrato.
• Afinador por cuerdas o cromático.

📚 APRENDER
• 775 progresiones de 48 estilos ordenadas por dificultad, con ritmos y fraseos.
• Escalas y modos en el mástil, círculo de quintas y entrenamiento del oído.
• Ideas y consejos para crear progresiones en cada estilo.

🎚️ AFINACIONES Y EXPORTAR
• Drop D, DADGAD, Open G, Open D, Open E y más.
• Exporta a Guitar Pro / MusicXML, MIDI, WAV y PDF.
• Sincroniza tus canciones entre el móvil, la tablet y el PC sin cuentas.

Interfaz en español e inglés.

**Ficha en inglés (añade el idioma «Inglés (Estados Unidos) – en-US»):**
- Breve: *Compose songs, write tabs and play your guitar: Armonía listens to you.*
- Completa: traducción de la descripción anterior (Compose · Tablature · Play and Armonía listens · Learn · Tunings and export · English and Spanish interface).

**Recursos gráficos (en esta carpeta):**
- Icono: `icono-512.png` (512×512)
- Gráfico destacado: `grafico-destacado-1024x500.png`
- Capturas de teléfono: `movil-1…6-*.png` (1080×2160)
- Capturas de tablet de 10": `tablet-1…4-*.png` (2560×1600)

**Categoría:** Música y audio · **Etiquetas:** Música, Educación
**Correo de contacto:** info@43aye3.es · **Sitio web:** https://github.com/nativedu2/Armonia

## 4. Contenido de la aplicación
- **Política de privacidad (URL):** https://github.com/nativedu2/Armonia/blob/main/PRIVACY.md
- **Acceso a la app:** «Toda la funcionalidad está disponible sin restricciones» (no hay inicio de sesión).
- **Anuncios:** No contiene anuncios.
- **Clasificación de contenido** (cuestionario IARC): categoría «Todas las demás aplicaciones» → responde **No** a violencia, sexo, lenguaje, drogas, juego, compras, interacción entre usuarios y ubicación. Resultado esperado: PEGI 3 / Todos.
- **Público objetivo:** marca **13-15, 16-17 y 18+** (si marcas menores de 13 entra en la política de Familias, que pide más requisitos).
- **Seguridad de los datos:**
  - ¿Recoge o comparte datos de usuario? → **No**.
  - El audio del micrófono se procesa en el dispositivo y no sale de él, así que no cuenta como «recogido».
  - ¿Cifrado en tránsito? → no aplica (no transmite datos). ¿Puede el usuario pedir que se borren? → no aplica (no hay datos en servidores).
- **Permisos:** RECORD_AUDIO (micrófono) → se usa para el afinador y para reconocer lo que tocas; solo cuando el usuario lo activa.
- **Apps gubernamentales / financieras / de salud / noticias:** No.

## 5. Prueba cerrada (obligatoria en cuentas personales nuevas)
1. **Pruebas → Prueba cerrada → Crear pista**, sube el .aab y añade una lista de correos (mínimo 12 personas; mejor 15 por si alguien se da de baja).
2. Envía a cada probador el **enlace de participación**: deben aceptar la invitación, instalar Armonía desde Play y **abrirla y usarla varios días** durante 14 días seguidos.
3. A los 14 días: **Panel → Solicitar acceso a producción**, responde las preguntas sobre la prueba.
4. Cuando lo aprueben: **Producción → Crear versión**, sube el mismo .aab (o uno nuevo con código mayor), notas de la versión y **Enviar a revisión**.

**Notas de la versión 8.0.0:**
<es-ES>
Interfaz en español e inglés · Afinaciones Drop D, DADGAD, Open G… y bajo de 4/5 cuerdas · Exportar a Guitar Pro / MusicXML · Micrófono: melodías con ligados, slides, bends y vibrato, y mejor sentido del rasgueo · Sincronización entre dispositivos · Arpegios: en la canción suenan solo las notas de tu patrón.
</es-ES>
<en-US>
English and Spanish interface · Drop D, DADGAD, Open G… tunings and 4/5-string bass · Export to Guitar Pro / MusicXML · Microphone: melodies with hammer-ons, slides, bends and vibrato, and better strum direction · Sync between devices · Arpeggios: only the notes of your pattern play in the song.
</en-US>
