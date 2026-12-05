# El número de tu rueda NO es el que tienes que poner — Garage Castellví (short ~46 s, español)

Formato: (d) truco de mecánico que ahorra dinero. Proyecto: `src/p/` (story.ts, cast2.ts, Overlay.tsx), sonido `pipeline/audio/make_audio_presion.py`.
Escenario: misma calle del taller, pero luz de tarde de invierno (golden), coche verde, conductor Pablo (chaqueta mostaza), mecánico con mono gris y gorra naranja. Sin humo.

## Tema con datos (vidIQ, 5 dic 2026)
- «presion neumaticos» y relacionadas en España: búsquedas bajas (<750/mes) pero competencia baja (16-42). «cual es la presion correcta de los neumaticos» es pregunta habitual. Encaja con diciembre (frío = baja la presión).
- Medida con 1 llamada (keyword_research). No se midió mediana de visitas de shorts del tema.

## Datos y fuentes (verificados el 5 dic 2026)
- El número del flanco del neumático es la presión MÁXIMA, no la recomendada. Hankook España: https://www.hankooktire.com/es/es/help-support/care-guide/tire-pressure.html · Motor16 (14 nov 2026): https://www.motor16.com/las-ultimas-noticias/presion-neumaticos-frio-desgaste-frenada/
- La presión recomendada está en una pegatina en la puerta/marco del conductor (a veces en la tapa del depósito o en el manual). RACE: https://www.race.es/presion-neumaticos-coche-cargado · Hankook (misma URL).
- Medir en frío, con el coche parado al menos unas tres horas. Hankook («al menos tres horas después de conducir») · Motor16 · RACE (medir en frío, antes de circular).
- Con el frío baja sola: ~0,1 bar por cada 10 °C; de 20 °C a 0 °C se pierden cerca de 0,3 bar sin fuga. Motor16 (misma URL). *Dato de prensa del motor, sin estudio citado.*
- Con poca presión el neumático se desgasta más por los lados (bordes/hombros) y el coche gasta más combustible. RACE (misma URL) · Hankook · Motor16.
- Revisar al menos una vez al mes y antes de cada viaje largo. Hankook · Motor16.

Verificado: todo lo anterior aparece en las fuentes citadas. Deducido: nada; no se dan porcentajes de consumo porque las fuentes no los respaldan con un estudio.

## Guion (voz: Diego León, ElevenLabs eleven_v4, 1 toma; pausas de 0,4 s con make_voice.py)
1. El número que viene escrito en tu rueda no es el que tienes que poner.
2. Y en invierno, encima, pierden aire solas. Truco de taller, en tres pasos.
3. Uno: ese número es la presión máxima. La tuya está en una pegatina, en el marco de la puerta del conductor.
4. Dos: mídela en frío, con el coche parado unas tres horas.
5. Tres: con el frío, baja sola. De veinte grados a cero, pierde unas tres décimas de bar. Sin pinchazo.
6. Y con poco aire, la rueda se gasta por los lados, y el coche gasta más.
7. Mírala una vez al mes, y antes de cada viaje.
8. ¿Cuándo la miraste tú por última vez? Dímelo en comentarios.
9. Mándaselo a quien infla las ruedas a ojo.
10. Sígueme para más trucos de taller.
11. Y ahora ya sabes qué número mirar. (vuelve el plano de la rueda baja → bucle)
