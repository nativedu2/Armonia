# Formatos de archivo

## `.armonia` (compartir canciones y tablaturas)

Es un JSON en UTF-8:

```json
{ "app": "Armonia", "type": "song", "v": 1, "song": { ... }, "rhythms": [ ... ] }
{ "app": "Armonia", "type": "tab",  "v": 1, "tab":  { ... } }
```

- `rhythms` lleva los ritmos propios que usa la canción (también los de compases con ritmo propio), para que se oiga igual en otro dispositivo.
- En Windows (instalador o Store) y en Android se abren con doble clic o desde WhatsApp/Gmail.

### Canción (`song`)

```json
{ "id": "…", "title": "Luna de agosto", "author": "", "key": 7, "mode": 0, "bpm": 92, "style": "Pop",
  "sections": [ { "id": "…", "type": "Verso", "name": "Verso", "rhythm": "Pop · arpegiado", "lick": null,
                  "bass": true, "drums": true, "repeat": 1,
                  "bars": [ { "c": ["0,0,maj,0,"], "lyric": "Otra vez la luna", "lick": "…", "rhythm": "…", "mute": true } ] } ] }
```

- `key`: índice de tonalidad.
- `mode`: modo (0 = jónico/mayor, 5 = eólico/menor…).
- `c`: 1 o 2 acordes por compás, en la forma `rel,letra,calidad,origen,etiqueta`.
- Campos opcionales de cada compás:
  - `lick`: frase propia de ese compás.
  - `rhythm`: ritmo o arpegio solo de ese compás.
  - `mute`: quitar el rasgueo donde hay frase.

### Tablatura (`tab`)

```json
{ "name": "Mi frase", "key": 9, "scale": "Pentatónica menor", "bpm": 90, "beats": 4, "unit": 4,
  "cols": [ { "d": 8, "dot": false, "tri": false, "notes": [ { "s": 5, "f": 7, "t": { "b": 1 } } ], "chord": "Am" } ],
  "backing": { "on": true, "chords": [ { "root": 9, "q": "m", "shape": 0 } ], "rhythm": "…", "vol": 0.5, "bass": true },
  "link": { "title": "…", "bars": [ { "sec": "…", "bi": 0, "label": "Verso" } ] } }
```

- `d`: figura (1, 2, 4, 8, 16, 32), con puntillo (`dot`) y tresillo (`tri`).
- `s`: cuerda, de 0 (6.ª, Mi grave) a 5 (1.ª, Mi agudo).
- `f`: traste.
- `t` (técnicas):

| Clave | Técnica |
|---|---|
| `h` | ligado (hammer-on / pull-off) |
| `sl` | slide |
| `b` | bend (½–2) |
| `br` | bend y soltar |
| `pb`, `pr` | pre-bend, pre-bend y soltar |
| `v` | vibrato |
| `pm` | palm mute |
| `x` | nota muerta |
| `harm` | armónico |
| `tap` | tapping |
| `lr` | dejar sonar |
| `acc` | acento |
| `gh` | nota fantasma |

## Código para pegar

`ARMONIA1:z` seguido del mismo JSON comprimido con deflate-raw y codificado en base64url. Sirve para enviarlo como texto por WhatsApp o correo.

## Copia de seguridad

**Datos → Exportar** guarda un JSON con canciones, tablaturas, ritmos y progresiones propios y ajustes. **Datos → Importar** los restaura.
