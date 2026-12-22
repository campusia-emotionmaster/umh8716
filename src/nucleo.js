/* ══ Núcleo de umh8716: lógica pura, sin DOM. Se prueba en Node (tests/nucleo_test.cjs).
   Todo lo que la app afirma con números sale de aquí, no de la IA. Los datos de los ejemplos son SIMULADOS y los modelos, simplificaciones
   docentes; la app lo dice en pantalla. ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos ensayos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 1. Distribuciones: normal, t de Student y ji cuadrado (sin librerías; precisión ≈ 1e-12) ── */
const _LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = _LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += _LG[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function gammp(a, x) {                                   // gamma incompleta regularizada inferior P(a, x)
  if (x <= 0) return 0;
  const g = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 1000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * g; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
  return 1 - g * h;
}
const erf = x => x < 0 ? -gammp(0.5, x * x) : gammp(0.5, x * x);
const normCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
function normInv(p) {                                    // bisección sobre normCdf
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  let lo = -12, hi = 12; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (normCdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2;
}
function betacf(a, b, x) {
  const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
function betai(x, a, b) {                                // beta incompleta regularizada I_x(a, b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
const tCdf = (t, df) => { const p = 0.5 * betai(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; };
const pT2 = (t, df) => betai(df / (df + t * t), df / 2, 0.5);        // p-valor bilateral
function tInv(p, df) { let lo = -1e5, hi = 1e5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const tCrit = (df, nivel = 0.95) => tInv(1 - (1 - nivel) / 2, df);
const chi2Cdf = (x, df) => gammp(df / 2, x / 2);

/* ── 2. Estadística descriptiva (cuantiles como el tipo 7 de R, que es el valor por defecto de quantile()) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
const varianza = a => { const m = media(a); return a.length > 1 ? suma(a.map(x => (x - m) ** 2)) / (a.length - 1) : NaN; };
const dt = a => Math.sqrt(varianza(a));
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }
const mediana = a => cuantil(a, 0.5);
const iqr = a => cuantil(a, 0.75) - cuantil(a, 0.25);
function resumen(a) {
  const m = media(a), s = dt(a), n = a.length;
  return {n, media: m, mediana: mediana(a), dt: s, q1: cuantil(a, 0.25), q3: cuantil(a, 0.75), iqr: iqr(a), min: Math.min(...a), max: Math.max(...a),
    sesgo: s > 0 ? suma(a.map(x => ((x - m) / s) ** 3)) * n / ((n - 1) * (n - 2)) : 0};
}
function normal(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/* regresión lineal por mínimos cuadrados (con error estándar de la regresión) */
function regresion(x, y) {
  const n = x.length, mx = media(x), my = media(y); let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  const b = sxy / sxx, a = my - b * mx, sse = Math.max(0, syy - b * sxy), s = n > 2 ? Math.sqrt(sse / (n - 2)) : NaN;
  return {n, a, b, r2: syy ? 1 - sse / syy : 1, s, sb: s / Math.sqrt(sxx), sa: s * Math.sqrt(1 / n + mx * mx / sxx)};
}

/* ── 3. Curvas dosis–respuesta: Hill, inversa, IC50 por interpolación, viabilidad y progresión geométrica de concentraciones ── */
const inhibicion = (A0, A) => (A0 - A) / A0 * 100;
const hill = (c, ic50, h = 1, emax = 100) => emax * c ** h / (ic50 ** h + c ** h);    // % de efecto a la concentración c
const hillInv = (e, ic50, h = 1, emax = 100) => ic50 * (e / (emax - e)) ** (1 / h);   // concentración que da el efecto e
function ic50Interp(conc, efecto) {                                                  // interpolación lineal en log(c) entre los dos puntos que rodean el 50 %
  for (let i = 1; i < conc.length; i++) {
    const e0 = efecto[i - 1], e1 = efecto[i];
    if ((e0 - 50) * (e1 - 50) <= 0 && e0 !== e1) { const f = (50 - e0) / (e1 - e0); return 10 ** (Math.log10(conc[i - 1]) + f * (Math.log10(conc[i]) - Math.log10(conc[i - 1]))); }
  }
  return null;
}
const viabHill = (c, cc50, h = 1) => 100 - hill(c, cc50, h);
const concsLog = (c0, n = 6, f = 2) => Array.from({length: n}, (_, i) => c0 * f ** i);


/* ── 1. Planificación del trabajo: horas, semanas y ruta crítica ── */
const ECTS_TFM = 30, HORAS_ECTS = 25;                                                      // 30 ECTS × 25 h = 750 h
const semanasNec = (horas, hSem) => horas / hSem;
const hSemNec = (horas, semanas) => horas / semanas;
const TAREAS = ['lit', 'prot', 'exp', 'anal', 'mem', 'def'];                              // búsqueda bibliográfica, protocolo y permisos, experimentos, análisis, memoria, preparación de la defensa
const calendario = d => { const fin = {}, ini = {};
  ini.lit = 0; fin.lit = d.lit; ini.prot = 0; fin.prot = d.prot;
  ini.exp = fin.prot; fin.exp = ini.exp + d.exp;
  ini.anal = fin.exp; fin.anal = ini.anal + d.anal;
  ini.mem = Math.max(fin.lit, fin.anal); fin.mem = ini.mem + d.mem;
  ini.def = fin.mem; fin.def = ini.def + d.def;
  return {ini, fin, total: fin.def}; };
const plazoProyecto = d => calendario(d).total;
const holguraLit = d => { const c = calendario(d); return c.ini.mem - c.fin.lit; };      // semanas que puede retrasarse la búsqueda sin retrasar el proyecto
const esCriticaLit = d => holguraLit(d) <= 0;

/* ── 2. Revisión bibliográfica: embudo PRISMA y acuerdo entre revisores (kappa de Cohen) ── */
const prisma = (n, dup, ex1, ex2) => { const sinDup = n * (1 - dup / 100), cribados = sinDup * (1 - ex1 / 100), incl = cribados * (1 - ex2 / 100); return {sinDup, cribados, incl}; };
const acuerdoObs = (a, b, c, d) => (a + d) / (a + b + c + d) * 100;
const acuerdoAzar = (a, b, c, d) => { const N = a + b + c + d; return ((a + b) * (a + c) + (c + d) * (b + d)) / (N * N) * 100; };
const kappa = (a, b, c, d) => { const po = acuerdoObs(a, b, c, d) / 100, pe = acuerdoAzar(a, b, c, d) / 100; return pe >= 1 ? 1 : (po - pe) / (1 - pe); };
const nivelKappa = k => k < 0 ? 'pobre' : k <= 0.2 ? 'leve' : k <= 0.4 ? 'aceptable' : k <= 0.6 ? 'moderado' : k <= 0.8 ? 'sustancial' : 'casi perfecto';   // Landis y Koch (1977)

/* ── 3. Estadística de los datos experimentales: error estándar, IC, CV y valores atípicos ── */
const semDe = (sd, n) => sd / Math.sqrt(n);
const cvPct = (sd, m) => m ? sd / Math.abs(m) * 100 : NaN;
const ic95 = (m, sd, n) => { const h = tCrit(n - 1) * semDe(sd, n); return {lo: m - h, hi: m + h, h}; };
const vallasTukey = (q1, q3) => ({lo: q1 - 1.5 * (q3 - q1), hi: q3 + 1.5 * (q3 - q1)});
const nParaSem = (sd, semObj) => Math.ceil((sd / semObj) ** 2 - 1e-9);
const simulaMuestra = (seed, n, mu, sd, atipico = false) => { const r = prng(seed), a = []; for (let i = 0; i < n; i++) a.push(mu + normal(r) * sd); if (atipico) a.push(mu + 5 * sd); return a; };
const atipicos = a => { const v = vallasTukey(cuantil(a, 0.25), cuantil(a, 0.75)); return a.filter(x => x < v.lo || x > v.hi); };

/* ── 4. Calibración y diluciones: concentración desconocida, LOD, LOQ y C1·V1 = C2·V2 ── */
const concDesdeSenal = (y, b, S) => (y - b) / S;
const lodDe = (sigma, S) => 3.3 * sigma / S;
const loqDe = (sigma, S) => 10 * sigma / S;
const pendiente2 = (x1, y1, x2, y2) => (y2 - y1) / (x2 - x1);
const dilV1 = (c1, c2, v2) => c2 * v2 / c1;                                                // volumen de la solución madre para preparar v2 a c2
const factorDil = (c1, c2) => c1 / c2;
const STD_CALIB = [0, 1, 2, 4, 6, 8];
const simulaCalib = (seed, S, b, sigma) => { const r = prng(seed); return STD_CALIB.map(c => ({c, y: b + S * c + normal(r) * sigma})); };

/* ── 5. Escritura de la memoria: reparto de palabras, páginas y legibilidad ── */
const REPARTO_MEM = [['intro', 15], ['metodos', 20], ['resultados', 30], ['discusion', 25], ['concl', 10]];   // propuesta docente, parte de las palabras del cuerpo
const palSeccion = (total, pct) => total * pct / 100;
const paginasDe = (pal, wpp) => Math.ceil(pal / wpp - 1e-9);
const fleschFacil = (palFrase, silPal) => 206.835 - 1.015 * palFrase - 84.6 * silPal;      // Flesch (1948), inglés
const recortePct = (actual, limite) => actual > limite ? (actual - limite) / actual * 100 : 0;
const palDia = (pal, dias) => pal / dias;
const nivelFlesch = f => f >= 90 ? 'muy facil' : f >= 70 ? 'facil' : f >= 60 ? 'estandar' : f >= 50 ? 'algo dificil' : f >= 30 ? 'dificil' : 'muy dificil';

/* ── 6. Defensa: tiempo de la exposición (10 min), discusión (5 min) y probabilidad de pasarse ── */
const T_EXPO = 10, T_DISC = 5;
const diapositivas = (min, segDia) => min * 60 / segDia;
const preguntasCaben = (min, segResp) => Math.floor(min * 60 / segResp + 1e-9);
const zLimite = (mu, sd, lim) => (lim - mu) / sd;
const probPasarse = (mu, sd, lim) => sd > 0 ? (1 - normCdf((lim - mu) / sd)) * 100 : (mu > lim ? 100 : 0);
const PESOS_NOTA = {mem: 0.3, exp: 0.5, resp: 0.2};                                           // criterios de la ficha: 30 % memoria, 50 % exposición, 20 % respuestas
const notaFinal = (mem, exp, resp) => PESOS_NOTA.mem * mem + PESOS_NOTA.exp * exp + PESOS_NOTA.resp * resp;
const palabrasMax = (min, ritmo) => Math.floor(min * ritmo);

/* ── 12. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 13. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 14. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 15. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }


if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, lgamma, gammp, erf, normCdf, normInv, betai, tCdf, pT2, tInv, tCrit, chi2Cdf, suma, media, varianza, dt, cuantil, mediana, iqr, resumen, normal,
  regresion, inhibicion, hill, hillInv, ic50Interp, viabHill, concsLog,
  ECTS_TFM, HORAS_ECTS, semanasNec, hSemNec, TAREAS, calendario, plazoProyecto, holguraLit, esCriticaLit,
  prisma, acuerdoObs, acuerdoAzar, kappa, nivelKappa,
  semDe, cvPct, ic95, vallasTukey, nParaSem, simulaMuestra, atipicos,
  concDesdeSenal, lodDe, loqDe, pendiente2, dilV1, factorDil, STD_CALIB, simulaCalib,
  REPARTO_MEM, palSeccion, paginasDe, fleschFacil, recortePct, palDia, nivelFlesch,
  T_EXPO, T_DISC, diapositivas, preguntasCaben, zLimite, probPasarse, PESOS_NOTA, notaFinal, palabrasMax,
  nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
