/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, ECTS_TFM, HORAS_ECTS, semanasNec, hSemNec, calendario, plazoProyecto, holguraLit, prisma, acuerdoObs, acuerdoAzar, kappa, nivelKappa, semDe, cvPct, ic95, vallasTukey, nParaSem, simulaMuestra, atipicos, concDesdeSenal, lodDe, loqDe, pendiente2, dilV1, simulaCalib, regresion, REPARTO_MEM, palSeccion, paginasDe, fleschFacil, recortePct, palDia, nivelFlesch, T_EXPO, T_DISC, diapositivas, preguntasCaben, zLimite, probPasarse, PESOS_NOTA, notaFinal, palabrasMax, tCrit};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · planificar */
ok(bucle(150, sd => { const r = gen('plan', 'pre', sd), d = r.data, p = d.p, base = X.plazoProyecto(p), p2 = {...p, lit: p.lit + d.d}; return r.opc[r.ok].en === 'The delivery date does not change' && X.holguraLit(p) > d.d && X.plazoProyecto(p2) === base; }), 'planificar: retrasar la búsqueda dentro de su holgura no mueve la entrega');
ok(bucle(200, sd => { const r = gen('plan', 'semanas', sd), d = r.data; return cerca(r.ok, d.h / d.hs, 1e-9); }) && bucle(200, sd => { const r = gen('plan', 'hsem', sd), d = r.data; return cerca(r.ok, d.h / d.s, 1e-9); }), 'planificar: horas entre horas por semana y horas entre semanas');
ok(bucle(200, sd => { const r = gen('plan', 'plazo', sd), p = r.data.p; return r.ok === Math.max(p.lit, p.prot + p.exp + p.anal) + p.mem + p.def; }), 'planificar: la memoria empieza al acabar la rama más larga');
ok(bucle(200, sd => { const r = gen('plan', 'holgura', sd), p = r.data.p; return r.ok === p.prot + p.exp + p.anal - p.lit && r.ok >= 0; }), 'planificar: holgura de la búsqueda');
ok(X.ECTS_TFM * X.HORAS_ECTS === 750 && X.semanasNec(750, 25) === 30, 'planificar: 30 ECTS son 750 horas');
/* 2 · bibliografía */
ok(bucle(150, sd => { const r = gen('lit', 'pre', sd), d = r.data, k = X.kappa(d.a, d.b, d.c, d.d); return r.opc[r.ok].en === 'Much lower than the observed agreement' && X.acuerdoObs(d.a, d.b, d.c, d.d) - k * 100 >= 25; }), 'bibliografía: kappa mucho menor que el acuerdo observado');
ok(bucle(200, sd => { const r = gen('lit', 'dedup', sd), d = r.data; return cerca(r.ok, d.n * (1 - d.dup / 100), 1e-9); }) && bucle(200, sd => { const r = gen('lit', 'cribado', sd), d = r.data; return cerca(r.ok, d.n * (1 - d.ex / 100), 1e-9); }), 'bibliografía: duplicados y cribado');
ok(bucle(200, sd => { const r = gen('lit', 'incl', sd), d = r.data; return cerca(r.ok, d.n * (1 - d.dup / 100) * (1 - d.e1 / 100) * (1 - d.e2 / 100), 1e-9); }), 'bibliografía: el embudo multiplica los pasos');
ok(bucle(200, sd => { const r = gen('lit', 'acuerdo', sd), d = r.data; return cerca(r.ok, (d.a + d.d) / (d.a + d.b + d.c + d.d) * 100, 1e-9); }) && bucle(200, sd => { const r = gen('lit', 'kappa', sd), d = r.data, N = d.a + d.b + d.c + d.d, po = (d.a + d.d) / N, pe = ((d.a + d.b) * (d.a + d.c) + (d.c + d.d) * (d.b + d.d)) / (N * N); return cerca(r.ok, (po - pe) / (1 - pe), 1e-9) && r.ok > 0 && r.ok < 1; }), 'bibliografía: acuerdo observado y kappa');
ok(cerca(X.kappa(10, 0, 0, 10), 1, 1e-9) && cerca(X.kappa(5, 5, 5, 5), 0, 1e-9) && X.nivelKappa(0.7) === 'sustancial' && X.nivelKappa(0.5) === 'moderado', 'bibliografía: kappa 1 con acuerdo total, 0 con acuerdo por azar; bandas de Landis y Koch');
/* 3 · estadística */
ok(bucle(100, sd => { const r = gen('estad', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It is divided by the square root of that factor' && cerca(X.semDe(10, 10) / X.semDe(10, 10 * d.f), Math.sqrt(d.f), 1e-9); }), 'estadística: más réplicas dividen el error por la raíz del factor');
ok(bucle(200, sd => { const r = gen('estad', 'sem', sd), d = r.data; return cerca(r.ok, d.sd / Math.sqrt(d.n), 1e-9); }) && bucle(200, sd => { const r = gen('estad', 'cv', sd), d = r.data; return cerca(r.ok, d.sd / d.m * 100, 1e-9); }), 'estadística: error estándar y coeficiente de variación');
ok(bucle(200, sd => { const r = gen('estad', 'ic', sd), d = r.data, h = X.ic95(d.m, d.sd, d.n); return cerca(r.ok, h.lo, 0.01) && h.hi > d.m; }) && bucle(200, sd => { const r = gen('estad', 'tukey', sd), d = r.data; return cerca(r.ok, d.q3 + 1.5 * (d.q3 - d.q1), 1e-9); }), 'estadística: intervalo del 95 % y valla de Tukey');
ok(bucle(200, sd => { const r = gen('estad', 'nsem', sd), d = r.data, n = r.ok; return X.semDe(d.sd, n) <= d.se + 1e-9 && X.semDe(d.sd, n - 1) > d.se; }), 'estadística: mínimo de réplicas para un error objetivo');
ok((() => { const a = X.simulaMuestra(3, 20, 50, 5, true); return X.atipicos(a).length >= 1 && X.atipicos(a).includes(a[a.length - 1]) && X.simulaMuestra(3, 20, 50, 5).length === 20; })(), 'estadística: un valor a 5 desviaciones se detecta como atípico');
/* 4 · calibración */
ok(bucle(100, sd => { const r = gen('calib', 'pre', sd), f = r.data.f; return r.opc[r.ok].en === 'It is multiplied by the same factor' && cerca(X.lodDe(f * 2, 100) / X.lodDe(2, 100), f, 1e-9); }), 'calibración: el LOD es proporcional al ruido');
ok(bucle(200, sd => { const r = gen('calib', 'conc', sd), d = r.data; return cerca(r.ok, d.c, 1e-9) && cerca(d.b + d.S * r.ok, d.y, 1e-9); }) && bucle(200, sd => { const r = gen('calib', 'lod', sd), d = r.data; return cerca(r.ok, 3.3 * d.sg / d.S, 1e-9); }) && bucle(200, sd => { const r = gen('calib', 'loq', sd), d = r.data; return cerca(r.ok, 10 * d.sg / d.S, 1e-9) && r.ok > X.lodDe(d.sg, d.S); }), 'calibración: concentración, LOD y LOQ (LOQ mayor que LOD)');
ok(bucle(200, sd => { const r = gen('calib', 'dil', sd), d = r.data; return cerca(r.ok * d.c1, d.c2 * d.v2, 1e-9) && r.ok < d.v2; }) && bucle(200, sd => { const r = gen('calib', 'pend', sd), d = r.data; return cerca(X.pendiente2(d.x1, d.b + d.S * d.x1, d.x2, d.b + d.S * d.x2), d.S, 1e-9); }), 'calibración: dilución C1·V1 = C2·V2 y pendiente entre dos puntos');
ok((() => { const pts = X.simulaCalib(7, 100, 50, 1), q = X.regresion(pts.map(p => p.c), pts.map(p => p.y)); return pts.length === 6 && Math.abs(q.b - 100) < 3 && q.r2 > 0.99; })(), 'calibración: la recta ajustada a los patrones recupera la pendiente');
/* 5 · memoria */
ok(bucle(100, sd => { const r = gen('escrib', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It falls (harder to read)' && d.p1 > d.p0 && X.fleschFacil(d.p1, 1.5) < X.fleschFacil(d.p0, 1.5); }), 'memoria: frases más largas bajan Flesch');
ok(bucle(200, sd => { const r = gen('escrib', 'pal', sd), d = r.data; return cerca(r.ok, d.t * d.p / 100, 1e-9); }) && bucle(200, sd => { const r = gen('escrib', 'pag', sd), d = r.data; return r.ok === Math.ceil(d.w / d.wpp - 1e-9) && r.ok * d.wpp >= d.w; }), 'memoria: palabras de una sección y páginas');
ok(bucle(200, sd => { const r = gen('escrib', 'flesch', sd), d = r.data; return cerca(r.ok, 206.835 - 1.015 * d.pf - 84.6 * d.sp, 1e-9); }) && bucle(200, sd => { const r = gen('escrib', 'recorte', sd), d = r.data; return d.act > d.lim && cerca(r.ok, (d.act - d.lim) / d.act * 100, 1e-9); }) && bucle(200, sd => { const r = gen('escrib', 'diario', sd), d = r.data; return cerca(r.ok, d.w / d.d, 1e-9); }), 'memoria: Flesch, recorte y ritmo diario');
ok(X.REPARTO_MEM.reduce((a, x) => a + x[1], 0) === 100 && X.nivelFlesch(75) === 'facil' && X.nivelFlesch(20) === 'muy dificil', 'memoria: el reparto de palabras suma el 100 %');
/* 6 · defensa */
ok(bucle(100, sd => { const r = gen('defensa', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'Around 50 %' && cerca(X.probPasarse(10, d.sd, 10), 50, 1e-9); }), 'defensa: con la media en el límite, la probabilidad de pasarse es el 50 %');
ok(bucle(200, sd => { const r = gen('defensa', 'diapos', sd), d = r.data; return cerca(r.ok, d.m * 60 / d.s, 1e-9); }) && bucle(200, sd => { const r = gen('defensa', 'preguntas', sd), d = r.data; return r.ok === Math.floor(d.m * 60 / d.s) && r.ok * d.s <= d.m * 60; }), 'defensa: diapositivas y preguntas completas');
ok(bucle(200, sd => { const r = gen('defensa', 'z', sd), d = r.data; return cerca(r.ok, (10 - d.mu) / d.sd, 1e-9); }) && bucle(200, sd => { const r = gen('defensa', 'nota', sd), d = r.data; return cerca(r.ok, 0.3 * d.a + 0.5 * d.b + 0.2 * d.c, 1e-9) && r.ok >= 5 && r.ok <= 10; }) && bucle(200, sd => { const r = gen('defensa', 'reparto', sd), d = r.data; return cerca(r.ok, d.m * d.p / 100, 1e-9); }), 'defensa: z, nota final y reparto de minutos');
ok(cerca(X.PESOS_NOTA.mem + X.PESOS_NOTA.exp + X.PESOS_NOTA.resp, 1, 1e-9) && X.PESOS_NOTA.exp === 0.5 && X.T_EXPO === 10 && X.T_DISC === 5 && X.probPasarse(9, 1, 10) < 50 && X.probPasarse(11, 1, 10) > 50, 'defensa: los pesos de la ficha suman 1 y la probabilidad crece con el tiempo medio');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('plan', {}, null, ahora); ok(e1.pl === 'semanas' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'plan.semanas': {caja: 3, ts: ahora}, 'plan.hsem': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('plan', caj, 'hsem', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('plan', {'plan.semanas': {caja: 2, ts: ahora}, 'plan.hsem': {caja: 2, ts: ahora}, 'plan.plazo': {caja: 2, ts: ahora}, 'plan.holgura': {caja: 2, ts: ahora}, 'plan.holgura': {caja: 1, ts: ahora - 3 * 864e5}}, 'semanas', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'plan.hsem', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({plan: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, lit: {pre: {ok: true}, post: [{ok: true}]}, defensa: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8716-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'plan', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['semanas', 1], ['hsem', 1], ['plazo', 0]]), reg('b', [['semanas', 1], ['hsem', 0], ['plazo', 0]]), reg('c', [['semanas', 0], ['hsem', 0], ['plazo', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['plan.plazo'].p === 0 && ag.items['plan.semanas'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'plan.plazo') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.plan.retos.semanas.enun.pt = ''; copia.lit.retos.dedup.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('semanas.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
