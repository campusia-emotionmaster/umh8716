# umh8716 · Trabajo Fin de Máster

Laboratorios interactivos de **Trabajo Fin de Máster** (UMH 8716, trabajo fin de máster, 30 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8716/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=``plan`, `lit`, `estad`, `calib`, `escrib` o `defensa`.

> *English summary.* Six interactive labs supporting the Final Master's Project (project planning with critical path, literature review with screening funnel and Cohen's kappa, statistics of experimental data, calibration curves with LOD, LOQ and dilutions, splitting and readability of the thesis, and preparing the defence with the weights of the final mark). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official UMH objectives is a proposal pending review by the teaching staff. Formulas are teaching models; the app does not replace the research work, the thesis, the defence or the assessment by the supervisor or the committee.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Planificar | Convertir 750 horas en semanas y ordenar las tareas de un proyecto | Calendario con ruta crítica, holgura de la búsqueda bibliográfica, semanas necesarias y horas por semana |
| Bibliografía | Seguir un embudo de cribado y medir el acuerdo entre dos revisores | Registros sin duplicados, pasan a texto completo, incluidos, acuerdo observado y esperado y kappa de Cohen |
| Estadística | Describir una muestra experimental simulada | Error estándar, intervalo de confianza del 95 %, coeficiente de variación, vallas de Tukey y réplicas necesarias |
| Calibración | Medir una concentración con una recta de calibración | Recta ajustada, concentración de la muestra, límite de detección y de cuantificación y dilución C1·V1 = C2·V2 |
| Memoria | Repartir las palabras y medir la legibilidad de la memoria | Palabras y páginas por sección, índice de Flesch, recorte necesario y ritmo diario de escritura |
| Defensa | Preparar los 10 minutos de exposición y los 5 de discusión | Probabilidad de pasarse del tiempo, segundos por diapositiva, preguntas que caben y nota final 30 % memoria, 50 % exposición, 20 % respuestas |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

Los seis objetivos de la asignatura y el resultado de aprendizaje de la ficha (RA 1) son los **literales de la ficha de la UMH** (asignatura 8716, validada el 26/06/2026). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el objetivo 5 de la ficha (evaluar si las conclusiones son razonables mediante revisión y verificación), el objetivo 6 (escribir con claridad y coherencia) y el resultado de aprendizaje 1 (plantear un proyecto de investigación siguiendo el método científico): la parte de cálculo y criterio que se puede practicar sin un trabajo real.
- **No cubre** el propio trabajo de investigación experimental (la única unidad didáctica), los objetivos 1 a 4 (conocimiento de dermatología y cosmética traslacional, que se adquiere en el trabajo), la redacción de la memoria, el visto bueno del tutor ni la defensa pública ante el comité (10 minutos de exposición y 5 de discusión). Los pesos 30/50/20 de la ficha se usan solo para practicar el cálculo de la nota; las notas reales las pone el comité de evaluación.
- **No hay** datos, estudios, muestras ni calibraciones reales: todo es ficticio. Las fórmulas (ruta crítica, kappa de Cohen con las bandas de Landis y Koch, vallas de Tukey, LOD = 3,3σ/S, LOQ = 10σ/S, índice de Flesch) y el 5 como referencia de aprobado son **modelos docentes**: no sustituyen la validación de un método analítico, el protocolo de un estudio ni la normativa de la universidad.
- **Aviso sobre la ficha:** los resultados de aprendizaje 2 y 3 figuran vacíos; la ficha menciona un proyecto en un laboratorio de la Universidad, una industria o un centro de investigación y unas «Pautas de Pasantías» que esta app no reproduce.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para sustituir el trabajo de investigación, la memoria, la defensa ni la valoración del tutor o del comité.
- La simulación de la duración de la exposición supone una distribución normal; el índice de Flesch está formulado para el inglés y es solo orientativo en español y portugués.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (planificación y ruta crítica, embudo PRISMA y kappa, error estándar, intervalo y vallas de Tukey, calibración, LOD, LOQ y diluciones, reparto de palabras y Flesch, probabilidad de pasarse del tiempo y nota ponderada, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Page et al. (2021) doi:10.1136/bmj.n71 · Cohen (1960) doi:10.1177/001316446002000104 · Landis y Koch (1977) doi:10.2307/2529310 · Altman y Bland (2005) doi:10.1136/bmj.331.7521.903 · Flesch (1948) doi:10.1037/h0057532 · Blair y Bui (bibliografía de la ficha, sin DOI) · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Asia Fernández-Carvajal ([0000-0003-2741-1427](https://orcid.org/0000-0003-2741-1427), responsable de la asignatura), María Herranz-López ([0000-0002-1819-7978](https://orcid.org/0000-0002-1819-7978)), Isabel Devesa Giner ([0000-0003-0922-453X](https://orcid.org/0000-0003-0922-453X)), Magdalena Nikolaeva-Koleva ([0000-0002-2617-3108](https://orcid.org/0000-0002-2617-3108)) y Enrique Barrajón-Catalán ([0000-0001-8113-0795](https://orcid.org/0000-0001-8113-0795)), Universidad Miguel Hernández de Elche. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25540691.svg)](https://doi.org/10.5281/zenodo.25540691)

Borrás Rocher, F., Fernández-Carvajal, A., Herranz-López, M., Devesa Giner, I., Nikolaeva-Koleva, M. y Barrajón-Catalán, E. (2026). *umh8716: interactive labs for final master's project (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25540691 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25540692. Los metadatos de cita están en `CITATION.cff`.
