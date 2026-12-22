/* ══ Retos de los 6 laboratorios de umh8716: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {plan: ['semanas', 'hsem', 'plazo', 'holgura'], lit: ['dedup', 'cribado', 'incl', 'acuerdo', 'kappa'], estad: ['sem', 'cv', 'ic', 'tukey', 'nsem'],
  calib: ['conc', 'lod', 'loq', 'dil', 'pend'], escrib: ['pal', 'pag', 'flesch', 'recorte', 'diario'], defensa: ['diapos', 'preguntas', 'z', 'nota', 'reparto']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {plan: _tm('A1', PLANTILLAS.plan), lit: _tm('A2', PLANTILLAS.lit), estad: _tm('A3', PLANTILLAS.estad), calib: _tm('B1', PLANTILLAS.calib), escrib: _tm('B2', PLANTILLAS.escrib), defensa: _tm('B3', PLANTILLAS.defensa)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · planificar ── */
  plan: (() => {
    const O = LABS.plan.op;
    const proy = r => ({lit: elige(r, [4, 6, 8]), prot: elige(r, [2, 3, 4]), exp: elige(r, [8, 10, 12, 14]), anal: elige(r, [3, 4, 5]), mem: elige(r, [5, 6, 8]), def: elige(r, [1, 2, 3])});
    return {
      pre: r => { const p = proy(r), hol = holguraLit(p), d = elige(r, [2, 3, 4]), plazo = plazoProyecto(p);
        return {tipo: 'om', ...om(r, O.no, [O.mas, O.mitad, O.menos]), a: [d], solA: [d, hol, plazo], clave: [O.no], numeros: [hol, plazo], data: {d, p}}; },
      semanas: r => { const h = elige(r, [100, 150, 500, 750]), hs = elige(r, [10, 15, 20, 25, 30, 40]), v = semanasNec(h, hs);
        return {tipo: 'num', ok: v, tolAbs: 0.06, unidad: '', a: [h, hs], solA: [h, hs, nfr(v, 1)], numeros: [v], data: {h, hs}}; },
      hsem: r => { const h = elige(r, [100, 150, 500, 750]), s = elige(r, [10, 15, 20, 25, 30, 36, 40]), v = hSemNec(h, s);
        return {tipo: 'num', ok: v, tolAbs: 0.06, unidad: '', a: [h, s], solA: [h, s, nfr(v, 1)], numeros: [v], data: {h, s}}; },
      plazo: r => { const p = {lit: elige(r, [6, 8, 12, 24, 30]), prot: elige(r, [2, 3, 4]), exp: elige(r, [8, 10, 12, 16]), anal: elige(r, [3, 4, 6]), mem: elige(r, [5, 6, 8]), def: elige(r, [1, 2, 3])}, c = calendario(p), v = c.total;
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [p.lit, p.prot, p.exp, p.anal, p.mem, p.def], solA: [p.lit, p.prot, p.exp, p.anal, p.mem, p.def, c.ini.mem, v], numeros: [v], data: {p}}; },
      holgura: r => { const p = {lit: elige(r, [6, 8, 10, 12]), prot: elige(r, [2, 3, 4]), exp: elige(r, [8, 10, 12, 14]), anal: elige(r, [3, 4, 5]), mem: 6, def: 2}, v = holguraLit(p), ini = p.prot + p.exp + p.anal;
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [p.lit, p.prot, p.exp, p.anal], solA: [p.lit, p.prot, p.exp, p.anal, ini, v], numeros: [v], data: {p}}; }
    };
  })(),

  /* ── 2 · bibliografía ── */
  lit: (() => {
    const O = LABS.lit.op;
    return {
      pre: r => { let a, b, c, d, k, po, g = 0; do { a = elige(r, [3, 4, 5, 6]); b = elige(r, [3, 4, 5]); c = elige(r, [3, 4, 5]); d = elige(r, [80, 85, 90, 100]); k = kappa(a, b, c, d); po = acuerdoObs(a, b, c, d); g++; } while (po - k * 100 < 25 && g < 200);
        return {tipo: 'om', ...om(r, O.menos, [O.igual, O.mas, O.cero]), a: [a + b + c + d, a, b, c, d, nfr(po, 1)], solA: [a + b + c + d, a, b, c, d, nfr(po, 1), nfr(k, 2)], clave: [O.menos], numeros: [po, k], data: {a, b, c, d}}; },
      dedup: r => { const n = elige(r, [500, 800, 1000, 1200, 2000]), dup = elige(r, [10, 15, 20, 25]), v = prisma(n, dup, 0, 0).sinDup;
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [n, dup], solA: [n, dup, nfr(v, 0)], numeros: [v], data: {n, dup}}; },
      cribado: r => { const n = elige(r, [400, 600, 800, 900], ), ex = elige(r, [80, 85, 90, 95]), v = n * (1 - ex / 100);
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [n, ex], solA: [n, ex, nfr(v, 1)], numeros: [v], data: {n, ex}}; },
      incl: r => { const n = elige(r, [1000, 2000], ), dup = elige(r, [10, 20, 25]), e1 = elige(r, [90, 95]), e2 = elige(r, [50, 60, 75, 80]), p = prisma(n, dup, e1, e2);
        return {tipo: 'num', ok: p.incl, tolAbs: 1, unidad: '', a: [n, dup, e1, e2], solA: [n, dup, e1, e2, nfr(p.sinDup, 1), nfr(p.cribados, 1), nfr(p.incl, 1)], numeros: [p.incl], data: {n, dup, e1, e2}}; },
      acuerdo: r => { const a = elige(r, [10, 15, 20, 30]), b = elige(r, [2, 4, 5, 8]), c = elige(r, [2, 4, 5, 8]), d = elige(r, [40, 50, 60, 70]), v = acuerdoObs(a, b, c, d);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [a, b, c, d], solA: [a, b, c, d, a + b + c + d, nfr(v, 1)], numeros: [v], data: {a, b, c, d}}; },
      kappa: r => { const a = elige(r, [20, 30, 40, 50]), b = elige(r, [5, 8, 10, 12]), c = elige(r, [5, 8, 10, 12]), d = elige(r, [20, 30, 40, 50]), v = kappa(a, b, c, d);
        return {tipo: 'num', ok: v, tolAbs: 0.015, unidad: '', a: [a, b, c, d], solA: [a, b, c, d, nfr(acuerdoObs(a, b, c, d), 1), nfr(acuerdoAzar(a, b, c, d), 1), nfr(v, 2)], numeros: [v], data: {a, b, c, d}}; }
    };
  })(),

  /* ── 3 · estadística ── */
  estad: (() => {
    const O = LABS.estad.op;
    return {
      pre: r => { const f = elige(r, [4, 9, 16, 25]);
        return {tipo: 'om', ...om(r, O.raiz, [O.lineal, O.igual, O.sube]), a: [f], solA: [f, Math.sqrt(f)], clave: [O.raiz], numeros: [Math.sqrt(f)], data: {f}}; },
      sem: r => { const sd = elige(r, [4, 6, 10, 12, 15]), n = elige(r, [4, 9, 16, 25, 36]), v = semDe(sd, n);
        return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [sd, n], solA: [sd, n, nfr(v, 2)], numeros: [v], data: {sd, n}}; },
      cv: r => { const sd = elige(r, [2, 3, 5, 8]), m = elige(r, [20, 25, 40, 50, 80]), v = cvPct(sd, m);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [sd, m], solA: [sd, m, nfr(v, 1)], numeros: [v], data: {sd, m}}; },
      ic: r => { const m = elige(r, [50, 80, 100, 120]), sd = elige(r, [4, 6, 8, 10, 12]), n = elige(r, [4, 9, 16, 25]), t = +tCrit(n - 1).toFixed(3), sem = semDe(sd, n), h = t * sem, v = m - h;
        return {tipo: 'num', ok: v, tolAbs: 0.06, unidad: '', a: [m, sd, n, nfr(t, 3)], solA: [m, sd, n, nfr(t, 3), nfr(sem, 2), nfr(h, 2), nfr(v, 2)], numeros: [v], data: {m, sd, n, t}}; },
      tukey: r => { const q1 = elige(r, [10, 12, 15, 20, 25]), iqr = elige(r, [4, 6, 8, 10, 12]), q3 = q1 + iqr, v = vallasTukey(q1, q3).hi;
        return {tipo: 'num', ok: v, tolAbs: 0.1, unidad: '', a: [q1, q3], solA: [q1, q3, iqr, nfr(v, 1)], numeros: [v], data: {q1, q3}}; },
      nsem: r => { const sd = elige(r, [5, 8, 10, 12]), se = elige(r, [1.5, 2, 3]), v = nParaSem(sd, se);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [sd, nfr(se, 1)], solA: [sd, nfr(se, 1), nfr((sd / se) ** 2, 2), v], numeros: [v], data: {sd, se}}; }
    };
  })(),

  /* ── 4 · calibración ── */
  calib: (() => {
    const O = LABS.calib.op;
    return {
      pre: r => { const f = elige(r, [2, 3, 4, 5]);
        return {tipo: 'om', ...om(r, O.prop, [O.raiz, O.igual, O.mitad]), a: [f], solA: [f], clave: [O.prop], numeros: [f], data: {f}}; },
      conc: r => { const S = elige(r, [50, 80, 100, 120, 200]), b = elige(r, [10, 20, 25, 50]), c = elige(r, [1.5, 2, 2.5, 3, 4, 5, 6, 7.5]), y = b + S * c, v = concDesdeSenal(y, b, S);
        return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [nfr(y, 1), b, S], solA: [nfr(y, 1), b, S, nfr(v, 2)], numeros: [v], data: {S, b, c, y}}; },
      lod: r => { const sg = elige(r, [2, 3, 4, 5, 6]), S = elige(r, [50, 80, 100, 120, 200]), v = lodDe(sg, S);
        return {tipo: 'num', ok: v, tolAbs: 0.005, unidad: '', a: [sg, S], solA: [sg, S, nfr(v, 3)], numeros: [v], data: {sg, S}}; },
      loq: r => { const sg = elige(r, [2, 3, 4, 5, 6]), S = elige(r, [50, 80, 100, 120, 200]), v = loqDe(sg, S);
        return {tipo: 'num', ok: v, tolAbs: 0.01, unidad: '', a: [sg, S], solA: [sg, S, nfr(v, 3)], numeros: [v], data: {sg, S}}; },
      dil: r => { const c1 = elige(r, [100, 200, 500, 1000]), c2 = elige(r, [10, 20, 25, 50]), v2 = elige(r, [10, 20, 25, 50, 100]), v = dilV1(c1, c2, v2);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: 'mL', a: [c1, c2, v2], solA: [c1, c2, v2, nfr(v, 2)], numeros: [v], data: {c1, c2, v2}}; },
      pend: r => { const S = elige(r, [50, 80, 100, 120]), b = elige(r, [10, 20]), x1 = elige(r, [1, 2]), x2 = elige(r, [5, 6, 8]);
        return {tipo: 'num', ok: S, tolAbs: 0.01, unidad: '', a: [x1, b + S * x1, x2, b + S * x2], solA: [x1, b + S * x1, x2, b + S * x2, S], numeros: [S], data: {S, b, x1, x2}}; }
    };
  })(),

  /* ── 5 · memoria ── */
  escrib: (() => {
    const O = LABS.escrib.op;
    return {
      pre: r => { const p0 = elige(r, [12, 15, 18]), p1 = elige(r, [24, 28, 30, 35]), dif = 1.015 * (p1 - p0);
        return {tipo: 'om', ...om(r, O.cae, [O.sube, O.igual, O.dep]), a: [p0, p1], solA: [p0, p1, nfr(dif, 1)], clave: [O.cae], numeros: [dif], data: {p0, p1}}; },
      pal: r => { const t = elige(r, [8000, 10000, 12000, 15000]), p = elige(r, [10, 15, 20, 25, 30]), v = palSeccion(t, p);
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [t, p], solA: [t, p, nfr(v, 0)], numeros: [v], data: {t, p}}; },
      pag: r => { const w = elige(r, [3200, 4500, 7000, 9500, 12000]), wpp = elige(r, [250, 300, 350, 400]), v = paginasDe(w, wpp);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [w, wpp], solA: [w, wpp, nfr(w / wpp, 2), v], numeros: [v], data: {w, wpp}}; },
      flesch: r => { const pf = elige(r, [12, 15, 18, 20, 25]), sp = elige(r, [1.4, 1.5, 1.6, 1.7, 1.8]), v = fleschFacil(pf, sp);
        return {tipo: 'num', ok: v, tolAbs: 0.3, unidad: '', a: [pf, nfr(sp, 1)], solA: [pf, nfr(sp, 1), nfr(v, 1)], numeros: [v], data: {pf, sp}}; },
      recorte: r => { const lim = elige(r, [10000, 12000]); let act, g = 0; do { act = elige(r, [11500, 12500, 13000, 14000, 15000]); g++; } while (act <= lim && g < 50); const v = recortePct(act, lim);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [act, lim], solA: [act, lim, nfr(v, 1)], numeros: [v], data: {act, lim}}; },
      diario: r => { const w = elige(r, [3000, 4500, 6000, 9000]), d = elige(r, [15, 20, 30, 45]), v = palDia(w, d);
        return {tipo: 'num', ok: v, tolAbs: 0.6, unidad: '', a: [w, d], solA: [w, d, nfr(v, 1)], numeros: [v], data: {w, d}}; }
    };
  })(),

  /* ── 6 · defensa ── */
  defensa: (() => {
    const O = LABS.defensa.op;
    return {
      pre: r => { const sd = elige(r, [0.3, 0.5, 0.8, 1]);
        return {tipo: 'om', ...om(r, O.cerca, [O.casi0, O.casi100, O.dep]), a: [nfr(sd, 1)], solA: [nfr(sd, 1), 50], clave: [O.cerca], numeros: [50], data: {sd}}; },
      diapos: r => { const m = elige(r, [5, 10, 15]), s = elige(r, [30, 50, 60, 75, 100]), v = diapositivas(m, s);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [m, s], solA: [m, s, nfr(v, 1)], numeros: [v], data: {m, s}}; },
      preguntas: r => { const m = 5, s = elige(r, [60, 70, 75, 90, 100, 120]), v = preguntasCaben(m, s);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [m, s], solA: [m, s, nfr(m * 60 / s, 2), v], numeros: [v], data: {m, s}}; },
      z: r => { const mu = elige(r, [8.5, 9, 9.5, 10.5, 11]), sd = elige(r, [0.5, 0.8, 1, 1.25]), v = zLimite(mu, sd, T_EXPO);
        return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [nfr(mu, 1), nfr(sd, 2), T_EXPO], solA: [nfr(mu, 1), nfr(sd, 2), T_EXPO, nfr(v, 2)], numeros: [v], data: {mu, sd}}; },
      nota: r => { const a = entre(r, 5, 10, 0.5), b = entre(r, 5, 10, 0.5), c = entre(r, 5, 10, 0.5), v = notaFinal(a, b, c);
        return {tipo: 'num', ok: v, tolAbs: 0.03, unidad: '', a: [nfr(a, 1), nfr(b, 1), nfr(c, 1)], solA: [nfr(a, 1), nfr(b, 1), nfr(c, 1), nfr(v, 2)], numeros: [v], data: {a, b, c}}; },
      reparto: r => { const m = elige(r, [10, 15]), p = elige(r, [20, 30, 40, 50, 60]), v = m * p / 100;
        return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [m, p], solA: [m, p, nfr(v, 1)], numeros: [v], data: {m, p}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8716-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8716-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8716)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (plan, lit, estad, calib, escrib, defensa)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
