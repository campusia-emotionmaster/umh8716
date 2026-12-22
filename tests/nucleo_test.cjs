/* Pruebas de la lógica pura de umh8716:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (ruta crítica, PRISMA, kappa de Cohen, error estándar, intervalo t, vallas de Tukey, calibración lineal, LOD y LOQ, C1·V1 = C2·V2, índice de Flesch, normal, media ponderada de la nota). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · planificar */
const dp = {lit: 6, prot: 3, exp: 12, anal: 4, mem: 6, def: 2}, cp = N.calendario(dp);
ok(cp.fin.anal === 19 && cp.ini.mem === 19 && cp.total === 27 && N.plazoProyecto(dp) === 27 && N.holguraLit(dp) === 13 && N.holguraLit({...dp, lit: 25}) === 0 && N.plazoProyecto({...dp, lit: 25}) === 33, 'calendario: la memoria empieza al acabar la rama más larga; holgura de la búsqueda');
ok(N.semanasNec(750, 25) === 30 && N.hSemNec(750, 30) === 25 && N.ECTS_TFM * N.HORAS_ECTS === 750, 'horas y semanas: 30 ECTS × 25 h = 750 h');
/* 2 · bibliografía */
const pr = N.prisma(1000, 20, 95, 60);
ok(cerca(pr.sinDup, 800, 1e-9) && cerca(pr.cribados, 40, 1e-9) && cerca(pr.incl, 16, 1e-9), 'embudo PRISMA: cada paso sobre lo que queda');
ok(cerca(N.acuerdoObs(3, 4, 4, 89), 92, 1e-9) && cerca(N.acuerdoAzar(3, 4, 4, 89), 86.98, 1e-9) && cerca(N.kappa(3, 4, 4, 89), 0.386, 0.001) && cerca(N.kappa(10, 0, 0, 10), 1, 1e-12) && cerca(N.kappa(5, 5, 5, 5), 0, 1e-12) && N.nivelKappa(0.386) === 'aceptable' && N.nivelKappa(0.9) === 'casi perfecto' && N.nivelKappa(-0.1) === 'pobre', 'kappa de Cohen y bandas de Landis y Koch');
/* 3 · estadística */
ok(cerca(N.semDe(10, 25), 2, 1e-12) && cerca(N.cvPct(5, 50), 10, 1e-12) && N.cvPct(1, 0) !== N.cvPct(1, 0) && N.nParaSem(10, 2) === 25 && N.nParaSem(8, 3) === 8, 'error estándar, coeficiente de variación y réplicas necesarias');
const ci = N.ic95(50, 10, 10);
ok(cerca(ci.h, 7.1536, 0.001) && cerca(ci.lo, 42.846, 0.001) && cerca(N.tCrit(9), 2.2622, 0.001), 'intervalo de confianza del 95 % con t de Student (n = 10)');
const vt = N.vallasTukey(10, 20);
ok(vt.lo === -5 && vt.hi === 35 && N.atipicos([10, 11, 12, 13, 14, 60]).length === 1 && N.atipicos([10, 11, 12, 13, 14]).length === 0, 'vallas de Tukey y valores atípicos');
const ms1 = N.simulaMuestra(5, 12, 50, 4);
ok(ms1.length === 12 && JSON.stringify(ms1) === JSON.stringify(N.simulaMuestra(5, 12, 50, 4)) && N.simulaMuestra(5, 12, 50, 4, true).length === 13, 'muestras simuladas reproducibles con la semilla');
/* 4 · calibración */
ok(cerca(N.concDesdeSenal(850, 50, 100), 8, 1e-12) && cerca(N.lodDe(2, 100), 0.066, 1e-12) && cerca(N.loqDe(2, 100), 0.2, 1e-12) && N.pendiente2(1, 150, 5, 550) === 100, 'concentración, LOD, LOQ y pendiente');
ok(N.dilV1(100, 10, 50) === 5 && N.factorDil(100, 10) === 10 && N.STD_CALIB.length === 6, 'dilución C1·V1 = C2·V2');
const sc = N.simulaCalib(1, 100, 50, 0.001), rg = N.regresion(sc.map(q => q.c), sc.map(q => q.y));
ok(cerca(rg.b, 100, 0.01) && cerca(rg.a, 50, 0.01) && rg.r2 > 0.999999, 'la recta ajustada recupera pendiente y ordenada sin ruido');
/* 5 · memoria */
ok(N.palSeccion(10000, 25) === 2500 && N.paginasDe(3001, 300) === 11 && N.paginasDe(3000, 300) === 10 && cerca(N.recortePct(12000, 10000), 16.6667, 0.001) && N.recortePct(9000, 10000) === 0 && cerca(N.palDia(3000, 40), 75, 1e-12), 'palabras, páginas, recorte y ritmo');
ok(cerca(N.fleschFacil(20, 1.5), 59.635, 1e-9) && N.fleschFacil(15, 1.4) > N.fleschFacil(20, 1.4) && N.nivelFlesch(95) === 'muy facil' && N.nivelFlesch(55) === 'algo dificil' && N.nivelFlesch(10) === 'muy dificil' && N.REPARTO_MEM.reduce((a, x) => a + x[1], 0) === 100, 'índice de Flesch, niveles y reparto de palabras');
/* 6 · defensa */
ok(N.diapositivas(10, 60) === 10 && N.preguntasCaben(5, 75) === 4 && N.preguntasCaben(5, 60) === 5 && N.palabrasMax(10, 140) === 1400, 'diapositivas, preguntas y palabras');
ok(cerca(N.zLimite(9.5, 0.8, 10), 0.625, 1e-12) && cerca(N.probPasarse(10, 0.8, 10), 50, 1e-9) && N.probPasarse(9, 0.8, 10) < 15 && N.probPasarse(11, 0.8, 10) > 85 && N.probPasarse(11, 0, 10) === 100 && N.probPasarse(9, 0, 10) === 0, 'z del límite y probabilidad de pasarse del tiempo');
ok(cerca(N.notaFinal(7, 6, 8), 6.7, 1e-9) && N.PESOS_NOTA.mem + N.PESOS_NOTA.exp + N.PESOS_NOTA.resp === 1 && N.T_EXPO === 10 && N.T_DISC === 5, 'nota final ponderada 30/50/20 y tiempos 10 + 5 minutos');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
