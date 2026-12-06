// Progresiones añadidas para Armonía 6.1 (se suman a las 373 de la APK).
// Formato por línea:  Nombre | acordes en grados | m (menor, opcional) | descripción
'use strict';
(function (G) {
  const X = {
'Pop': `
Tres acordes | I IV V I || La base de miles de canciones
Ida y vuelta | I IV I IV || Dos acordes, ideal para empezar
Vi primero | vi IV I V || El «Axis» empezando en menor
Escalón | I ii IV V || Sube paso a paso hacia la dominante
Balanceo | I V IV V || Estribillo de estadio
Pop 50s largo | I vi ii V || Doo-wop con el ii en lugar del IV
Vuelta corta | I IV vi V || Muy cantable
Cuatro abiertos | I V vi iii IV I IV V || Canon de Pachelbel pop
Estribillo épico | IV I V vi || Arranca en la subdominante
Sube al ii | I iii vi ii V || Bajada por quintas
Pop con sus4 | I Vsus4 V vi IV || Suspensión antes de la dominante
Puente menor | vi V IV V || Para puentes y pre-estribillos
Mixolidio pop | I bVII IV I || Color rock luminoso
Prestado iv | I IV iv I || La subdominante menor, nostálgica
Pop con add9 | Iadd9 V vi IVadd9 || Acordes abiertos y brillantes
Rueda con 7ª | Imaj7 vi7 IVmaj7 V7 || Pop suave y elegante
Dominante al vi | I V7/vi vi IV || Tensión hacia el relativo menor
Modulación final | I V vi IV bVI bVII I || Subidón al final
Pop menor | i bVI bIII bVII | m | Oscuro y moderno
Pop menor con V | i iv V7 i | m | Menor clásico con dominante`,
'Balada': `
Balada básica | I IV V IV || Lenta y sencilla
Bajada de bajo | I V/vi vi IV || El bajo baja por grados
Balada con iii | I iii IV V || Romántica de los 80
Clásica de piano | I vi IV V || Para cantar a media voz
Balada larga | I V vi iii IV I ii V || Ocho compases completos
Con séptimas | Imaj7 iii7 vi7 IVmaj7 || Suave, de piano eléctrico
Con iv prestado | I IV iv I || Final emotivo
Subida al estribillo | IV V iii vi ii V I || Tensión antes del clímax
Power ballad | I V vi IV I V IV V || Estribillo de guitarras
Dominante secundario | I III7 vi IV || La III7 da dramatismo
Final con bVI | IV V bVI bVII I || Cierre cinematográfico
Balada menor | i bVI bIII bVII | m | Melancólica
Balada menor clásica | i iv bVII bIII bVI iiø7 V7 i | m | Ciclo de quintas en menor
Sus y add9 | Isus2 Iadd9 IVsus2 V || Texturas abiertas de guitarra
Gospel ballad | I I7 IV iv I V7 I || Con subdominante menor`,
'Pop rock español': `
Tres acordes rumba-pop | I IV V IV || Guitarras acústicas
Rock latino | i bVII bVI bVII | m | Muy español
Estribillo de radio | I V vi IV I V IV V || Estribillo grande
Menor andaluza | i bVII bVI V | m | La andaluza en rock
Mixolidio | I bVII IV I || Rockero y luminoso
Pop rock 90 | vi IV I V || Melancolía con fuerza
Sube al IV | I I7 IV iv || Con subdominante menor
Pre-estribillo | ii IV V V || Prepara el estribillo
Ciclo largo | I V vi iii IV I IV V || Canon en clave rock
Rock con ii | I ii IV I || Sencillo y alegre
Menor con III | i bIII bVII IV | m | Dórico rockero
Puente con V/vi | IV V V/vi vi || Puente dramático`,
'K-Pop / J-Pop': `
Royal road | IVmaj7 V7 iii7 vi || El clásico japonés
Royal road simple | IV V iii vi || Sin séptimas
Just the two | IVmaj7 V iii vi ii V I || Royal road con resolución
Anime | vi IV V iii || Melancólico y rápido
Idol pop | I V vi iii IV I IV V || Canon brillante
City pop | IVmaj7 III7 vi7 v7 I7 || Con dominantes secundarios
K-pop menor | i bVI bVII i | m | Coreografía oscura
Futuro bass | vi IV I V || Sintes enormes
J-rock | IV V vi vi IV V I I || Estribillo a toda velocidad
Pre-chorus | ii iii IV V || Sube por grados
Final abierto | IVmaj7 V7 iii7 VI7 ii7 V7 Imaj7 || Muy de city pop
Modulación | IV V iii vi bVI bVII I || Subida final`,
'Rock': `
Dos acordes | I IV || Riff sobre dos acordes
Rock and roll | I IV I V || Años 50
Rock con bVII | I bVII I IV || Clásico de los 70
Cuatro acordes | I V vi IV || Rock de estadio
Rock menor | i bVII bVI bVII | m | Riff oscuro
Doble plagal | bVII IV I I || Rock británico
Vuelta mixolidia | I bVII IV I || El mixolidio del rock
Rock sureño | I bIII IV I || Con III bemol
Estribillo | IV I V V || Estribillo de guitarras
Rock con iii | I iii IV V || Power pop
Rock con quintas | I5 IV5 V5 IV5 || Power chords
Menor dórico | i IV i IV | m | Dórico, muy setentero
Riff con bVI | I bVI bVII I || Épico
Rock progresivo | I bVII bVI bVII IV I || Bajada mixolidia larga
Cromático | I bIII IV bVI V || Para riffs
Bajada eólica | i bVII bVI V | m | Andaluza rockera`,
'Grunge': `
Quintas básicas | I5 IV5 V5 I5 || Power chords
Dos quintas | i5 bVI5 | m | Hipnótico
Grunge clásico | i5 bIII5 iv5 bVI5 | m | Sucio y oscuro
Con bII | i5 bII5 i5 bVII5 | m | Frigio y pesado
Alternancia | I5 bIII5 I5 IV5 || Riff noventero
Estribillo | IV5 V5 bVI5 bVII5 || Explosivo
Verso tranquilo | i bVI bIII bVII | m | Para el verso limpio
Tritono | i5 #IV5 V5 i5 | m | Disonante
Cromática | I5 bII5 bIII5 IV5 || Sube por semitonos
Sus2 | Isus2 bVIIsus2 IVsus2 Isus2 || Acordes abiertos
Bajada | bVI5 V5 IV5 bIII5 || Desciende hacia el riff`,
'Indie / Alternativo': `
Indie básico | I IV vi V || Guitarra limpia
Con iii | I iii vi IV || Soñador
Mayor a menor | I iv I iv || Agridulce
Dos maj7 | Imaj7 IVmaj7 || Ambiente indie
Shoegaze | I bVII IV iv || Muro de guitarras
Bajada | vi V IV iii || Melancólica
Add9 | Iadd9 IVadd9 vi Iadd9 || Arpegios brillantes
Indie folk | I V vi iii IV I IV V || Narrativo
Lidio | I II I II || Flotante
Menor con IV | i IV i IV | m | Dórico
Estribillo | IV V vi I || Sube al final
Con bIII | I bIII IV I || Garage`,
'Hard Rock': `
Tres quintas | I5 IV5 V5 I5 || Base
Rockero | I5 bVII5 IV5 I5 || Arena rock
Menor | i5 bVII5 bVI5 bVII5 | m | Oscuro
Riff con bIII | I5 bIII5 IV5 I5 || Hard rock 70
Estribillo | IV5 V5 I5 I5 || Para cantar a gritos
Bajada eólica | i bVII bVI V | m | Épica
Doble subida | I5 IV5 bVII5 IV5 || Riff circular
Con bII | i5 bII5 bVII5 i5 | m | Frigio
Balada heavy | I V vi IV || Power ballad
Galope | i5 bVI5 bVII5 i5 | m | Galope maideniano`,
'Metal': `
Dos acordes | i5 bVII5 | m | Riff de dos acordes
Eólico | i5 bVI5 bVII5 i5 | m | El más típico
Frigio | i5 bII5 i5 bVII5 | m | Oscuro y español
Thrash | i5 bIII5 bII5 i5 | m | Rápido
Doom | i5 bVI5 V5 i5 | m | Lento y pesado
Tritono | i5 #IV5 i5 bII5 | m | El diablo en la música
Power metal | i bVI bIII bVII | m | Épico
Melódico | i bVII bVI V | m | Andaluza metalera
Djent | i5 bII5 bIII5 bII5 | m | Sincopado
Neoclásico | i iv V7 i bVI iiø7 V7 i | m | Con armónica
Sinfónico | i bVI bVII i iv bVI V i | m | Orquestal
Mayor heroico | I5 bVII5 bVI5 bVII5 || Himno`,
'Punk': `
Punk básico | I IV V IV || Tres acordes y verdad
Dos acordes | I IV I IV || Velocidad
Pop punk | I V vi IV || Estribillo de los 2000
Con bVII | I bVII IV I || Rockero
Hardcore | i5 bVI5 bVII5 i5 | m | Rápido y oscuro
Skate punk | vi IV I V || Melódico
Quintas | I5 V5 vi5 IV5 || Power chords
Punk 77 | I bIII IV I || Garaje
Estribillo | IV V I I || Coros
Menor | i bVII bVI bVII | m | Emo`,
'Blues': `
Blues de 12 rápido | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Quick change
Blues de 3 acordes | I I I I IV IV I I V IV I V || Sin séptimas, para empezar
Blues de 8 | I7 V7 IV7 IV7 I7 V7 I7 V7 || Forma corta
Con turnaround | I7 IV7 I7 I7 IV7 IV7 I7 VI7 ii7 V7 I7 V7 || Con I-VI-ii-V al final
Blues menor | i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Lento y triste
Blues con 9ª | I9 IV9 I9 I9 IV9 IV9 I9 I9 V9 IV9 I9 V9 || Más color
Blues con dim | I7 IV7 I7 I7 IV7 #iv°7 I7 VI7 ii7 V7 I7 V7 || Con disminuido de paso
Blues de 16 | I7 I7 I7 I7 IV7 IV7 I7 I7 I7 I7 I7 I7 V7 IV7 I7 V7 || Forma larga
Dos acordes | I7 IV7 I7 IV7 || Groove
Bird blues | Imaj7 viiø7 III7 vi7 II7 v7 I7 IV7 iv7 bVII7 iii7 VI7 bIII7 bVI7 ii7 V7 || Bebop, muy avanzado`,
'Delta blues': `
Un acorde | I7 I7 I7 I7 || Drone, como en los 30
Delta 12 | I I I I IV IV I I V V I I || Sin séptimas
Delta con V-IV | I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 I7 || Clásico
Delta menor | i i i i iv iv i i V V i i | m | Oscuro
Slide en G | I I IV I V IV I I || Afinación abierta
Hill country | I7 I7 IV7 I7 || Hipnótico
Delta corto | I7 IV7 I7 V7 || Cuatro compases
Talking blues | I I IV I V I || Narrado`,
'Chicago blues': `
Chicago con quick change | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Eléctrico
Chicago lento | I7 I7 I7 I7 IV7 IV7 I7 I7 V7 V7 I7 V7 || Shuffle lento
Chicago menor | i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Westside
Riff de stop time | I7 I7 I7 I7 || Paradas
Chicago con 9 | I9 IV9 I9 I9 IV9 IV9 I9 I9 V9 IV9 I9 V9 || Con novenas
Turnaround | I7 IV7 I7 V7 || Final
Chicago de 8 | I7 IV7 I7 V7 I7 IV7 I7 V7 || Forma corta
Con VI7 | I7 IV7 I7 VI7 ii7 V7 I7 V7 || Swing`,
'Texas blues': `
Texas shuffle | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Shuffle texano
Texas lento | I9 I9 I9 I9 IV9 IV9 I9 I9 V9 IV9 I9 V9 || Con novenas
Texas menor | i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Lento
Boogie texano | I7 I7 IV7 I7 V7 IV7 I7 V7 || Rápido
Dos acordes | I9 IV9 I9 IV9 || Groove
Texas con #9 | I7#9 IV7 I7#9 I7#9 IV7 IV7 I7#9 I7#9 V7 IV7 I7#9 V7 || Acorde Hendrix
Turnaround texano | I7 VI7 II7 V7 || Final
Texas rock | I5 bVII5 IV5 I5 || Rockero`,
'Blues menor': `
Menor sencillo | i i i i iv iv i i V V i i | m | Sin séptimas
Menor con bVI | i7 iv7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Quick change
Menor de 8 | i7 iv7 i7 V7 i7 iv7 V7 i7 | m | Forma corta
Menor con iiø | i7 i7 i7 i7 iv7 iv7 i7 i7 iiø7 V7 i7 V7 | m | Más jazzístico
Menor lento | i7 iv7 i7 bVI7 V7 i7 | m | Muy lento
Thrill | i7 i7 i7 i7 iv7 iv7 i7 i7 bVImaj7 V7 i7 i7 | m | Con maj7
Dos acordes | i7 iv7 i7 iv7 | m | Vamp
Menor con dim | i7 iv7 i7 i7 iv7 #iv°7 i7 bVI7 iiø7 V7 i7 V7 | m | Avanzado`,
'Jazz blues': `
Jazz blues básico | I7 IV7 I7 I7 IV7 IV7 I7 I7 ii7 V7 I7 V7 || Con ii-V
Con ii-V al IV | I7 IV7 I7 ii7/IV V7/IV IV7 #iv°7 I7 VI7 ii7 V7 I7 V7 || Clásico
Jazz blues menor | i7 iv7 i7 i7 iv7 iv7 i7 i7 iiø7 V7 i7 V7 | m | Menor
Turnaround | I7 VI7 ii7 V7 || I-VI-ii-V
Tritonal | I7 bIII7 bVI7 bII7 || Sustituciones
Bebop | Imaj7 viiø7 III7 vi7 II7 v7 I7 IV7 iv7 bVII7 iii7 VI7 bIII7 bVI7 ii7 V7 || Charlie Parker
Con 9 y 13 | I13 IV9 I13 I13 IV9 IV9 I13 VI7 ii9 V13 I13 V13 || Color
Corto | I7 IV7 I7 V7 || Para improvisar`,
'Blues rock': `
Quintas | I5 IV5 I5 V5 || Riff
Blues rock 12 | I5 I5 I5 I5 IV5 IV5 I5 I5 V5 IV5 I5 V5 || Con power chords
Con bVII | I5 bVII5 IV5 I5 || Rockero
Menor | i5 bVII5 bVI5 V5 | m | Oscuro
Hendrix | I7#9 I7#9 IV7 I7#9 || Con el acorde #9
Sureño | I bIII IV I || Southern rock
Estribillo | IV V I I || Coros
Riff con bIII | I5 bIII5 IV5 I5 || Setentero`,
'Slow blues': `
Slow 12 | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Lento, 12/8
Slow con 9 | I9 IV9 I9 I9 IV9 IV9 I9 I9 V9 IV9 I9 V9 || Con novenas
Slow menor | i7 iv7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Desgarrador
Slow con dim | I7 IV7 I7 I7 IV7 #iv°7 I7 VI7 ii7 V7 I7 V7 || Muy expresivo
Turnaround lento | I7 VI7 ii7 V7 || Final
Slow de 8 | I7 IV7 I7 VI7 ii7 V7 I7 V7 || Corto`,
'Boogie-woogie': `
Boogie básico | I I I I IV IV I I V IV I V || Sin séptimas
Boogie con 7 | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Piano boogie
Boogie con 6 | I6 I6 I6 I6 IV6 IV6 I6 I6 V7 IV6 I6 V7 || Sexta
Boogie de 8 | I7 IV7 I7 V7 I7 IV7 I7 V7 || Corto
Turnaround | I6 VI7 ii7 V7 || Final
Boogie menor | i7 iv7 i7 i7 iv7 iv7 i7 i7 V7 iv7 i7 V7 | m | Menor`,
'Shuffle / Jump blues': `
Shuffle básico | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Swing
Jump con ii-V | I7 IV7 I7 I7 IV7 IV7 I7 VI7 ii7 V7 I7 V7 || Big band
Jump con 6 | I6 IV9 I6 I6 IV9 IV9 I6 VI7 ii7 V7 I6 V7 || Con sexta
Rhythm changes A | I vi ii V I vi ii V || Estilo «I got rhythm»
Turnaround | I6 VI7 ii7 V7 || Swing
Shuffle de 8 | I7 IV7 I7 V7 I7 IV7 I7 V7 || Corto`,
'Soul blues / R&B': `
R&B 12 | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Clásico
Soul blues con vi | I7 IV7 I7 vi7 ii7 V7 I7 V7 || Con ii-V
Soul lento | I9 IV9 I9 I9 IV9 IV9 I9 I9 V9 IV9 I9 V9 || Novenas
Soul menor | i7 iv7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Menor
Dos acordes | I9 IV9 I9 IV9 || Groove
Gospel blues | I I7 IV #iv°7 I V7 I V7 || Con disminuido`,
'Blues de 8 y 16 compases': `
Ocho básico | I V IV IV I V I V || Sin séptimas
Ocho con 7 | I7 V7 IV7 IV7 I7 V7 I7 V7 || Key to the highway
Ocho con VI | I7 IV7 I7 VI7 ii7 V7 I7 V7 || Con ii-V
Dieciséis | I7 I7 I7 I7 IV7 IV7 I7 I7 I7 I7 I7 I7 V7 IV7 I7 V7 || Forma larga
Dieciséis con IV | I7 I7 I7 I7 I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 I7 || Con más IV
Ocho menor | i7 iv7 i7 V7 i7 iv7 V7 i7 | m | Menor`,
'Blues acústico / Piedmont': `
Ragtime | I VI7 II7 V7 || Ciclo de quintas
Piedmont 12 | I I I I IV IV I I V V I I || Fingerpicking
Con III7 | I III7 VI7 II7 V7 I || Ragtime largo
Alternado | I IV I V || Bajo alternado
Con 7 | I7 IV7 I7 V7 || Acústico
Menor | i iv i V | m | Menor`,
'Blues británico': `
British 12 | I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Años 60
British menor | i7 iv7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7 | m | Peter Green
Con bVII | I bVII IV I || Blues rock inglés
Quintas | I5 IV5 V5 I5 || Power trio
Lento | i7 iv7 bVI7 V7 | m | Muy lento
Dos acordes | I7 IV7 || Groove`,
'Jazz': `
ii-V-I | ii7 V7 Imaj7 Imaj7 || La base del jazz
ii-V-I menor | iiø7 V7 i7 i7 | m | Versión menor
I-vi-ii-V | Imaj7 vi7 ii7 V7 || Turnaround
iii-vi-ii-V | iii7 vi7 ii7 V7 || Ciclo de quintas
Rhythm changes | Imaj7 vi7 ii7 V7 iii7 vi7 ii7 V7 || A de «I got rhythm»
Con tritonal | ii7 bII7 Imaj7 Imaj7 || SubV
Autumn | ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7 || Hojas de otoño
Blue bossa | i7 i7 iv7 iv7 iiø7 V7 i7 i7 | m | Menor latino
Coltrane | Imaj7 bIII7 bVImaj7 VII7 IIImaj7 V7 Imaj7 || Avanzado
Backdoor | ii7 V7 iv7 bVII7 Imaj7 || ii-V por detrás
Modal | ii7 ii7 ii7 ii7 || Dórico (So What)
Lady bird | Imaj7 iv7 bVII7 Imaj7 || Con subdominante menor
Cadena de ii-V | ii7 V7 i7 IV7 bvii7 bIII7 Imaj7 || Modulante
Ciclo completo | iii7 VI7 ii7 V7 Imaj7 IVmaj7 viiø7 III7 || Muy jazzero
Con 9 y 13 | ii9 V13 Imaj9 Imaj9 || Color
Menor con dim | i7 #i°7 ii7 V7 | m | Disminuido de paso`,
'Bossa Nova': `
Bossa básica | Imaj7 ii7 V7 Imaj7 || Suave
Bossa con II7 | Imaj7 II7 ii7 V7 || La Garota
Bossa menor | i7 iv7 V7 i7 | m | Melancólica
Con tritonal | Imaj7 bII7 ii7 bII7 || Cromática
Corcovado | Imaj7 #i°7 ii7 V7 || Con disminuido
Bossa con 9 | Imaj9 VI7 ii9 V13 || Novenas
Samba de una nota | iii7 bIII7 ii7 bII7 || Bajada cromática
Desafinado | Imaj7 II7 ii7 V7 Imaj7 VII7 III7 VI7 || Larga
Menor con iiø | i7 iiø7 V7 i7 | m | Clásica
Vamp | Imaj7 VI7 ii7 V7 || Para repetir`,
'Lo-fi / Chill': `
Lo-fi básico | Imaj7 vi7 ii7 V7 || Relajado
Dos maj7 | Imaj7 IVmaj7 || Hipnótico
Con iii | Imaj7 iii7 vi7 IVmaj7 || Nostálgico
Novenas | ii9 V13 Imaj9 Imaj9 || Jazzy
Menor | i7 iv7 bVIImaj7 bIIImaj7 | m | Nocturno
Neo | IVmaj7 iii7 vi7 Imaj7 || Muy chill
Con iv6 | Imaj7 IVmaj7 iv6 Imaj7 || Subdominante menor
Bajada | vi7 V7 IVmaj7 iii7 || Desciende`,
'Flamenco': `
Andaluza | i bVII bVI V | m | La cadencia andaluza
Por medio | iv bIII bII I || Frigio flamenco
Sevillanas | I bII I bII iv bIII bII I || Cadencia frigia
Bulería en A | I bII bIII bII I || Por medio
Tangos | iv bIII bII I bII I || Compás de tangos
Rumba flamenca | i bVII bVI V | m | Rumbita
Soleá | I bII I bII iv bIII bII I || Por soleá
Fandango | I bII I iv bIII bII I || Fandango de Huelva
Granaína | I bII I V7 I || Por granaína
Alegrías | I V7 V7 I I IV V7 I || En mayor
Farruca | i iv V7 i | m | En menor
Taranta | I bII bIII bII I || Por levante
Seguiriya | I bII I iv I || Grave y lenta
Picardía | iv bIII bII I IV V7 I || De frigio a mayor`,
'Rumba': `
Rumba básica | i iv V7 i | m | Ventilador
Andaluza | i bVII bVI V | m | Rumbita
Rumba mayor | I IV V7 I || Alegre
Con bII | i bVII bVI V i bII I | m | Flamenca
Rumba catalana | I V7 V7 I I IV V7 I || Ventilador catalán
Rumba pop | vi IV I V || Comercial
Larga | i iv bVII bIII bVI iiø7 V7 i | m | Ciclo menor`,
'Bolero': `
Bolero básico | I vi ii V || Romántico
Bolero con maj7 | Imaj7 vi7 ii7 V7 || Elegante
Bolero menor | i iv V7 i | m | Dramático
Con dominantes | I VI7 ii7 V7 || Trío clásico
Bolero largo | I I7 IV iv I VI7 ii7 V7 || Subdominante menor
Menor con III | i iv bVII7 bIIImaj7 bVImaj7 iiø7 V7 i | m | Ciclo de quintas
Con #iv° | I #iv°7 ii7 V7 || Disminuido
Final | ii7 V7 Imaj7 I6 || Cierre`,
'Salsa': `
Salsa básica | I IV V IV || Montuno
Montuno menor | i iv V7 i | m | Clásico
Son | I V7 V7 I || Dos acordes
Salsa con ii | ii V7 I I || ii-V
Montuno largo | I IV V7 IV I IV V7 I || Para el coro
Salsa menor larga | i iv bVII bIII bVI iiø7 V7 i | m | Ciclo
Guajira | I IV V IV || Guajira son
Timba | i7 iv7 bVII7 bIIImaj7 | m | Moderna`,
'Tango': `
Tango básico | i V7 i V7 | m | Dos acordes
Tango con iv | i iv V7 i | m | Clásico
Tango mayor | I V7 V7 I || Milonga
Tango largo | i iv bVII7 bIII bVI iiø7 V7 i | m | Ciclo de quintas
Milonga | I IV V7 I || Rápido
Piazzolla | i bVII bVI V | m | Bajada
Con dim | i #iv°7 V7 i | m | Dramático
Final | iv V7 i i | m | Cierre`,
'Cumbia': `
Cumbia básica | I V7 V7 I || Dos acordes
Cumbia con IV | I IV V7 I || Clásica
Cumbia menor | i iv V7 i | m | Andina
Cumbia villera | i bVII bVI V | m | Moderna
Cumbia sonidera | i bVII i bVII | m | Bailable
Cumbia larga | I IV V7 IV I IV V7 I || Para el coro`,
'Ranchera / Mariachi': `
Ranchera | I V7 V7 I || Dos acordes
Con IV | I IV V7 I || Clásica
Larga | I I IV IV V7 V7 I I || Ocho compases
Huapango | I IV V7 IV || Rápido
Con II7 | I II7 V7 I || Dominante secundaria
Menor | i iv V7 i | m | Dramática`,
'Bachata': `
Bachata menor | i iv V7 i | m | Clásica
Bachata mayor | I IV V7 I || Alegre
Moderna | vi IV I V || Comercial
Con ii | ii V7 I I || Romántica
Bachata larga | i iv bVII bIII iv V7 i i | m | Con III
Sensual | i bVI bIII bVII | m | Urbana`,
'Funk': `
Un acorde | I9 I9 I9 I9 || Vamp de un acorde
Dos acordes | i7 IV7 | m | Dórico funky
Funk menor | i7 iv7 i7 iv7 | m | Groove
Con #9 | I7#9 I7#9 IV7 I7#9 || El acorde Hendrix
Funk rock | I7 bVII7 IV7 I7 || Mixolidio
Disco | vi7 ii7 V7 Imaj7 || Disco funk
Paradas | I9 IV9 I9 V9 || Con stops
Funk jazz | ii7 V9 Imaj7 vi7 || Jazz funk
Minneapolis | i7 bVI7 bVII7 i7 | m | Años 80
Cromático | I7 bII7 I7 bVII7 || Riff`,
'Soul / R&B': `
Soul básico | I vi IV V || Motown
Con ii-V | I vi ii V || Doo-wop soul
Soul lento | Imaj7 vi7 ii7 V7 || Balada soul
Motown | I IV ii V || Alegre
R&B moderno | vi7 ii7 V7 Imaj7 || Noventero
Soul menor | i7 iv7 bVII7 bIIImaj7 | m | Oscuro
Southern soul | I IV I V || Memphis
Con iii | IVmaj7 iii7 ii7 Imaj7 || Bajada
Gospel soul | I I7 IV iv I V7 I || Con iv prestado
Neo R&B | ii9 V13 Imaj9 vi9 || Novenas`,
'Neo-soul': `
Neo básico | ii7 V7 Imaj7 vi7 || Para empezar
Con iv6 | IVmaj7 iv6 Imaj7 Imaj7 || Subdominante menor
Novenas | IVmaj9 iii7 ii9 Imaj9 || Bajada
Con VI7 | Imaj9 VI7b9 ii9 V13 || Turnaround
Menor | i9 iv9 i9 iv9 | m | Dorian
Dilla | IVmaj7 III7 vi7 v7 I7 || Con dominantes
Bajada cromática | IVmaj7 iv7 iii7 bIII7 ii7 || Cromática
Avanzado | Imaj9 iii7 bIII7 ii9 V13 Imaj9 || Tritonal`,
'Gospel': `
Gospel básico | I IV I V || Coro
Con iv | I IV iv I || Amén
Con dim | I #iv°7 V7 I || Disminuido
Larga | I I7 IV #iv°7 I VI7 ii7 V7 || Clásica
Shout | I IV V IV || Rápido
Bajada | I V/vi vi IV I ii7 V7 I || Bajo descendente
Con 7 | I7 IV7 I7 V7 || Blues gospel
Turnaround | ii7 V7 Imaj7 VI7 || Final
Menor | i iv V7 i | m | Spiritual
Avanzado | IVmaj7 iii7 vi7 ii7 V7 I || Coro moderno`,
'Reggae': `
Dos acordes | I IV || One drop
Menor | i iv | m | Roots
Tres acordes | I IV V IV || Clásico
Con vi | I vi IV V || Lovers rock
Menor largo | i bVII bVI bVII | m | Dub
Rocksteady | I IV I V || Jamaicano
Con ii | ii V I I || Suave
Menor dórico | i IV i IV | m | Roots dórico`,
'Ska': `
Ska básico | I IV V IV || Rápido
Ska con vi | I vi IV V || Doo-wop ska
Dos acordes | I IV I IV || Upstroke
Ska menor | i iv V7 i | m | Two tone
Ska punk | I V vi IV || Moderno
Ska con bVII | I bVII IV I || Rockero`,
'Country': `
Tres acordes | I IV V I || Honky tonk
Dos acordes | I V I V || Muy fácil
Con vi | I vi IV V || Country pop
Con II7 | I II7 V7 I || Bluegrass
Larga | I I IV IV I I V V || Ocho compases
Country moderno | I V vi IV || Nashville
Train beat | I I IV I V IV I I || Johnny Cash
Con ii | I ii V I || Suave
Bluegrass | I IV I V7 I IV V7 I || Rápido
Mixolidio | I bVII IV I || Country rock`,
'Folk / Celta': `
Folk básico | I IV V I || Para cantar
Dos acordes | I V || Fogata
Celta dórico | i bVII i bVII | m | Gaitas
Celta mixolidio | I bVII I bVII || Jig
Balada folk | I V vi IV || Narrativa
Con iii | I iii IV V || Romántico
Menor | i bVI bVII i | m | Melancólico
Reel | I IV I V || Rápido
Irlandés | i bIII bVII i | m | Tradicional
Lento | I vi IV V || Vals folk`,
'Reggaetón / Urbano': `
Dembow | i bVI bIII bVII | m | El más usado
Dos acordes | i bVII | m | Hipnótico
Mayor | vi IV I V || Comercial
Romántico | i iv bVII bIII | m | Lento
Con bII | i bII i bII | m | Oscuro
Trap latino | i bVI i bVII | m | Moderno
Perreo | i iv i iv | m | Dos acordes`,
'Hip-hop / Trap': `
Dos acordes | i7 iv7 | m | Loop
Trap | i bVI bIII bVII | m | Oscuro
Boom bap | ii7 V7 Imaj7 vi7 || Jazzy
Frigio | i bII | m | Siniestro
Menor largo | i bVI iv V | m | Dramático
Soul sample | Imaj7 vi7 IVmaj7 V7 || Sample de soul
Drill | i bVI bVII i | m | Moderno`,
'EDM / Electrónica': `
Festival | vi IV I V || Anthem
Menor | i bVI bIII bVII | m | Progressive
House | ii7 V7 Imaj7 vi7 || Deep house
Trance | i bVII bVI bVII | m | Épico
Dos acordes | vi IV || Minimal
Techno | i bII | m | Oscuro
Future house | IV V iii vi || Brillante
Drop | IV I V vi || Subidón`,
'Clásica': `
Cadencia perfecta | I IV V7 I || Tonal
Plagal | I IV I || Amén
Pachelbel | I V vi iii IV I IV V || Canon
Romanesca | bIII bVII i V | m | Renacimiento
Folía | i V i bVII bIII bVII i V | m | Barroca
Lamento | i bVII bVI V | m | Bajo descendente
Ciclo de quintas | I IV viio iii vi ii V I || Barroco
Menor armónica | i iv V7 i | m | Clásica
Cadencia rota | I IV V vi || Sorpresa
Napolitana | i bII V7 i | m | Sexta napolitana
Con dominantes | I II7 V7 I || Dominante de la dominante
Picardía | i iv V7 I | m | Termina en mayor`,
'Cine / Épica': `
Épica menor | i bVI bIII bVII | m | Trailer
Héroe | I bVII IV I || Aventura
Dos acordes | i bVI | m | Tensión
Lidio | I II I II || Mágico
Misterio | i bII i bII | m | Suspense
Triunfo | IV V vi I || Clímax
Gran final | bVI bVII I I || Victoria
Romántico | I iii IV iv || Agridulce
Batalla | i bVII bVI V | m | Lucha
Cromático | I bIII IV iv || Fantasía
Menor mayor | i IV i IV | m | Dórico`
  };

  const X2 = {
'Bachata': `
Bachata dos acordes | i V7 | m | Para empezar
Derecho | I V7 I IV V7 I || Rápido
Bachata con vi | I vi IV V7 || Romántica
Bachata pop | i bVII bVI V | m | Andaluza
Con bVI | i bVI V7 i | m | Dramática
Larga mayor | I IV I V7 I IV V7 I || Para el coro`,
'Ska': `
Two tone | i bVII bVI V | m | Inglés
Ska jazz | ii7 V7 Imaj7 vi7 || Skatalites
Rocksteady | I vi ii V || Lento
Larga | I IV I V I IV V I || Ocho compases
Ska con II | I II IV I || Alegre`,
'Cumbia': `
Cumbia colombiana | I IV I V7 || Tradicional
Cumbia peruana | i iv i V7 | m | Chicha
Cumbia con ii | I ii V7 I || Romántica
Cumbia rebajada | i bVI bVII i | m | Lenta
Cumbia pop | vi IV I V || Comercial
Larga menor | i iv V7 i bVII bIII V7 i | m | Con III`,
'Ranchera / Mariachi': `
Corrido | I V7 I IV I V7 I || Narrativo
Vals ranchero | I IV I V7 || En 3/4
Bolero ranchero | I vi ii V7 || Romántico
Son jalisciense | I IV V7 I IV V7 I I || Mariachi
Con iv | I IV iv I || Nostálgica`,
'Hip-hop / Trap': `
Lo-fi rap | Imaj7 iii7 vi7 IVmaj7 || Suave
Trap oscuro | i bII bVI V | m | Siniestro
G-funk | i7 IV7 i7 IV7 | m | West coast
Piano trap | i bIII bVII bVI | m | Melódico
Old school | I IV I IV || Dos acordes
Emo rap | vi IV I V || Melancólico`,
'Reggaetón / Urbano': `
Urbano mayor | I V vi IV || Pop urbano
Moombahton | i bVII bVI bVII | m | Lento
Sad perreo | i bVI bIII V | m | Con V
R&B latino | ii7 V7 Imaj7 vi7 || Suave
Afro | i iv bVII bIII | m | Afrobeat`,
'Blues británico': `
John Mayall | I7 IV7 I7 V7 IV7 I7 || Corto
Bluesbreakers | I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7 || Diez compases
Riff con bIII | I5 bIII5 IV5 I5 || Cream
Menor lento | i iv bVI V7 | m | Peter Green
Con #9 | I7#9 IV7 I7#9 V7 || Psicodélico`,
'Blues de 8 y 16 compases': `
Ocho con IV | I7 IV7 I7 I7 IV7 IV7 I7 V7 || Variante
Dieciséis menor | i7 i7 i7 i7 iv7 iv7 i7 i7 i7 i7 i7 i7 V7 iv7 i7 V7 | m | Largo
Ocho con dim | I7 #iv°7 I7 VI7 ii7 V7 I7 V7 || Swing
Ocho gospel | I I7 IV iv I V7 I I || Con iv`,
'Lo-fi / Chill': `
Con VI7 | Imaj7 VI7 ii7 V7 || Turnaround
Chillhop | ii7 iii7 IVmaj7 V7 || Sube por grados
Dorian | i7 IV7 | m | Dos acordes
Bajada de 9 | vi9 ii9 V13 Imaj9 || Jazzy`,
'Tango': `
Tango con bVI | i bVI V7 i | m | Dramático
Vals criollo | I IV V7 I || En 3/4
Tango con napolitana | i bII V7 i | m | Sexta napolitana
Habanera | i V7 V7 i | m | Ritmo de habanera`,
'Rumba': `
Rumba lenta | i iv bVII bIII | m | Romántica
Rumba con III | i bIII iv V7 | m | Clásica
Rumba alegre | I V7 vi IV || Pop
Rumba de dos | i V7 | m | Para empezar`,
'Hard Rock': `
Glam | I IV I V || Años 80
Hard rock con II | I II IV I || Lidio
Riff menor | i5 iv5 bVII5 i5 | m | Duro
Arena | IV V vi IV || Estribillo
Sleaze | I5 bIII5 bVII5 IV5 || Sucio`,
'Boogie-woogie': `
Boogie con dim | I7 IV7 I7 I7 IV7 #iv°7 I7 VI7 ii7 V7 I7 V7 || Swing
Dos acordes | I6 IV6 || Para el bajo
Boogie con 9 | I9 IV9 I9 V9 || Funky`,
'Shuffle / Jump blues': `
Jump menor | i7 iv7 i7 V7 | m | Menor
Dos acordes | I6 IV9 || Vamp
Jive | I vi ii V7 I IV I V7 || Rápido`,
'Soul blues / R&B': `
Stax | I IV I V || Memphis
R&B lento | Imaj7 vi7 ii7 V7 || Balada
Soul con dim | I7 #iv°7 I7 V7 || Gospel`,
'Blues acústico / Piedmont': `
Piedmont con dim | I #i°7 ii7 V7 || Ragtime
Hokum | I I7 IV iv I V7 I || Con iv
Delta ragtime | I III7 VI7 II7 V7 I V7 || Largo`,
'Slow blues': `
Slow con bVI | I7 IV7 I7 bVI7 V7 I7 || Dramático
Dos acordes | I9 IV9 || Vamp lento
Slow menor dim | i7 iv7 i7 i7 iv7 #iv°7 i7 bVI7 iiø7 V7 i7 V7 | m | Avanzado`
  };
  for (const k in X2) X[k] = (X[k] || '') + '\n' + X2[k];
  const D = G.ARMONIA_DATA; let added = 0;
  for (const st of D.styles) {
    const txt = X[st.name]; if (!txt) continue;
    const have = new Set(st.progs.map(p => p.tokens.trim().replace(/\s+/g, ' ') + (p.minor ? 'm' : '')));
    const key = st.progs[0].key; const bpm = Math.round(st.progs.reduce((a, p) => a + p.bpm, 0) / st.progs.length);
    const minorKey = (st.progs.find(p => p.minor) || st.progs[0]).key;
    for (const line of txt.trim().split('\n')) {
      const [name, tokens, flag, desc] = line.split('|').map(s => (s || '').trim());
      if (!name || !tokens) continue;
      const minor = flag === 'm'; const t = tokens.replace(/\s+/g, ' ');
      if (have.has(t + (minor ? 'm' : ''))) continue;
      have.add(t + (minor ? 'm' : ''));
      st.progs.push({ name, minor, key: minor ? minorKey : key, bpm, tokens: t, desc: desc || '' , extra: true });
      added++;
    }
  }
  D.extraAdded = added;
})(window);
