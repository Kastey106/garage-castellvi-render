# Pipeline de shorts — Garage Castellví

Plantilla y herramientas del short «¿Qué te dice el humo de tu coche?» (Remotion + three.js, skill cartoon-3d-short).

- `src/v/` — escenas: `story.ts` (tiempos, planos, cámara), `cast2.ts` (personajes, humo, efectos), `Overlay.tsx` (capa del juego: «?», cuenta atrás, iconos), `world.ts`/`car.ts` (calle, taller, coche), `warp.ts` (ajuste a la voz final).
- `pipeline/voice/make_voice.py` — acelera la toma (si hace falta), inserta las pausas del juego y escribe `voice.wav` + `words.json`.
- `pipeline/voice/make_warp.py` — reajusta una animación hecha con una toma a otra toma del mismo guion.
- `pipeline/audio/make_audio.py` — efectos sintetizados + música + mezcla a −14 LUFS.
- `.github/workflows/render.yml` — render en paralelo (Actions → render → total de fotogramas, nº de trozos). `--scale=2` = 1440x2560 (superamuestreo; se reduce a 1080x1920 al montar).
- `pipeline/scripts/fetch_gh.sh RUN_ID` + `assemble_gh.py` — descarga los trozos y monta el vídeo con el audio.
- `pipeline/scripts/short_qa.py` — revisión: negros, congelados, saltos, volumen.

No se suben voces ni audios (repositorio público).
