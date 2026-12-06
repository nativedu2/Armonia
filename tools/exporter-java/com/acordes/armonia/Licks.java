package com.acordes.armonia;

import android.content.Context;
import com.acordes.armonia.Theory;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/* loaded from: classes.dex */
public final class Licks {
    private static final List<Lick> IMPORTED;
    public static final String PATTERNS = "Patrones de escala (ejercicios)";
    public static final String[] CATS = {"Blues clásico", "Blues", "Rock", "Jazz", "Country", "Flamenco", "Funk", "Metal", "Pop / Balada", "Latino", "Reggae", "Celta / Folk", "Gospel / Soul", "Exóticos / Cine", PATTERNS};
    static final Lick[] MASTERS = {L("Blues clásico", "Caja de B.B. · bend corto y vibrato", "Dórico", "1' 2' 1'* - 1' 6 5 - 1'~ - - -", "En el estilo de B.B. King: la «caja» encima de la pentatónica (1-2-4-5-6), bend de medio tono y vibrato de mariposa. Pocas notas, mucho aire."), L("Blues clásico", "B.B. · subir a la tónica", "Pentatónica menor", "b7^ - b7r 5 - 4 5 1'~ - - - -", "Estilo B.B. King: bend de la b7 hasta la tónica, soltarlo y resolver en la tónica aguda con vibrato largo."), L("Blues clásico", "B.B. · la sexta dulce", "Blues mayor", "6 1' 2' 1' 6 5 6 1'~ - - - -", "Estilo B.B. King en blues mayor: la 6ª y la 9ª dan el sonido dulce y elegante."), L("Blues clásico", "B.B. · pregunta en la 9ª", "Dórico", "2'* - 1' 6 1' - 2'^ - 1'~ - - -", "Estilo B.B. King: frase-pregunta que se apoya en la 9ª con bends cortos."), L("Blues clásico", "Albert King · bend largo de 4ª", "Pentatónica menor", "4^ - 4^ - 4r b3 1 - b3^ - 1~ -", "Estilo Albert King: bends enormes y lentos en la 4ª y la b3, ataque fuerte con el pulgar."), L("Blues clásico", "Albert King · grito en la b7", "Pentatónica menor", "b7'^ - - b7'r 5' 4' 5' - 1'~ - - -", "Estilo Albert King en registro agudo: bend de la b7 que «grita» y bajada a la 5ª."), L("Blues clásico", "Freddie King · tresillo agresivo", "Pentatónica menor", "1' 1' b7 5 b7 5 4 5 4 b3 1 -", "Estilo Freddie King: tresillos rápidos y punzantes con púa metálica, de la tónica alta a la grave."), L("Blues clásico", "Freddie King · bend al unísono", "Pentatónica menor", "4^ 1' 4^ 1' 4^ 1' b7 5 4 b3 1~ -", "Estilo Freddie King: bend de la 4ª contra la tónica en la cuerda de al lado, repetido para crear tensión."), L("Blues clásico", "T-Bone · arpegio de 9ª", "Mixolidio", "3 5 b7 2' 1' b7 6 5 3 1 - -", "Estilo T-Bone Walker: sube por el arpegio de dominante con 9ª y baja con la 6ª. Blues jazzístico de Texas."), L("Blues clásico", "T-Bone · slide a la sexta", "Mixolidio", "6/ - 5 3 1 6, 1 - 3 5 6~ -", "Estilo T-Bone Walker: entra deslizando a la 6ª, baja por el acorde y vuelve a la 6ª con vibrato."), L("Blues clásico", "Delta · turnaround con pedal", "Blues menor", "1' b7 1' 6 1' b6 1' 5 - 5, - -", "Turnaround de blues del Delta (estilo Robert Johnson): tónica aguda como pedal y bajada cromática b7-6-b6-5, acaba en la 5ª para volver."), L("Blues clásico", "Delta · respuesta grave", "Pentatónica menor", "b3,h 3, 1, - b7,, 1, - - 5,, - 1, -", "Blues del Delta: martilleo de la b3 a la 3 en los graves y respuesta con el bajo. Muy de dedo."), L("Blues clásico", "Slide en tresillos", "Pentatónica menor", "1' 1' 1' 1' 1' 1' 1' 1' 1' b7 1'~ -", "Slide de Chicago (estilo Elmore James): tresillos insistentes en la tónica aguda con slide y vibrato al final."), L("Blues clásico", "Slide · subir a la 5ª", "Pentatónica menor", "5/ - 5 b7 1' - b7 5 b3 1 - -", "Slide de Chicago (estilo Muddy Waters): llegar deslizando a la 5ª y bajar por la pentatónica."), L("Blues clásico", "Muddy · llamada de Chicago", "Pentatónica menor", "1 b3h 1 b7, 1 - b3^ - 1 - - -", "Estilo Muddy Waters: frase corta en los graves con martilleo y bend en la b3, para responder a la voz."), L("Blues clásico", "John Lee Hooker · boogie", "Pentatónica menor", "1, 1, b3,h 3, 1, - 1, 1, b7,, 1, - -", "Estilo John Lee Hooker: boogie en un solo acorde, martilleo de b3 a 3 en la cuerda grave."), L("Blues clásico", "Lightnin' · country blues", "Blues mayor", "b3h 3 1 - b3h 3 1 6, 5, - 1 -", "Estilo Lightnin' Hopkins: blues acústico de Texas, martilleos de b3 a 3 y respuesta en la 6ª y 5ª graves."), L("Blues clásico", "SRV · cascada de Texas", "Pentatónica menor", "4^ 4^ b7 5 4 b3 1 b3h 4 b3 1 b7, 1 - - -", "Estilo Stevie Ray Vaughan: bends repetidos y bajada rápida en semicorcheas, con ataque fuerte."), L("Blues clásico", "SRV · bend de tono y medio", "Pentatónica menor", "b3'^ - b3'^ - 1' b7 5 b7 1'~ - - -", "Estilo Stevie Ray Vaughan: bend amplio en la b3 aguda (como un grito) y vuelta a la tónica."), L("Blues clásico", "Clapton · británico", "Pentatónica menor", "4^ 4r b3 1 b3 1 b7, 1 b3^ - 1~ -", "Estilo Eric Clapton (blues británico de los 60): bend y suelta en la 4ª, vuelta a la tónica con vibrato ancho."), L("Blues clásico", "Clapton · subida en la caja 2", "Blues menor", "b3 4 b5 5 b7 5 b5 4 b3 1 1~ -", "Estilo Eric Clapton: sube con la blue note (b5) y baja por el mismo camino."), L("Blues clásico", "Peter Green · menor elegante", "Dórico", "5 b7 1' 2' b3'* 2' 1' b7 5 - 1'~ -", "Estilo Peter Green: blues menor lírico con la 9ª y la b3 aguda con bend corto. Mucho espacio."), L("Blues clásico", "Otis Rush · tensión menor", "Blues menor", "1' - b7^ b7r 5 b5 4 - b3^ - 1~ -", "Estilo Otis Rush (West Side de Chicago): bends tensos y la blue note para el blues menor."), L("Blues clásico", "Buddy Guy · ráfaga", "Pentatónica menor", "1' b3' 1' b7 1' b7 5 b7 5 4 5 4 b3 1 - -", "Estilo Buddy Guy: ráfaga de semicorcheas de la tónica aguda a la grave, sin respirar."), L("Blues clásico", "Albert Collins · agudo cortante", "Pentatónica menor", "1'' b7' 1'' - 1'' b7' 5' b7' 1''~ - - -", "Estilo Albert Collins: registro muy agudo, notas cortas y punzantes (el «picador de hielo»)."), L("Blues clásico", "Magic Sam · West Side", "Pentatónica menor", "5 b7 1' b3'* 1' b7 5 4 5 - 1~ -", "Estilo Magic Sam: frase menor del West Side con bend corto en la b3 aguda."), L("Blues clásico", "Chicago · semicorcheas", "Pentatónica menor", "1' b7 5 b7 1' b7 5 4 5 4 b3 4 b3 1 - -", "Vocabulario de Chicago blues: patrón de semicorcheas que baja por la pentatónica rebotando."), L("Blues clásico", "Escala de blues completa", "Blues menor", "1 b3 4 b5 5 b7 1' b3' 1' b7 5 b5 4 b3 1 -", "Recorre la escala de blues arriba y abajo con la blue note: el ejercicio clásico convertido en frase."), L("Blues clásico", "Blues mayor · b3 a 3", "Blues mayor", "b3h 3 5 6 1' 6 5 3 b3h 3 1 -", "Vocabulario de blues mayor: martilleo de b3 a 3 y subida por la sexta. Suena alegre y swing."), L("Blues clásico", "Blues mayor · country", "Blues mayor", "6 5 3 2 b3h 3 1 6, 1 - - -", "Blues mayor con aire country: baja por la sexta y la segunda y resuelve con martilleo."), L("Blues clásico", "Final clásico (b7-6-b6-5)", "Blues menor", "1' b7 6 b6 5 - - - 5, - - -", "Final de 12 compases: bajada cromática de la tónica a la 5ª y golpe en la 5ª grave (el V7 del turnaround)."), L("Blues clásico", "Intro desde la V", "Pentatónica menor", "5 b7 1' b7 5 4 b3 1 - 5, - -", "Intro clásica de blues: empieza en la 5ª, sube a la tónica, baja y prepara la entrada desde la 5ª grave."), L("Blues clásico", "Final de 9ª", "Mixolidio", "1 b3 3 5 b7 6 b6 5 - - - -", "Cierre de jazz-blues: arpegio con la b3 de paso y bajada cromática hasta la 5ª (acorde final de 9ª)."), L("Blues clásico", "Respuesta con la 6ª", "Mixolidio", "1' 6 5 b3h 3 1 6, 1 - - - -", "Respuesta típica de shuffle: tónica, sexta, martilleo b3-3 y resolución abajo."), L("Blues clásico", "Bend de 4ª en tresillos", "Pentatónica menor", "4^ 4r b3 4^ 4r b3 4^ 4r b3 1 1~ -", "Bend y suelta de la 4ª repetido en tresillos: vocabulario de shuffle para crear tensión antes del IV."), L("Blues clásico", "Boogie-woogie · bajo", "Mixolidio", "1, 3, 5, 6, b7, 6, 5, 3, 1, 3, 5, 6, b7, 6, 5, 3,", "Línea de boogie-woogie (como la mano izquierda del piano): 1-3-5-6-b7-6-5-3 en corcheas.")};
    static final Lick[] STYLE_LICKS = {L("Rock", "Rock and roll · bend contra la tónica", "Pentatónica menor", "b3^ 1' b3^ 1' b3^ 1' b3^ 1' b7 5 b7 5 4 b3 1 -", "Rock and roll al estilo de Chuck Berry: bend de la b3 alternado con la tónica, y bajada por la caja."), L("Rock", "Rock 70 · seisillo repetido", "Pentatónica menor", "1' b7 5 b7 5 4 5 4 b3 4 b3 1", "Patrón repetitivo de rock de los 70 (estilo Jimmy Page): bloques de tres notas que bajan por la caja."), L("Rock", "Hendrix · 3ª ligada", "Mixolidio", "1 b3h 3 5 b7 5 3 1 - - - -", "Adorno al estilo Hendrix: martilleo de b3 a 3 y arpegio de dominante, entre acorde y solo."), L("Rock", "Rock clásico · bend doble", "Pentatónica menor", "b7^ b7^ 5 4 5 4 b3 1", "Dos bends de la b7 a la tónica y respuesta en la caja: vocabulario básico de rock."), L("Rock", "Riff grave de rock", "Pentatónica menor", "1, 1, b3, 1, 4, b3, 1, b7,,", "Riff en las cuerdas graves con la pentatónica menor, para tocar con palm-mute."), L("Rock", "Gilmour · bend expresivo", "Menor natural", "5^ - 5r 4 b3 - 1~ -", "Al estilo David Gilmour: bend lento y melódico, soltar y resolver con vibrato largo."), L("Rock", "Hard rock · menor armónica", "Menor armónica", "1' 7 b6 5 b6 5 4 b3 2 1 7, 1 - - - -", "Bajada de hard rock con la sensible (7ª mayor), muy de los 80 (estilo Slash)."), L("Rock", "Angus · repetición en la caja", "Pentatónica menor", "1' b7 1' b7 1' b7 5 b7 5 b7 5 4 b3 1 - -", "Al estilo Angus Young: notas repetidas a toda velocidad en la caja de la tónica."), L("Rock", "Rock sureño · mixolidio", "Mixolidio", "1 2 3 5 6 b7 6 5 3 2 1 -", "Frase de rock sureño (estilo Allman Brothers): mixolidio arriba y abajo con la 6ª."), L("Rock", "Grunge · menor sucio", "Menor natural", "1 b3 4 b3 1 b7, b6, 5,", "Línea grunge en menor natural que baja por la b6, para tocar con distorsión gruesa."), L("Metal", "Galope en la tónica", "Menor natural", "1, 1, 1, 1, 1, 1, b6, b6, b6, b7, b7, b7,", "Galope de heavy metal (estilo Iron Maiden) en tresillos: tónica, b6 y b7."), L("Metal", "Pedal de tónica", "Menor natural", "1, b3 1, 4 1, 5 1, b6 1, 5 1, 4 1, b3 1, 2", "Pedal de tónica grave alternado con la melodía en menor natural: clásico del metal."), L("Metal", "Frigio oscuro", "Frigio", "1 b2 1 b2 b3 b2 1 -", "La b2 frigia contra la tónica: el sonido más oscuro del metal."), L("Metal", "Neoclásico · arpegio menor", "Menor armónica", "1 b3 5 1' b3' 1' 5 b3 1 7, 1 -", "Arpegio menor con la sensible, estilo neoclásico (Malmsteen)."), L("Metal", "Menor armónica descendente", "Menor armónica", "1' 7 b6 5 4 b3 2 1 7, 1 2 b3 2 1 - -", "Escala menor armónica en semicorcheas con giro final sobre la sensible."), L("Metal", "Thrash cromático", "Blues menor", "1, 1, b5, 1, 1, 4, 1, 1, b3, 1, 1, 2, 1, b5, 4, 1,", "Riff de thrash: tónica grave en pedal con el tritono (b5) y bajada cromática."), L("Metal", "Bend gritado", "Pentatónica menor", "1'^ - 1'^ - b7 5 1'~ -", "Bend agudo repetido que grita y resolución con vibrato ancho."), L("Metal", "Síncopa moderna", "Menor natural", "1, - 1, 1, - 1, - b2, 1, - - 1, - 1, b2, -", "Riff sincopado de metal moderno con la b2 como golpe de tensión."), L("Metal", "Frigio dominante metal", "Frigio dominante", "1 b2 3 4 5 4 3 b2 1 b2 1 -", "Frigio dominante (sonido árabe) muy usado en metal."), L("Metal", "Arpegio con tapping", "Menor natural", "1' b3' 5' b3' 1' 5 1' b3' 5' b3' 1' 5", "Arpegio menor en tresillos para tocar con tapping."), L("Jazz", "Enclosure bebop a la 3ª", "Mayor", "4 #2 3 - 5 6 5 -", "Rodear la 3ª desde arriba y desde abajo (enclosure): base del lenguaje bebop."), L("Jazz", "Bebop dominante bajando", "Bebop dominante", "1' 7 b7 6 5 4 3 2", "Escala bebop dominante: la 7ª mayor de paso hace caer las notas del acorde en los tiempos."), L("Jazz", "Arpegio de 9ª desde la 3ª", "Mixolidio", "3 5 b7 2' 1' b7 6 5", "Arpegio 3-5-7-9 sobre el dominante y bajada por la escala."), L("Jazz", "Línea dórica de ii-V", "Dórico", "1 2 b3 4 5 b7 6 5", "Frase dórica para el ii del ii-V-I."), L("Jazz", "Alterada que resuelve", "Alterada", "3 #5 b7 b2' #2' b2' b7 #5", "Tensiones alteradas (b9, #9, #5) sobre el V7 antes de resolver al I."), L("Jazz", "Octavas de Wes", "Mixolidio", "5 5' 6 6' b7 b7' 1' -", "Melodía en octavas al estilo Wes Montgomery."), L("Jazz", "Swing de Charlie Christian", "Mixolidio", "1 3 5 6 5 3 1 2 3 b3 2 1", "Frase de swing al estilo Charlie Christian: arpegio con 6ª y cromatismo de b3."), L("Jazz", "Jazz-blues cromático", "Blues menor", "1' b7 5 b5 4 b3 3 1", "Bajada de jazz-blues que pasa por la b3 y la 3."), L("Jazz", "Resolución a la maj7", "Mayor", "6 5 #4 5 3 2 1 7,", "Frase que resuelve sobre la 7ª mayor del acorde de tónica."), L("Jazz", "Gypsy jazz · Django", "Menor armónica", "1 b3 5 7 1' 2' b3' 2' 1' 7 5 b3", "Arpegio menor con sensible al estilo de Django Reinhardt (jazz manouche)."), L("Country", "Chicken picking de Telecaster", "Pentatónica mayor", "5 5 6 5 3 5 3 2 1 2 1 6, 5, 6, 1 -", "Chicken picking de Telecaster: notas repetidas y percusivas en pentatónica mayor."), L("Country", "Bend de pedal steel 2ª-3ª", "Mayor", "2^ - 3 5 3 2 1 -", "Bend de la 2ª a la 3ª imitando la pedal steel."), L("Country", "Telecaster · 6ª y 3ª", "Blues mayor", "6 5 b3h 3 5 6 1' 6 5 3 1 -", "Frase de country-blues con martilleo de b3 a 3 y la 6ª."), L("Country", "Walk-up de bluegrass", "Mayor", "1, 2, 3, 4, 5, - 1 -", "Subida de bajo de bluegrass para cambiar de acorde."), L("Country", "Terceras diatónicas", "Mayor", "3 1 4 2 5 3 6 4", "Terceras de la escala mayor, como las dobles cuerdas del country."), L("Country", "Roll de banjo", "Pentatónica mayor", "1 5 1' 1 5 1' 1 5", "Patrón de arpegio rodado imitando el banjo."), L("Country", "Híbrido de Nashville", "Mixolidio", "1' 6 5 6 5 3 5 3 2 3 2 1 2 1 6, 1", "Frase rápida de Nashville para púa y dedos (estilo Brad Paisley)."), L("Country", "Final country", "Mayor", "5 6 1' - 5 3 1 -", "Cierre típico de country."), L("Country", "Martilleo 2ª-3ª", "Pentatónica mayor", "2h 3 5 6 5 3 2h 3", "Martilleo de la 2ª a la 3ª: el gesto más country."), L("Country", "Western swing", "Mixolidio", "3 5 6 b7 6 5 3 b3 2 1 - -", "Frase de western swing con la b7 y bajada cromática."), L("Flamenco", "Cadencia andaluza bajando", "Frigio", "1' b7 b6 5 - b6 5 -", "Melodía sobre la cadencia andaluza que cae a la 5ª."), L("Flamenco", "Picado frigio de ida y vuelta", "Frigio dominante", "1 b2 3 4 5 b6 b7 1' b7 b6 5 4 3 b2 1 -", "Picado (escala rápida con dos dedos) en frigio dominante."), L("Flamenco", "Remate", "Escala española", "b3 3 4 5 4 3 b2 1 b2 1 - -", "Remate de falseta con las dos terceras de la escala española."), L("Flamenco", "Falseta por soleá", "Frigio dominante", "5 b6 5 4 3 4 3 b2 1 - - -", "Falseta corta en compás de soleá que resuelve en la tónica (acorde de Mi)."), L("Flamenco", "Respuesta al rasgueo", "Frigio", "1 b2 b3 b2 1 - 1, -", "Respuesta melódica tras un rasgueo, con la b2 frigia."), L("Flamenco", "Mordente flamenco", "Frigio dominante", "b2 1 b2 1 3 4 3 b2", "Adorno de mordente sobre la tónica."), L("Flamenco", "Bulería ascendente", "Frigio dominante", "1 b2 3 b2 3 4 3 4 5 4 5 b6", "Subida en tresillos con aire de bulería."), L("Flamenco", "Escala española completa", "Escala española", "1 b2 b3 3 4 5 b6 b7 1' b7 b6 5 4 3 b2 1", "Escala española arriba y abajo: el sonido más flamenco."), L("Flamenco", "Rumba catalana", "Menor natural", "1 b3 4 5 4 b3 2 1", "Melodía de rumba en menor."), L("Flamenco", "Alzapúa", "Frigio", "1, 1, 1, b2, b2, b2, 1, 1, 1, b7,, b7,, 1,", "Patrón grave de alzapúa (pulgar arriba y abajo) en tresillos."), L("Funk", "Riff de semicorcheas", "Dórico", "1, - 1, b3, - 4, 1, - b7,, 1, - b3, 4, - 5, -", "Riff funky con silencios: los huecos son tan importantes como las notas."), L("Funk", "Dórico de la 6ª", "Dórico", "6 5 4 b3 1 - 6 - 5 4 b3 4 1 - - -", "La 6ª mayor del dórico da el color funk."), L("Funk", "Single-note funky", "Pentatónica menor", "1 - b3 1 - 4 - b3 1 b7, 1 - 5, - 1 -", "Línea de una sola nota a la vez, muy rítmica (estilo James Brown)."), L("Funk", "Slide a la 9ª", "Mixolidio", "2'/ 1' b7 5 b7 1' - -", "Slide a la 9ª sobre acorde de novena: puro funk."), L("Funk", "Síncopa en la b7", "Mixolidio", "b7 - b7 1' - b7 5 - b7 - 1' - 5 4 3 -", "Frase sincopada alrededor de la b7."), L("Funk", "Martilleo funky b3-3", "Blues mayor", "b3h 3 - 1 - b3h 3 5 - 6 5 - 3 1 - -", "Martilleo de b3 a 3 con silencios en semicorcheas."), L("Funk", "Octavas disco", "Dórico", "1, 1 1, 1 b7,, b7, b7,, b7,", "Octavas saltando, como en la música disco."), L("Funk", "Línea de bajo funk", "Dórico", "1, - 1 - 1, 1, b7 - 5, - b7, 1, - 4, 5, -", "Línea con saltos de octava, al estilo del bajo slap."), L("Funk", "Pentatónica en semicorcheas", "Pentatónica menor", "1' b7 5 4 b3 4 5 b7 1' - b7 5 4 b3 1 -", "Vuelta por la pentatónica en semicorcheas."), L("Funk", "Cierre de funk", "Mixolidio", "6 b7 1' - 5 b7 1' -", "Cierre de frase subiendo a la tónica."), L("Pop / Balada", "Melodía de balada", "Mayor", "3 2 1 2 3 5 3 -", "Melodía cantable de balada."), L("Pop / Balada", "Suspensión 4-3", "Mayor", "4 - 3 - 2 - 1 -", "La 4ª que resuelve en la 3ª: el gesto más emotivo del pop."), L("Pop / Balada", "Arpegio de acompañamiento", "Mayor", "1 5 1' 3' 1' 5 3 5", "Arpegio abierto para acompañar baladas."), L("Pop / Balada", "Gancho pentatónico", "Pentatónica mayor", "5 6 1' 6 5 3 2 1", "Gancho pegadizo con la pentatónica mayor."), L("Pop / Balada", "Balada menor", "Menor natural", "5 b6 5 4 b3 2 1 -", "Frase melancólica en menor natural."), L("Pop / Balada", "Solo pop con bend", "Mayor", "2'^ - 3' 2' 1' 6 1'~ -", "Solo melódico de pop con bend a la 3ª."), L("Pop / Balada", "Arpegio sus2", "Mayor", "1 2 5 1' 2' 1' 5 2", "Arpegio con 9ª: sonido abierto y moderno."), L("Pop / Balada", "Fill de pop-rock", "Pentatónica mayor", "1' 6 5 3 5 3 2 1 2 1 6, 1 - - - -", "Relleno entre frases de pop-rock."), L("Pop / Balada", "Motivo repetido", "Mayor", "5 3 5 3 6 5 3 -", "Motivo corto que se repite, como un estribillo."), L("Pop / Balada", "Final de canción", "Mayor", "5 4 3 2 1 - - -", "Bajada final a la tónica."), L("Latino", "Montuno de salsa en menor", "Menor natural", "1 5 b3' 5 1 5 b3' 5 b7, 4 2' 4 b7, 4 2' 4", "Montuno de salsa (patrón del piano) adaptado a la guitarra."), L("Latino", "Línea de bossa", "Mayor", "3 2 1 6, 1 2 3 -", "Melodía suave de bossa nova."), L("Latino", "Bolero con la sensible", "Menor armónica", "5 b6 7 1' 2' 1' 7 b6", "Frase de bolero con la sensible."), L("Latino", "Cumbia sobre el acorde", "Mayor", "1 3 5 3 6 5 3 2", "Melodía de cumbia sobre el acorde."), L("Latino", "Tango menor", "Menor armónica", "1' 7 b6 5 4 b3 2 1", "Bajada dramática de tango en menor armónica."), L("Latino", "Son cubano", "Mayor", "5 - 3 5 - 1' - 6 5 - 3 - 2 1 - -", "Frase sincopada con la clave del son."), L("Latino", "Punteo de bachata", "Menor natural", "1' b7 b6 5 b6 5 4 b3 4 b3 2 1 2 1 b7, 1", "Punteo de requinto de bachata."), L("Latino", "Ranchera en terceras", "Mayor", "1 3 5 3 1 3 5 1' 5 3 1 -", "Arpegio en tresillos al estilo ranchero."), L("Latino", "Rumba en menor armónica", "Menor armónica", "1 b3 4 5 b6 5 4 b3 2 1 7, 1", "Frase de rumba con la sensible antes de la tónica."), L("Latino", "Melodía urbana (dembow)", "Menor natural", "1 - b3 1 - b3 4 - b3 - 1 - b7, - 1 -", "Melodía sobre el ritmo dembow del reguetón."), L("Reggae", "Skank de una nota", "Menor natural", "- 1 - 1 - b3 - 1", "Nota a contratiempo, como el skank del reggae."), L("Reggae", "Bajo one drop", "Menor natural", "1, - b3, 4, 5, - 4, b3,", "Línea de bajo de reggae one drop."), L("Reggae", "Melodía roots", "Dórico", "1 b3 4 5 6 5 4 b3", "Melodía de roots reggae en dórico."), L("Reggae", "Respuesta lenta", "Pentatónica menor", "5 - b3 - 1 - b7, -", "Respuesta con mucho espacio."), L("Reggae", "Vientos de ska", "Mayor", "5 - 5 6 - 5 3 - 1 - 2 3 - 2 1 -", "Frase de ska como la de la sección de vientos."), L("Reggae", "Dub con eco", "Menor natural", "1' - 1' - 5 - 5 -", "Notas repetidas como un eco de dub."), L("Reggae", "Lovers rock", "Mayor", "3 5 6 5 3 2 1 -", "Melodía dulce de lovers rock."), L("Reggae", "Rocksteady", "Mayor", "1 3 5 6 5 3 2 3", "Frase de rocksteady."), L("Celta / Folk", "Jiga", "Mayor", "1 2 3 1 2 3 5 3 2 1 2 3", "Frase de jiga irlandesa en 6/8."), L("Celta / Folk", "Reel", "Mayor", "5 3 1 3 5 3 5 6 5 3 2 1 2 3 5 3", "Reel en corcheas continuas."), L("Celta / Folk", "Dórico celta", "Dórico", "1 b3 4 5 6 5 4 b3 1 b7, 1 -", "Melodía dórica típica de la música celta."), L("Celta / Folk", "Mixolidio de gaita", "Mixolidio", "5 b7 1' b7 5 4 3 2 1 2 3 5", "Frase de gaita en mixolidio."), L("Celta / Folk", "Cuarteta folk", "Pentatónica mayor", "1 2 3 5 6 5 3 2", "Melodía folk sencilla."), L("Celta / Folk", "Adorno de roll", "Mayor", "3 4 3 2 3 - 5 6 5 4 5 -", "Adorno de roll (nota superior e inferior) muy irlandés."), L("Celta / Folk", "Lamento", "Menor natural", "5 b6 5 4 b3 4 b3 1", "Melodía de lamento en menor."), L("Celta / Folk", "Final de jiga", "Mayor", "3 2 1 5, 6, 7, 1 - - 1 - -", "Cierre de jiga."), L("Gospel / Soul", "Melisma soul", "Blues mayor", "6 5 b3h 3 2 1 6, 1 - - - -", "Melisma vocal de soul llevado a la guitarra."), L("Gospel / Soul", "Soul de Curtis Mayfield", "Pentatónica mayor", "3 2 1 2 3 5 3 2 1 6, 1 2 3 - - -", "Adornos de soul (estilo Curtis Mayfield) en pentatónica mayor."), L("Gospel / Soul", "Gospel 6-5-3", "Mayor", "6 5 3 5 6 1' 6 5", "Frase de gospel alrededor de la 6ª."), L("Gospel / Soul", "Martilleo soul en la 3ª", "Blues mayor", "b3h 3 1 2 b3h 3 5 -", "Martilleo de b3 a 3 de soul."), L("Gospel / Soul", "Respuesta de iglesia", "Mixolidio", "1' b7 6 5 3 5 1' -", "Respuesta de gospel."), L("Gospel / Soul", "Línea Motown", "Mayor", "1, 1 5, 6, 1 - 6, 5, 4, 4 1 2 3 - 5, -", "Línea de bajo con aire Motown."), L("Gospel / Soul", "Bend soul", "Pentatónica mayor", "2^ 3 5 3 2 1 6, 1", "Bend suave de la 2ª a la 3ª."), L("Gospel / Soul", "Amén plagal", "Mayor", "4 - 3 - 1 - - -", "Cierre plagal (amén): de la 4ª a la 3ª y a la tónica."), L("Exóticos / Cine", "Doble armónica árabe", "Doble armónica", "1 b2 3 4 5 b6 7 1' 7 b6 5 4", "Escala doble armónica con sabor árabe."), L("Exóticos / Cine", "Hirajoshi japonés", "Hirajoshi", "1 2 b3 5 b6 5 b3 2", "Melodía con la pentatónica japonesa hirajoshi."), L("Exóticos / Cine", "Lidio de película", "Lidio", "1 2 3 #4 5 #4 3 2", "La #4 lidia: sonido de banda sonora."), L("Exóticos / Cine", "Tonos enteros de sueño", "Tonos enteros", "1 2 3 #4 #5 b7 1' b7 #5 #4 3 2", "Escala de tonos enteros: sonido de sueño o de flashback."), L("Exóticos / Cine", "Húngara épica", "Húngara menor", "1 2 b3 #4 5 b6 7 1' 7 b6 5 #4", "Escala húngara menor con aire épico."), L("Exóticos / Cine", "Koto in-sen", "In-Sen", "1 b2 4 5 b7 5 4 b2", "Melodía de koto con la escala in-sen."), L("Exóticos / Cine", "Escala persa ascendente", "Persa", "1 b2 3 4 b5 b6 7 1'", "Escala persa muy cromática."), L("Exóticos / Cine", "Suspenso disminuido", "Disminuida T-S", "1 2 b3 4 b5 #5 6 7", "Escala disminuida para escenas de suspense."), L("Blues", "Shuffle de Kansas City", "Mixolidio", "1 3 5 6 b7 6 5 3 1 - - -", "Arpegio de shuffle de Kansas City con 6ª y b7."), L("Blues", "Respuesta con la b5", "Blues menor", "b5 4 b3 1 - b7, 1 -", "Respuesta corta con la blue note."), L("Blues", "Bend de b3", "Pentatónica menor", "b3^ - 1 - b3^ - 1~ -", "Bend de la b3 alternado con la tónica."), L("Blues", "Frase lenta en el IV", "Pentatónica menor", "4 5 b7 1' b7 5 4 b3 1 - - -", "Frase para el compás del IV en un blues lento."), L("Blues", "Rhumba blues", "Pentatónica menor", "1 b3 4 5 b7 5 4 b3", "Frase de rhumba blues en corcheas."), L("Blues", "Jump blues", "Mixolidio", "1 2 3 5 6 5 3 2 1 6, 5, 6, 1 - - -", "Frase de jump blues con swing.")};
    static final Lick[] HAND = {L("Blues", "Bend de 4ª a 5ª", "Pentatónica menor", "4^ - b3 1 b3h 4 1~ -", "El bend más clásico del blues."), L("Blues", "Blue note", "Blues menor", "1 b3 4 b5 5 b7 5 1'~", "Sube por la escala de blues con la ♭5."), L("Blues", "Turnaround descendente", "Blues menor", "1' b7 5 b5 4 b3 1 -", "Bajada para cerrar los 12 compases."), L("Blues", "Bend y soltar", "Pentatónica menor", "b7 1'r b7 5 4 b3 1~ -", "Sube a la tónica y suelta."), L("Blues", "Llamada estilo B.B.", "Pentatónica menor", "1' - b7 1'* - 5 1'~ -", "Pocas notas, mucho vibrato."), L("Blues", "Shuffle en tresillos", "Pentatónica menor", "1 b3 4 5 4 b3 1 b3 1 b7, 1 -", "Frase en tresillos para shuffle."), L("Blues", "Bend repetido", "Pentatónica menor", "4^ 4^ 4^ b3 1 - 1~ -", "Tensión con bends seguidos."), L("Blues", "Blues mayor (3ª ligada)", "Blues mayor", "b3 3h 5 6 5 3 1~ -", "De la 3ª menor a la mayor."), L("Blues", "Lick de Chicago", "Pentatónica menor", "1' b7 1' b7 5 4 5 4 b3 1 b3 1 b7, 1 - -", "Semicorcheas de Chicago blues."), L("Blues", "Respuesta grave", "Blues menor", "1 - b3 - 4 b5 5 -", "Respuesta en el registro grave."), L("Blues", "Slide a la 5ª", "Pentatónica menor", "5/ - b7 5 b3 4 1~ -", "Entra deslizando a la quinta."), L("Rock", "Pentatónica a toda velocidad", "Pentatónica menor", "1 b3 4 b3 1 b3 4 5 4 5 b7 5 4 b3 1 -", "Semicorcheas en la caja 1."), L("Rock", "Grito de estadio", "Mixolidio", "1' - b7 1' 5/ - 4 1~", "Frase épica de rock clásico."), L("Rock", "Bend de 2ª", "Menor natural", "1' 2^ 1' b7 5 b7 1'~ -", "Bend sobre la novena."), L("Rock", "Escalera descendente", "Menor natural", "1' b7 b6 5 4 b3 2 1", "Bajada por la escala menor."), L("Rock", "Slide y vibrato", "Pentatónica menor", "5/ b7 1' b7 5 4 5~ -", "Slide a la 5ª y cierre con vibrato."), L("Rock", "Legato hammer/pull", "Pentatónica menor", "b3 4h b3h 1 b3 4h b3h 1 4 5h 4h b3 1 - - -", "Ligados rápidos sin púa."), L("Rock", "Doble cuerda rock and roll", "Mixolidio", "3 5 3 5 6 5 3 1", "Estilo rock and roll de los 50."), L("Rock", "Repetición en tresillos", "Pentatónica menor", "1' b7 5 1' b7 5 1' b7 5 1' b7 5", "Patrón repetitivo de tresillos."), L("Rock", "Bend al unísono", "Pentatónica menor", "4^ 5 4^ 5 b3 1 1~ -", "Bend que iguala la nota de al lado."), L("Jazz", "Enclosure a la 3ª", "Mayor", "4 b3 2 3 5 7 1'~ -", "Rodea la 3ª antes de llegar."), L("Jazz", "Arpegio maj7", "Mayor", "1 3 5 7 1' 7 5 3", "Arpegio de séptima mayor."), L("Jazz", "Bebop descendente", "Bebop dominante", "1' 7 b7 6 5 4 3 2", "Escala bebop con la nota de paso."), L("Jazz", "Línea dórica", "Dórico", "1 2 b3 4 5 6 b7 1'", "Subida dórica (jazz modal)."), L("Jazz", "Patrón 1-2-3-5", "Mayor", "1 2 3 5 2 3 5 1'", "Célula clásica de Coltrane."), L("Jazz", "Aproximación cromática", "Mayor", "3 b3 2 b2 1 - 5, -", "Baja por semitonos a la tónica."), L("Jazz", "Lick menor ii-V", "Dórico", "b3 5 b7 9 1' b7 5 4", "Arpegio de m7 con novena."), L("Jazz", "Alterada", "Alterada", "1' b7 #5 #4 3 #2 b2 1", "Tensión de dominante alterado."), L("Jazz", "Swing de tresillos", "Mayor", "1 - 3 5 - 6 5 - 3 2 - 1", "Fraseo con swing."), L("Jazz", "Arpegio m7 descendente", "Dórico", "b7 5 b3 1 b7, 1 b3 -", "Bajada por el arpegio menor."), L("Country", "Chicken picking", "Pentatónica mayor", "5 5 6 5 3 2 1 2 3 5 3 2 1 - 6, 1", "Notas picadas y rápidas."), L("Country", "Bend de pedal steel", "Mayor", "2^ - 3 5 2^ - 1~ -", "Imita la pedal steel."), L("Country", "Lick de Nashville", "Pentatónica mayor", "6, 1 2 b3h 3 5 6 5", "Con el ligado de 3ª menor a mayor."), L("Country", "Hammer de 3ª", "Pentatónica mayor", "b3h 3 1 2 3 5 1' -", "Ligado característico del country."), L("Country", "G-run bluegrass", "Mayor", "5, 6, 1 2 b3h 3 1 -", "Remate típico del bluegrass."), L("Country", "Rockabilly", "Mixolidio", "1 3 5 6 b7 6 5 3", "Arpegio con 6ª y ♭7."), L("Flamenco", "Picado frigio", "Frigio dominante", "1 b2 3 4 5 b6 b7 1' b7 b6 5 4 3 b2 1 -", "Picado rápido sube y baja."), L("Flamenco", "Remate por soleá", "Frigio dominante", "b6 5 4 3 b2 - 1~ -", "Cierre andaluz."), L("Flamenco", "Tresillo flamenco", "Escala española", "5 b6 5 4 3 4 3 b2 1 - - -", "Fraseo en tresillos."), L("Flamenco", "Llamada", "Frigio dominante", "1' b7 b6 5 b6 5 4 3", "Llamada para el cante."), L("Flamenco", "Escala española", "Escala española", "1 b2 b3 3 4 5 b6 b7 1' - b7 b6 5 4 3 b2", "Las dos terceras de la escala española."), L("Flamenco", "Ligado frigio", "Frigio", "1 b2h 1 b7, 1 b2h b3 b2", "Ligados sobre la segunda menor."), L("Flamenco", "Bajada a la cadencia", "Frigio dominante", "4 3 b2 1 b7, b6, 5, -", "Baja hasta la dominante."), L("Funk", "Funk de semicorcheas", "Dórico", "1 - 1 b3 - 4 - 5 b7 - 5 - 4 b3 1 -", "Notas cortas y sincopadas."), L("Funk", "Dórico con 6ª", "Dórico", "6 5 4 b3 4 5 6 b7", "Gira alrededor de la 6ª mayor."), L("Funk", "Sincopado", "Pentatónica menor", "- 1' - b7 - 5 b7 - 1' - - 5 - 4 b3 -", "Contratiempos funkys."), L("Funk", "Octavas", "Mixolidio", "1 1' 1 1' b7, b7 1 -", "Saltos de octava."), L("Funk", "Riff de bajo funk", "Dórico", "1, - 1 - b7, - 5, b7,", "Línea grave para tocar con el bajo."), L("Metal", "Neoclásico", "Menor armónica", "1' 7 1' 5 b6 5 4 b3 2 b3 4 5 b6 7 1' -", "Estilo Malmsteen."), L("Metal", "Trémolo frigio", "Frigio", "1 1 1 1 b2 b2 b2 b2 1 1 1 1 b7, b7, 1 1", "Púa en trémolo."), L("Metal", "Pedal tone", "Menor natural", "1 b3 1 4 1 5 1 b6 1 5 1 4 1 b3 1 2", "Notas sobre una nota pedal."), L("Metal", "Bend agresivo", "Menor natural", "5^ 5^ 4 b3 1 b3 1~ -", "Bends rápidos con vibrato."), L("Metal", "Arpegio menor (sweep)", "Menor armónica", "1 b3 5 1' b3' 1' 5 b3 1 - 5, -", "Arpegio barrido."), L("Metal", "Húngaro", "Húngara menor", "1 2 b3 #4 5 b6 7 1'", "Sonido oscuro y exótico."), L("Pop / Balada", "Melodía 3-2-1", "Mayor", "3 2 1 2 3 3 3 -", "Melodía sencilla y cantable."), L("Pop / Balada", "Gancho de balada", "Mayor", "5 3 2 1 2 - 3~ -", "Frase emotiva."), L("Pop / Balada", "Pentatónica pop", "Pentatónica mayor", "1 2 3 5 6 5 3 2", "Sin semitonos: siempre suena bien."), L("Pop / Balada", "Salto de sexta", "Mayor", "5, 3 2 3 5 3 1~ -", "Salto expresivo."), L("Pop / Balada", "Final con vibrato", "Mayor", "4 3 2 2 1 - 1~ -", "Cierre de frase."), L("Pop / Balada", "Riff indie", "Mayor", "1' 5 3 5 1' 5 3 5", "Arpegio repetitivo."), L("Latino", "Bossa cromática", "Mayor", "3 b3h 2 5 6 - 9 -", "Línea suave con cromatismo."), L("Latino", "Montuno de salsa", "Mayor", "3 - 5 - 3 5 - 3 - 5 - 3 5 - 1' -", "Patrón de montuno."), L("Latino", "Bolero romántico", "Menor armónica", "5 b6 7 1' 7 b6 5~ -", "Melodía de bolero."), L("Latino", "Arrastre de tango", "Menor armónica", "5/ - b6 5 4 b3 2 1", "Bajada dramática."), L("Latino", "Cumbia", "Mayor", "1 2 3 1 5 3 2 1", "Frase alegre de cumbia."), L("Latino", "Requinto de bachata", "Menor natural", "1' b7 b6 5 b6 5 4 b3", "Punteo de requinto."), L("Reggae", "Melódica", "Pentatónica menor", "5 - b7 1' - b7 5 -", "Frase relajada."), L("Reggae", "Respuesta dub", "Dórico", "1 - - b3 4 - 5 -", "Espacio y eco."), L("Reggae", "Ska de metales", "Mayor", "5 5 6 5 3 - 1 -", "Línea de metales de ska."), L("Celta / Folk", "Jiga celta", "Mixolidio", "1 2 3 5 3 2 1 b7, 6, 5, 6, b7,", "Frase de jiga en tresillos."), L("Celta / Folk", "Reel dórico", "Dórico", "1 b3 5 b3 1 b3 5 6 b7 6 5 4 b3 2 1 -", "Semicorcheas de reel."), L("Celta / Folk", "Folk pentatónico", "Pentatónica mayor", "1 2 3 5 3 2 1 6,", "Melodía tradicional."), L("Gospel / Soul", "Soul de 6ª a 1", "Blues mayor", "6 1' 6 5 b3 3 1~ -", "Con la 3ª menor de paso."), L("Gospel / Soul", "Carrera gospel", "Pentatónica mayor", "1' 6 5 3 2 1 6, 5, 6, 1 2 3 5 6 1' -", "Bajada y subida rápidas."), L("Gospel / Soul", "Llamada soul", "Blues mayor", "5 6 b3h 3 - 1 1~ -", "Frase cantada."), L("Exóticos / Cine", "Árabe", "Doble armónica", "1 b2 3 4 5 b6 7 1'~", "Escala doble armónica."), L("Exóticos / Cine", "Japonés", "Hirajoshi", "1 2 b3 5 b6 5 b3 2", "Pentatónica japonesa."), L("Exóticos / Cine", "Lidio de ensueño", "Lidio", "1 2 3 #4 5 #4 3~ -", "La #4 de las bandas sonoras."), L("Exóticos / Cine", "Tonos enteros", "Tonos enteros", "1 2 3 #4 #5 b7 1' -", "Ambiente onírico."), L("Exóticos / Cine", "Persa", "Persa", "1 b2 3 4 b5 b6 7 1'", "Muy cromático.")};
    static final String[][] TEMPLATES = {new String[]{"Escala ascendente", "0 1 2 3 4 5 6 7", "sube por la escala"}, new String[]{"Escala descendente", "7 6 5 4 3 2 1 0~", "baja por la escala"}, new String[]{"Terceras ascendentes", "0 2 1 3 2 4 3 5", "secuencia de terceras"}, new String[]{"Terceras descendentes", "7 5 6 4 5 3 4 2", "terceras bajando"}, new String[]{"Grupos de tres", "0 1 2 1 2 3 2 3 4 3 4 5", "grupos de tres notas en tresillos"}, new String[]{"Grupos de cuatro", "0 1 2 3 1 2 3 4 2 3 4 5 3 4 5 6", "grupos de cuatro en semicorcheas"}, new String[]{"Arpegio", "0 2 4 7 4 2 0~ -", "arpegio de la escala"}, new String[]{"Nota pedal", "0 4 0 3 0 2 0 1 0 2 0 3 0 4 0 5", "alterna con la tónica como pedal"}, new String[]{"Llamada y respuesta", "4/ 5 4 2 - 3 1 0~", "pregunta y respuesta"}, new String[]{"Bend al grado superior", "3^ - 2 0 2h 3 0~ -", "bend que llega a la nota de arriba"}, new String[]{"Tresillos descendentes", "7 6 5 6 5 4 5 4 3 4 3 2", "cascada en tresillos"}, new String[]{"Saltos de octava", "0 7 1 8 2 9 4 7~", "saltos amplios"}, new String[]{"Bordadura", "2 3 2 1 2 - 0~ -", "adorna una nota con sus vecinas"}, new String[]{"Slide y vibrato", "2/ 4 5 4 2 3 0~ -", "slide de entrada y vibrato final"}, new String[]{"Legato", "0 1h 2h 1h 0 1h 2h 3 4 3h 2h 1 0 - - -", "ligados de hammer-on y pull-off"}, new String[]{"Zigzag", "0 2 1 3 2 4 3 5 4 6 5 7 6 8 7 -", "escalera en zigzag"}, new String[]{"Motivo repetido", "4 3 4 3 4 2 0 -", "motivo corto repetido"}, new String[]{"Cierre cadencial", "4 3 2 1 0 - 0~ -", "cierre de frase en la tónica"}};
    static final String[][] GEN_SCALES = {new String[]{"Mayor", "Pop / Balada"}, new String[]{"Menor natural", "Rock"}, new String[]{"Pentatónica menor", "Blues"}, new String[]{"Pentatónica mayor", "Country"}, new String[]{"Blues menor", "Blues"}, new String[]{"Dórico", "Funk"}, new String[]{"Mixolidio", "Rock"}, new String[]{"Frigio dominante", "Flamenco"}, new String[]{"Menor armónica", "Metal"}, new String[]{"Lidio", "Exóticos / Cine"}, new String[]{"Frigio", "Metal"}, new String[]{"Bebop dominante", "Jazz"}, new String[]{"Menor melódica", "Jazz"}, new String[]{"Escala española", "Flamenco"}, new String[]{"Hirajoshi", "Exóticos / Cine"}, new String[]{"Mayor", "Latino"}, new String[]{"Menor armónica", "Latino"}, new String[]{"Pentatónica menor", "Reggae"}, new String[]{"Dórico", "Reggae"}, new String[]{"Mixolidio", "Celta / Folk"}, new String[]{"Dórico", "Celta / Folk"}, new String[]{"Blues mayor", "Gospel / Soul"}, new String[]{"Pentatónica mayor", "Gospel / Soul"}, new String[]{"Blues mayor", "Blues"}, new String[]{"Pentatónica dominante", "Blues"}, new String[]{"Mixolidio", "Blues"}, new String[]{"Pentatónica dominante", "Funk"}, new String[]{"Doble armónica", "Exóticos / Cine"}, new String[]{"Lidio dominante", "Jazz"}, new String[]{"Pentatónica mayor", "Pop / Balada"}};
    public static final List<Lick> ALL = new ArrayList();

    private Licks() {
    }

    public static final class Lick {
        public final String art;
        public final String cat;
        public final String desc;
        public final String mel;
        public final String name;
        public final Theory.Scale scale;
        public final String scaleName;
        public final int steps;

        Lick(String str, String str2, String str3, String str4, String str5, String str6) {
            this.cat = str;
            this.name = str2;
            this.scaleName = str3;
            this.desc = str6;
            Theory.Scale scale = Theory.SCALES[0];
            Theory.Scale[] scaleArr = Theory.SCALES;
            int length = scaleArr.length;
            int i = 0;
            while (i < length) {
                Theory.Scale scale2 = scaleArr[i];
                if (!scale2.name.equals(str3)) {
                    scale2 = scale;
                }
                i++;
                scale = scale2;
            }
            this.scale = scale;
            this.mel = str4;
            str5 = str5 == null ? "" : str5;
            while (str5.length() < str4.length()) {
                str5 = str5 + "-";
            }
            this.art = str5.substring(0, str4.length());
            this.steps = str4.length();
        }

        Lick(String str, String str2, String str3, String str4, String str5) {
            this.cat = str;
            this.name = str2;
            this.scaleName = str3;
            this.desc = str5;
            Theory.Scale scale = Theory.SCALES[0];
            Theory.Scale[] scaleArr = Theory.SCALES;
            int length = scaleArr.length;
            int i = 0;
            while (i < length) {
                Theory.Scale scale2 = scaleArr[i];
                if (!scale2.name.equals(str3)) {
                    scale2 = scale;
                }
                i++;
                scale = scale2;
            }
            this.scale = scale;
            String[] split = str4.trim().split("\\s+");
            this.steps = split.length;
            StringBuilder sb = new StringBuilder();
            StringBuilder sb2 = new StringBuilder();
            for (String str6 : split) {
                if (str6.equals("-")) {
                    sb.append('-');
                    sb2.append('-');
                } else {
                    char c = '-';
                    char charAt = str6.charAt(str6.length() - 1);
                    if ("/^*rh~".indexOf(charAt) >= 0) {
                        if (charAt == '/') {
                            c = '/';
                        } else {
                            c = charAt == '^' ? 'B' : charAt == '*' ? 'b' : charAt == 'r' ? 'r' : charAt == 'h' ? 'h' : 'v';
                        }
                        str6 = str6.substring(0, str6.length() - 1);
                    }
                    int i2 = 0;
                    int i3 = 0;
                    while (i2 < str6.length() && (str6.charAt(i2) == 'b' || str6.charAt(i2) == '#')) {
                        i3 += str6.charAt(i2) == '#' ? 1 : -1;
                        i2++;
                    }
                    int i4 = i2;
                    while (i4 < str6.length() && Character.isDigit(str6.charAt(i4))) {
                        i4++;
                    }
                    int parseInt = Integer.parseInt(str6.substring(i2, i4));
                    int i5 = 0;
                    while (i4 < str6.length()) {
                        i5 += str6.charAt(i4) == '\'' ? 1 : str6.charAt(i4) == ',' ? -1 : 0;
                        i4++;
                    }
                    sb.append(Theory.writtenToken(parseInt, i3, i5, scale));
                    sb2.append(c);
                }
            }
            this.mel = sb.toString();
            this.art = sb2.toString();
        }

        public String label() {
            return this.name;
        }
    }

    static Lick L(String str, String str2, String str3, String str4, String str5) {
        return new Lick(str, str2, str3, str4, str5);
    }

    static {
        for (Lick lick : MASTERS) {
            ALL.add(lick);
        }
        for (Lick lick2 : HAND) {
            ALL.add(lick2);
        }
        for (Lick lick3 : STYLE_LICKS) {
            ALL.add(lick3);
        }
        for (String[] strArr : GEN_SCALES) {
            Theory.Scale scale = null;
            Theory.Scale[] scaleArr = Theory.SCALES;
            int length = scaleArr.length;
            int i = 0;
            while (i < length) {
                Theory.Scale scale2 = scaleArr[i];
                if (!scale2.name.equals(strArr[0])) {
                    scale2 = scale;
                }
                i++;
                scale = scale2;
            }
            if (scale != null) {
                for (String[] strArr2 : TEMPLATES) {
                    String str = (!strArr2[0].startsWith("Bend") || scale.tones.length > 6) ? strArr2[1] : "2^ - 1 0 1h 2 0~ -";
                    if (byName(strArr2[0] + " · " + strArr[0]) == null) {
                        ALL.add(new Lick(PATTERNS, strArr2[0] + " · " + strArr[0], strArr[0], fromSteps(str, scale), "Patrón: " + strArr2[2] + " en " + strArr[0].toLowerCase() + "."));
                    }
                }
            }
        }
        IMPORTED = new ArrayList();
    }

    static String fromSteps(String str, Theory.Scale scale) {
        StringBuilder sb = new StringBuilder();
        int length = scale.tones.length;
        for (String str2 : str.trim().split("\\s+")) {
            if (sb.length() > 0) {
                sb.append(' ');
            }
            if (str2.equals("-")) {
                sb.append('-');
            } else {
                char charAt = str2.charAt(str2.length() - 1);
                if (Character.isDigit(charAt)) {
                    charAt = 0;
                } else {
                    str2 = str2.substring(0, str2.length() - 1);
                }
                int parseInt = Integer.parseInt(str2);
                int floor = (int) Math.floor(parseInt / length);
                sb.append(scale.tones[((parseInt % length) + length) % length]);
                for (int i = 0; i < floor; i++) {
                    sb.append('\'');
                }
                for (int i2 = 0; i2 > floor; i2--) {
                    sb.append(',');
                }
                if (charAt != 0) {
                    sb.append(charAt);
                }
            }
        }
        return sb.toString();
    }

    public static int shiftFor(int i) {
        int i2 = ((i % 7) + 7) % 7;
        return i2 <= 3 ? i2 : i2 - 7;
    }

    public static Rhythm apply(Rhythm rhythm, Lick lick, int i) {
        int round;
        if (i == 0) {
            return apply(rhythm, lick);
        }
        StringBuilder sb = new StringBuilder();
        for (char c : lick.mel.toCharArray()) {
            sb.append(Theory.shiftDegree(c, i));
        }
        Rhythm apply = apply(rhythm, lick);
        char[] charArray = apply.mel.toCharArray();
        String sb2 = sb.toString();
        int i2 = apply.steps;
        for (int i3 = 0; i3 < charArray.length; i3++) {
            charArray[i3] = '-';
        }
        for (int i4 = 0; i4 < lick.steps; i4++) {
            if (sb2.charAt(i4) != '-' && (round = Math.round(i4 * (i2 / lick.steps))) < i2) {
                charArray[round] = sb2.charAt(i4);
            }
        }
        apply.mel = new String(charArray);
        return apply;
    }

    public static Rhythm apply(Rhythm rhythm, Lick lick) {
        int min;
        int round;
        int i = rhythm.steps;
        if (lick.steps > i) {
            min = lcm(i, lick.steps);
            if (min > 48) {
                min = lick.steps;
            }
        } else {
            min = i % lick.steps != 0 ? Math.min(48, lcm(i, lick.steps)) : i;
        }
        String up = up(rhythm.gtr, min);
        String up2 = up(rhythm.bass, min);
        String up3 = up(rhythm.kick, min);
        String up4 = up(rhythm.snare, min);
        String up5 = up(rhythm.hat, min);
        char[] cArr = new char[min];
        char[] cArr2 = new char[min];
        for (int i2 = 0; i2 < min; i2++) {
            cArr[i2] = '-';
            cArr2[i2] = '-';
        }
        for (int i3 = 0; i3 < lick.steps; i3++) {
            if (lick.mel.charAt(i3) != '-' && (round = Math.round(i3 * (min / lick.steps))) < min) {
                cArr[round] = lick.mel.charAt(i3);
                cArr2[round] = lick.art.charAt(i3);
            }
        }
        Rhythm rhythm2 = new Rhythm(rhythm.name + " + " + lick.name, rhythm.beats, min, min == i ? rhythm.swing : 0.0f, up, up2, up3, up4, up5);
        rhythm2.mel = new String(cArr);
        rhythm2.art = new String(cArr2);
        rhythm2.user = rhythm.user;
        return rhythm2;
    }

    private static String up(String str, int i) {
        int round;
        if (str.length() != i) {
            char[] cArr = new char[i];
            for (int i2 = 0; i2 < i; i2++) {
                cArr[i2] = '-';
            }
            for (int i3 = 0; i3 < str.length(); i3++) {
                if (str.charAt(i3) != '-' && (round = Math.round(i3 * (i / str.length()))) < i) {
                    cArr[round] = str.charAt(i3);
                }
            }
            return new String(cArr);
        }
        return str;
    }

    private static int lcm(int i, int i2) {
        int i3 = i2;
        int i4 = i;
        while (i3 != 0) {
            int i5 = i4 % i3;
            i4 = i3;
            i3 = i5;
        }
        return (i / i4) * i2;
    }

    public static String catForStyle(String str) {
        if (str == null) {
            return "Pop / Balada";
        }
        String lowerCase = str.toLowerCase();
        return (lowerCase.contains("blues") || lowerCase.contains("boogie") || lowerCase.contains("shuffle")) ? "Blues clásico" : (lowerCase.contains("jazz") || lowerCase.contains("bossa") || lowerCase.contains("lo-fi")) ? "Jazz" : lowerCase.contains("metal") ? "Metal" : (lowerCase.contains("rock") || lowerCase.contains("grunge") || lowerCase.contains("punk") || lowerCase.contains("indie")) ? "Rock" : (lowerCase.contains("flamenco") || lowerCase.contains("rumba")) ? "Flamenco" : lowerCase.contains("funk") ? "Funk" : (lowerCase.contains("soul") || lowerCase.contains("gospel") || lowerCase.contains("r&b")) ? "Gospel / Soul" : lowerCase.contains("country") ? "Country" : (lowerCase.contains("folk") || lowerCase.contains("celta")) ? "Celta / Folk" : (lowerCase.contains("reggae") || lowerCase.contains("ska")) ? "Reggae" : (lowerCase.contains("salsa") || lowerCase.contains("tango") || lowerCase.contains("bolero") || lowerCase.contains("cumbia") || lowerCase.contains("bachata") || lowerCase.contains("ranchera") || lowerCase.contains("reggaet")) ? "Latino" : (lowerCase.contains("cine") || lowerCase.contains("k-pop") || lowerCase.contains("edm")) ? "Exóticos / Cine" : "Pop / Balada";
    }

    public static List<Lick> forScale(Theory.Scale scale) {
        ArrayList arrayList = new ArrayList();
        HashSet hashSet = new HashSet();
        for (Lick lick : ALL) {
            if (musical(lick) && lick.scaleName.equals(scale.name) && hashSet.add(lick.mel + "\u0000" + lick.art)) {
                arrayList.add(lick);
            }
        }
        if (arrayList.size() < 4) {
            for (Lick lick2 : ALL) {
                if (!musical(lick2) && lick2.scaleName.equals(scale.name) && hashSet.add(lick2.mel + "\u0000" + lick2.art)) {
                    arrayList.add(lick2);
                }
            }
        }
        return arrayList;
    }

    public static Lick byName(String str) {
        if (str == null || str.length() == 0) {
            return null;
        }
        for (Lick lick : ALL) {
            if (lick.name.equals(str)) {
                return lick;
            }
        }
        return null;
    }

    private static String cl(String str) {
        return str == null ? "" : str.replace('\t', ' ').replace('\n', ' ');
    }

    public static void loadUser(Context context) {
        ALL.removeAll(IMPORTED);
        IMPORTED.clear();
        for (String str : context.getSharedPreferences("armonia", 0).getString("user_licks", "").split("\n")) {
            String[] split = str.split("\t", -1);
            if (split.length >= 6 && split[3].length() != 0 && byName(split[1]) == null) {
                Lick lick = new Lick(split[0], split[1], split[2], split[3], split[4], split[5]);
                IMPORTED.add(lick);
                ALL.add(lick);
            }
        }
    }

    private static void saveUser(Context context) {
        StringBuilder sb = new StringBuilder();
        for (Lick lick : IMPORTED) {
            if (sb.length() > 0) {
                sb.append('\n');
            }
            sb.append(cl(lick.cat)).append('\t').append(cl(lick.name)).append('\t').append(cl(lick.scaleName)).append('\t').append(cl(lick.mel)).append('\t').append(cl(lick.art)).append('\t').append(cl(lick.desc));
        }
        context.getSharedPreferences("armonia", 0).edit().putString("user_licks", sb.toString()).apply();
    }

    public static JSONObject toJson(Lick lick) throws JSONException {
        JSONObject jSONObject = new JSONObject();
        jSONObject.put("name", lick.name);
        jSONObject.put("cat", lick.cat);
        jSONObject.put("scale", lick.scaleName);
        jSONObject.put("mel", lick.mel);
        jSONObject.put("art", lick.art);
        jSONObject.put("desc", lick.desc);
        return jSONObject;
    }

    public static int importJson(Context context, JSONArray jSONArray) {
        if (jSONArray == null) {
            return 0;
        }
        int i = 0;
        int i2 = 0;
        while (i < jSONArray.length()) {
            JSONObject optJSONObject = jSONArray.optJSONObject(i);
            if (optJSONObject != null) {
                String cl = cl(optJSONObject.optString("name"));
                String cl2 = cl(optJSONObject.optString("mel"));
                if (cl.length() != 0 && cl2.length() != 0 && byName(cl) == null) {
                    String optString = optJSONObject.optString("cat", CATS[0]);
                    boolean z = false;
                    for (String str : CATS) {
                        if (str.equals(optString)) {
                            z = true;
                        }
                    }
                    if (!z) {
                        optString = CATS[0];
                    }
                    Lick lick = new Lick(optString, cl, cl(optJSONObject.optString("scale")), cl2, cl(optJSONObject.optString("art")), cl(optJSONObject.optString("desc", "Fraseo importado.")));
                    IMPORTED.add(lick);
                    ALL.add(lick);
                    i2++;
                }
            }
            i++;
            i2 = i2;
        }
        if (i2 > 0) {
            saveUser(context);
        }
        return i2;
    }

    public static boolean musical(Lick lick) {
        return (lick == null || PATTERNS.equals(lick.cat)) ? false : true;
    }

    public static boolean keepsOwnScale(Lick lick) {
        if (lick == null) {
            return false;
        }
        if (lick.cat.equals("Blues clásico")) {
            return true;
        }
        return (lick.cat.equals("Blues") || lick.cat.equals("Rock") || lick.cat.equals("Metal") || lick.cat.equals("Funk")) && (lick.scaleName.equals("Pentatónica menor") || lick.scaleName.equals("Blues menor") || lick.scaleName.equals("Blues mayor"));
    }

    public static List<Lick> inCat(String str) {
        ArrayList arrayList = new ArrayList();
        for (Lick lick : ALL) {
            if (lick.cat.equals(str)) {
                arrayList.add(lick);
            }
        }
        return arrayList;
    }
}
