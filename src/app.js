/* ══ umh8716 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Seis laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8716?', 'Seis laboratorios interactivos de apoyo al Trabajo Fin de Máster (UMH 8716): planificación, revisión bibliográfica, estadística de los datos, calibración, escritura de la memoria y defensa. Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos de los laboratorios son simulados y los modelos son simplificaciones docentes: sirven para razonar y practicar el cálculo, no para sustituir el trabajo de investigación, la memoria, la defensa ni la valoración de tu tutor o del comité. Cada simulador numérico ofrece el código en R equivalente (R es gratuito). Las fórmulas y los umbrales (ruta crítica, kappa de Cohen con las bandas de Landis y Koch, vallas de Tukey, LOD = 3,3σ/S, LOQ = 10σ/S, índice de Flesch, pesos 30/50/20 de la ficha y el 5 como referencia de aprobado) son referencias docentes: no sustituyen la validación de un método analítico, el protocolo de un estudio, la normativa de la universidad ni el criterio de tu tutor.'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s && /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;   // no convierte τ, µ… en mayúsculas griegas
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? (reto.data && reto.data.anio ? String(reto.ok) : fmtN(reto.ok) + ' ' + ud(reto.unidad)).trim() : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(ud(reto.unidad))}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8716 en la asignatura «Trabajo Fin de Máster» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos de los ejemplos (calendarios, estudios, muestras, calibraciones, memorias) son simulados y los modelos son simplificaciones docentes; no los presentes como datos reales. Las fórmulas y los umbrales son referencias docentes, no sustituyen la validación de un método ni el protocolo de un estudio. No escribas la memoria ni la defensa del estudiante, no interpretes sus resultados experimentales ni opines sobre la calidad de su trabajo real: remítelo a su tutor.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8716. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
/* unidades con «día» o «dosis»: se traducen al pintar (las demás son símbolos internacionales) */
/* en mayúsculas, «µ» se convertiría en «Μ» (mu griega mayúscula, que se lee como M): se deja en minúscula */
const mu = x => esc(x).replace(/µ/g, '<span class="mu">µ</span>');
/* techo «redondo» para que las cuatro divisiones del eje y caigan en números limpios */
const nice4 = m => { const e = 10 ** Math.floor(Math.log10(m / 4)); for (const f of [1, 2, 2.5, 5, 10]) if (f * e * 4 >= m) return f * e * 4; return m; };
const UNID = {meses: {en: 'months', pt: 'meses'}, 'años': {en: 'years', pt: 'anos'}, semanas: {en: 'weeks', pt: 'semanas'}, horas: {en: 'hours', pt: 'horas'}, 'días': {en: 'days', pt: 'dias'}, palabras: {en: 'words', pt: 'palavras'}, puntos: {en: 'points', pt: 'pontos'}, minutos: {en: 'minutes', pt: 'minutos'}, segundos: {en: 'seconds', pt: 'segundos'}};
function ud(u) { if (LANG !== 'es' && UNID[u]) return UNID[u][LANG]; return LANG === 'es' ? u : String(u).replace(/\/día/g, LANG === 'pt' ? '/dia' : '/day').replace('% de la dosis', LANG === 'pt' ? '% da dose' : '% of the dose'); }
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${mu(k)}</small><b>${ud(v)}</b></div>`).join('')}</div>`;
const fv = (v, u) => u === '#' ? String(v) : fmtN(v) + (u ? ' ' + ud(u) : '');
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fv(v, unidad)}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fv(v, u); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

const ci5 = v => fmtN(redondea(v / 1e5, 2)) + '·10⁵';
const pts2 = (a, x, y, col, r = 4) => a.map(p => `<circle cx="${r1(x(p[0]))}" cy="${r1(y(p[1]))}" r="${r}" fill="${col}"/>`).join('');

/* valores con tres cifras significativas y tabla sencilla (se repiten en varios simuladores) */
const p3 = v => fmtN(+Number(v).toPrecision(3));
const tabla = (cab, filas) => `<div class="fa-tw"><table><thead><tr>${cab.map(c => `<th>${mu(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leyenda = items => `<p class="fa-leyenda">${items.map(([c, txt]) => `<span><i style="background:${c}"></i>${esc(txt)}</span>`).join('')}</p>`;
const lx = v => Math.log10(v);
const pn = ok => ok ? t('positivo') : t('negativo');

/* marcas enteras del eje x (como mucho unas 6) y gráfico de barras sencillo (se repiten en varios simuladores) */
const ticksEnt = (n, max = 6) => { const s = Math.max(1, Math.ceil(n / max)); return Array.from({length: Math.floor(n / s) + 1}, (_, i) => i * s); };
function barrasSVG(items, {W = 600, H = 240, ymax = 100, yfmt = v => fmtN(redondea(v, 1)), titulo = '', ylab = '', ny = 4, cursiva = false} = {}) {
  const L0 = 46, R0 = 10, T0 = 20, B0 = 44, y = esc1(0, ymax, H - B0, T0), w = (W - L0 - R0) / items.length;
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ymax * i / ny; o += `<line x1="${L0}" y1="${r1(y(v))}" x2="${W - R0}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L0 - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt(v))}</text>`; }
  if (ylab) o += `<text x="${L0}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  items.forEach((it, i) => { const x0 = L0 + i * w + w * 0.18, bw = w * 0.64, v = clamp(it.v, 0, ymax);
    o += `<rect x="${r1(x0)}" y="${r1(y(v))}" width="${r1(bw)}" height="${r1(H - B0 - y(v))}" fill="${it.col || CL.azul}" rx="3"/>`
      + `<text x="${r1(x0 + bw / 2)}" y="${r1(y(v)) - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${CL.navy}">${esc(it.txt !== undefined ? it.txt : yfmt(it.v))}</text>`
      + `<text x="${r1(x0 + bw / 2)}" y="${H - B0 + 15}" font-size="10.5" text-anchor="middle" fill="${CL.gris}"${cursiva ? ' font-style="italic"' : ''}>${esc(it.lab)}</text>`; });
  return o + `<line x1="${L0}" y1="${H - B0}" x2="${W - R0}" y2="${H - B0}" stroke="${CL.gris}"/></svg>`;
}

/* 1 · planificar: horas, semanas y ruta crítica */
SIM.plan = {pinta(box) {
  const Sm = lab('plan').sim; const D = {lit: 6, prot: 3, exp: 12, anal: 4, mem: 6, def: 2, hsem: 25};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('calendar')} ${esc(t('Duración de cada tarea'))}</h3>
    <div class="fa-ctl">${sl('plan', 'lit', Sm.lit, 1, 30, 1, t('Búsqueda bibliográfica'), 'semanas')}${sl('plan', 'prot', Sm.prot, 1, 10, 1, t('Protocolo y permisos'), 'semanas')}${sl('plan', 'exp', Sm.exp, 2, 30, 1, t('Experimentos'), 'semanas')}${sl('plan', 'anal', Sm.anal, 1, 12, 1, t('Análisis de datos'), 'semanas')}${sl('plan', 'mem', Sm.mem, 1, 12, 1, t('Escritura de la memoria'), 'semanas')}${sl('plan', 'def', Sm.def, 1, 6, 1, t('Preparación de la defensa'), 'semanas')}${sl('plan', 'hsem', Sm.hsem, 5, 40, 1, t('Horas de trabajo por semana'), 'horas')}</div>
    <div id="plOut"></div>`;
  const calc = () => {
    ['lit', 'prot', 'exp', 'anal', 'mem', 'def'].forEach(k => salida('plan', k, Sm[k], 'semanas')); salida('plan', 'hsem', Sm.hsem, 'horas');
    const d = {lit: Sm.lit, prot: Sm.prot, exp: Sm.exp, anal: Sm.anal, mem: Sm.mem, def: Sm.def}, c = calendario(d), tot = c.total, hol = holguraLit(d), litCrit = hol <= 0;
    const holRama = c.fin.lit - c.fin.anal;                                    // si es positiva, la búsqueda es la rama larga y protocolo-experimentos-análisis tienen holgura
    const nombres = {lit: t('Bibliografía'), prot: t('Protocolo'), exp: t('Experimentos'), anal: t('Análisis'), mem: t('Memoria'), def: t('Defensa')};
    const hi = Math.max(5, Math.ceil(tot / 5) * 5), W = 560, Lm = 96, Rm = 14, Tm = 14, fila = 28, H = Tm + 6 * fila + 40, x = esc1(0, hi, Lm, W - Rm);
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Calendario de las tareas del proyecto'))}"><title>${esc(t('Calendario de las tareas del proyecto'))}</title>`;
    TAREAS.forEach((k, i) => {
      const crit = k === 'lit' ? litCrit : (k === 'prot' || k === 'exp' || k === 'anal') ? holRama <= 0 : true, yy = Tm + i * fila;
      g += `<text x="${Lm - 8}" y="${yy + 17}" font-size="11.5" text-anchor="end" fill="${CL.navy}">${esc(nombres[k])}</text><rect x="${r1(x(c.ini[k]))}" y="${yy + 3}" width="${r1(Math.max(2, x(c.fin[k]) - x(c.ini[k])))}" height="20" rx="3" fill="${crit ? CL.rojo : CL.peri}"/>`
        + `<text x="${r1(x(c.fin[k]) + 4)}" y="${yy + 17}" font-size="11" fill="${CL.gris}">${esc(fmtN(Sm[k]))}</text>`;
    });
    g += ejeSVG(x, 0, hi, Tm + 6 * fila + 6, hi / 5, 0) + `<text x="${(Lm + W - Rm) / 2}" y="${H - 4}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(t('Semanas desde el inicio'))}</text></svg>`;
    const necSem = semanasNec(750, Sm.hsem), horasNec = hSemNec(750, tot);
    $('plOut').innerHTML = g + leyenda([[CL.rojo, t('Ruta crítica: si se retrasa, se retrasa la entrega')], [CL.peri, t('Con holgura')]])
      + lectura([[t('Duración del proyecto'), fmtN(tot) + ' ' + ud('semanas')], [t('Holgura de la bibliografía'), fmtN(hol) + ' ' + ud('semanas')], [t('Semanas para 750 horas'), fmtN(redondea(necSem, 1)) + ' ' + ud('semanas')], [t('Horas por semana para 750 en ese plazo'), fmtN(redondea(horasNec, 1)) + ' ' + ud('horas')], [t('Tu plan alcanza las 750 horas'), necSem <= tot ? t('sí') : t('no')]])
      + `<p class="help">${esc(t('Los experimentos empiezan al acabar el protocolo, el análisis al acabar los experimentos, la memoria cuando están listos el análisis y la búsqueda bibliográfica, y la defensa al acabar la memoria. 30 ECTS × 25 horas = 750 horas. Calendario ficticio con fines docentes: el real lo acuerdas con tu tutor.'))}</p>`
      + bloqueR(`d <- c(lit = ${Sm.lit}, prot = ${Sm.prot}, exp = ${Sm.exp}, anal = ${Sm.anal}, mem = ${Sm.mem}, def = ${Sm.def})   # weeks\nfin_anal <- d["prot"] + d["exp"] + d["anal"]\ninicio_mem <- max(d["lit"], fin_anal)\ntotal <- inicio_mem + d["mem"] + d["def"]\nc(total = total, slack_lit = inicio_mem - d["lit"], weeks_for_750h = 750 / ${Sm.hsem})`);
  };
  enlaza('plan', box, calc); calc();
}};

/* 2 · revisión bibliográfica: embudo y kappa */
SIM.lit = {pinta(box) {
  const Sm = lab('lit').sim; const D = {n: 1000, dup: 20, ex1: 90, ex2: 60, a: 8, b: 6, c: 4, d: 82};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('search')} ${esc(t('Embudo de cribado'))}</h3>
    <div class="fa-ctl">${sl('lit', 'n', Sm.n, 200, 5000, 100, t('Registros recuperados'))}${sl('lit', 'dup', Sm.dup, 0, 50, 5, t('Duplicados eliminados'), '%')}${sl('lit', 'ex1', Sm.ex1, 50, 99, 1, t('Excluidos por título y resumen'), '%')}${sl('lit', 'ex2', Sm.ex2, 0, 95, 5, t('Excluidos tras leer el texto completo'), '%')}</div><div id="liOut1"></div>
    <h3 style="margin-top:18px">${ico('users')} ${esc(t('Acuerdo entre dos revisores'))}</h3>
    <div class="fa-ctl">${sl('lit', 'a', Sm.a, 0, 60, 1, t('Ambos incluyen'))}${sl('lit', 'b', Sm.b, 0, 40, 1, t('Solo el revisor A incluye'))}${sl('lit', 'c', Sm.c, 0, 40, 1, t('Solo el revisor B incluye'))}${sl('lit', 'd', Sm.d, 0, 300, 1, t('Ambos excluyen'))}</div><div id="liOut2"></div>`;
  const calc = () => {
    ['n', 'dup', 'ex1', 'ex2', 'a', 'b', 'c', 'd'].forEach(k => salida('lit', k, Sm[k], ['dup', 'ex1', 'ex2'].includes(k) ? '%' : ''));
    const p = prisma(Sm.n, Sm.dup, Sm.ex1, Sm.ex2);
    $('liOut1').innerHTML = barrasSVG([{lab: t('Registros'), v: Sm.n, col: CL.peri, txt: fmtN(redondea(Sm.n, 0))}, {lab: t('Sin duplicados'), v: p.sinDup, col: CL.azul, txt: fmtN(redondea(p.sinDup, 0))}, {lab: t('Texto completo'), v: p.cribados, col: CL.vio, txt: fmtN(redondea(p.cribados, 0))}, {lab: t('Incluidos'), v: p.incl, col: CL.verde, txt: fmtN(redondea(p.incl, 1))}], {W: 560, H: 220, ymax: nice4(Sm.n), yfmt: v => fmtN(redondea(v, 0)), ylab: t('Artículos'), titulo: t('Embudo de cribado de la revisión'), ny: 4})
      + lectura([[t('Sin duplicados'), fmtN(redondea(p.sinDup, 0))], [t('Pasan a texto completo'), fmtN(redondea(p.cribados, 0))], [t('Estudios incluidos'), fmtN(redondea(p.incl, 1))], [t('Incluidos sobre lo recuperado'), fmtN(redondea(p.incl / Sm.n * 100, 2)) + ' %']])
      + `<p class="help">${esc(t('Cada paso se aplica sobre lo que queda del anterior, y las cifras de cada paso se anotan en el diagrama de flujo de PRISMA. Las cifras son ilustrativas: dependen de la pregunta, las bases de datos y los criterios de tu revisión.'))}</p>`
      + bloqueR(`n <- ${Sm.n}; dup <- ${Sm.dup}; ex1 <- ${Sm.ex1}; ex2 <- ${Sm.ex2}\nsin_dup <- n * (1 - dup / 100)\ntexto_completo <- sin_dup * (1 - ex1 / 100)\nincluidos <- texto_completo * (1 - ex2 / 100)\nc(sin_dup, texto_completo, incluidos)`);
    const N = Sm.a + Sm.b + Sm.c + Sm.d, po = N ? acuerdoObs(Sm.a, Sm.b, Sm.c, Sm.d) : 0, pe = N ? acuerdoAzar(Sm.a, Sm.b, Sm.c, Sm.d) : 0, k = N ? kappa(Sm.a, Sm.b, Sm.c, Sm.d) : 0;
    const NIV = {'pobre': t('pobre'), 'leve': t('leve'), 'aceptable': t('aceptable'), 'moderado': t('moderado'), 'sustancial': t('sustancial'), 'casi perfecto': t('casi perfecto')};
    $('liOut2').innerHTML = tabla(['', t('B incluye'), t('B excluye')], [[`<b>${esc(t('A incluye'))}</b>`, fmtN(Sm.a), fmtN(Sm.b)], [`<b>${esc(t('A excluye'))}</b>`, fmtN(Sm.c), fmtN(Sm.d)]])
      + barrasSVG([{lab: t('Acuerdo observado'), v: po, col: CL.azul, txt: fmtN(redondea(po, 1)) + ' %'}, {lab: t('Esperado por azar'), v: pe, col: CL.peri, txt: fmtN(redondea(pe, 1)) + ' %'}, {lab: 'κ × 100', v: Math.max(0, k * 100), col: CL.vio, txt: fmtN(redondea(k, 2))}], {W: 560, H: 220, ymax: 100, yfmt: v => fmtN(redondea(v, 0)), ylab: '%', titulo: t('Acuerdo observado, esperado por azar y kappa'), ny: 4})
      + lectura([[t('Total de artículos'), fmtN(N)], [t('Acuerdo observado'), fmtN(redondea(po, 1)) + ' %'], [t('Acuerdo esperado por azar'), fmtN(redondea(pe, 1)) + ' %'], [t('Kappa de Cohen'), N ? fmtN(redondea(k, 3)) : '—'], [t('Interpretación (Landis y Koch)'), N ? NIV[nivelKappa(k)] : '—']])
      + `<p class="help">${esc(t('Kappa = (acuerdo observado − esperado) / (1 − esperado). Si casi todo se excluye, el azar ya produce mucho acuerdo y kappa baja aunque el acuerdo observado sea alto. Las bandas de interpretación son orientativas. Datos simulados.'))}</p>`
      + bloqueR(`tab <- matrix(c(${Sm.a}, ${Sm.c}, ${Sm.b}, ${Sm.d}), 2, 2)   # rows: reviewer A include/exclude\nN <- sum(tab); po <- sum(diag(tab)) / N\npe <- sum(rowSums(tab) * colSums(tab)) / N^2\n(po - pe) / (1 - pe)               # Cohen's kappa`);
  };
  enlaza('lit', box, calc); calc();
}};

/* 3 · estadística de los datos experimentales */
SIM.estad = {pinta(box) {
  const Sm = lab('estad').sim; const D = {seed: 1, mu: 50, sd: 6, n: 8, atip: 0, semObj: 2};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('Una muestra simulada'))}</h3>
    <div class="fa-ctl">${sl('estad', 'mu', Sm.mu, 20, 100, 5, t('Media verdadera'))}${sl('estad', 'sd', Sm.sd, 1, 20, 1, t('Desviación típica'))}${sl('estad', 'n', Sm.n, 3, 40, 1, t('Réplicas'))}${sl('estad', 'semObj', Sm.semObj, 0.5, 5, 0.5, t('Error estándar objetivo'))}</div>
    <p class="help"><b>${esc(t('Añadir un valor atípico'))}</b></p>${segB('atip', [[0, t('No')], [1, t('Sí')]], Sm.atip)}
    ${nuevoBtn('estad', t('Otra muestra'))}<div id="esOut"></div>`;
  const calc = () => {
    salida('estad', 'mu', Sm.mu); salida('estad', 'sd', Sm.sd); salida('estad', 'n', Sm.n); salida('estad', 'semObj', Sm.semObj);
    const v = simulaMuestra(Sm.seed * 7 + 1, Sm.n, Sm.mu, Sm.sd, Sm.atip === 1), m = media(v), s = dt(v), q1 = cuantil(v, 0.25), q3 = cuantil(v, 0.75), vl = vallasTukey(q1, q3), at = atipicos(v), ic = ic95(m, s, v.length), se = semDe(s, v.length);
    const lo = Math.floor(Sm.mu - 4 * Sm.sd), hi = Math.ceil(Sm.mu + 7 * Sm.sd), nobj = nParaSem(Sm.sd, Sm.semObj);
    const h = histSVG(v, {lo, hi, bins: 14, lines: [{v: m, col: CL.azul, txt: t('Media')}, {v: vl.lo, col: CL.rojo, txt: t('Valla inferior')}, {v: vl.hi, col: CL.rojo, txt: t('Valla superior')}], titulo: t('Distribución de la muestra con las vallas de Tukey'), col: CL.peri});
    const xmax = Math.max(40, Sm.n + 4), g = grafSVG({W: 560, H: 230, xlo: 2, xhi: xmax, ylo: 0, yhi: nice4(Sm.sd / Math.sqrt(2)), ny: 4, nx: 6, xlab: t('Número de réplicas'), ylab: t('Error estándar de la media'), yfmt: v => fmtN(redondea(v, 1)), xfmt: v => fmtN(redondea(v, 0))}, (x, y) =>
      camino(n => Sm.sd / Math.sqrt(n), 2, xmax, x, y, CL.azul, {n: 140}) + `<circle cx="${r1(x(Sm.n))}" cy="${r1(y(Sm.sd / Math.sqrt(Sm.n)))}" r="6" fill="${CL.vio}"/>` + `<line x1="${r1(x(2))}" y1="${r1(y(Sm.semObj))}" x2="${r1(x(xmax))}" y2="${r1(y(Sm.semObj))}" stroke="${CL.verde}" stroke-dasharray="5 3" stroke-width="1.6"/>`);
    $('esOut').innerHTML = h + lectura([[t('Media de la muestra'), fmtN(redondea(m, 2))], [t('Desviación típica'), fmtN(redondea(s, 2))], [t('Error estándar'), fmtN(redondea(se, 2))], [t('Coeficiente de variación'), fmtN(redondea(cvPct(s, m), 1)) + ' %'], [t('IC del 95 % de la media'), fmtN(redondea(ic.lo, 1)) + ' – ' + fmtN(redondea(ic.hi, 1))], [t('Valores atípicos (Tukey)'), fmtN(at.length)]])
      + `<p class="help">${esc(t('La desviación típica describe cuánto varían los datos; el error estándar describe la precisión de la media y baja con la raíz de n. Un valor es atípico si queda fuera de Q1 − 1,5·IQR y Q3 + 1,5·IQR, pero que sea atípico no autoriza a borrarlo: hay que averiguar por qué. Muestras simuladas.'))}</p>`
      + g + leyenda([[CL.azul, t('Error estándar con n réplicas')], [CL.verde, t('Error objetivo')]])
      + lectura([[t('Error estándar actual'), fmtN(redondea(Sm.sd / Math.sqrt(Sm.n), 2))], [t('Réplicas para el error objetivo'), fmtN(nobj)]])
      + bloqueR(`set.seed(${Sm.seed}); x <- rnorm(${Sm.n}, mean = ${Sm.mu}, sd = ${Sm.sd})${Sm.atip === 1 ? ' ; x <- c(x, ' + Sm.mu + ' + 5 * ' + Sm.sd + ')' : ''}\nsem <- sd(x) / sqrt(length(x))\nc(mean = mean(x), sd = sd(x), sem = sem, cv = sd(x) / mean(x) * 100)\nt.test(x)$conf.int                 # 95 % CI of the mean\nboxplot.stats(x)$out               # outliers (Tukey fences)\nceiling((${Sm.sd} / ${Sm.semObj})^2)   # replicates needed for the target error`);
  };
  enlaza('estad', box, calc); $('b-estad').onclick = () => { Sm.seed++; experimento('estad'); SIM.estad.pinta(box); }; calc();
}};

/* 4 · calibración, LOD, LOQ y diluciones */
SIM.calib = {pinta(box) {
  const Sm = lab('calib').sim; const D = {seed: 1, S: 100, b: 50, sg: 5, y: 450, c1: 500, c2: 50, v2: 50};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('flask')} ${esc(t('Recta de calibración'))}</h3>
    <div class="fa-ctl">${sl('calib', 'S', Sm.S, 20, 200, 10, t('Pendiente verdadera (señal por µg/mL)'))}${sl('calib', 'b', Sm.b, 0, 100, 10, t('Ordenada verdadera (señal del blanco)'))}${sl('calib', 'sg', Sm.sg, 1, 15, 1, t('Ruido de la señal'))}${sl('calib', 'y', Sm.y, 0, 1000, 10, t('Señal de la muestra desconocida'))}</div>
    ${nuevoBtn('calib', t('Otros patrones'))}<div id="caOut"></div>
    <h3 style="margin-top:18px">${ico('sliders')} ${esc(t('Dilución'))}</h3>
    <div class="fa-ctl">${sl('calib', 'c1', Sm.c1, 100, 1000, 100, t('Disolución madre'), 'µg/mL')}${sl('calib', 'c2', Sm.c2, 10, 100, 10, t('Concentración que quieres'), 'µg/mL')}${sl('calib', 'v2', Sm.v2, 10, 100, 10, t('Volumen que quieres preparar'), 'mL')}</div><div id="caOut2"></div>`;
  const calc = () => {
    salida('calib', 'S', Sm.S); salida('calib', 'b', Sm.b); salida('calib', 'sg', Sm.sg); salida('calib', 'y', Sm.y); salida('calib', 'c1', Sm.c1, 'µg/mL'); salida('calib', 'c2', Sm.c2, 'µg/mL'); salida('calib', 'v2', Sm.v2, 'mL');
    const pts = simulaCalib(Sm.seed * 11 + 3, Sm.S, Sm.b, Sm.sg), q = regresion(pts.map(p => p.c), pts.map(p => p.y)), x0 = concDesdeSenal(Sm.y, q.a, q.b), dentro = x0 >= 0 && x0 <= 8, lod = lodDe(q.s, q.b), loq = loqDe(q.s, q.b);
    const ymax = nice4(Math.max(...pts.map(p => p.y), Sm.y, 10) * 1.08);
    const g = grafSVG({W: 560, H: 260, xlo: 0, xhi: 8, ylo: 0, yhi: ymax, ny: 4, nx: 8, xlab: t('Concentración (µg/mL)'), ylab: t('Señal'), yfmt: v => fmtN(redondea(v, 0)), xfmt: v => fmtN(v)}, (x, y) =>
      camino(c => q.a + q.b * c, 0, 8, x, y, CL.azul, {n: 40, ylim: [0, ymax]}) + pts2(pts.map(p => [p.c, p.y]), x, y, CL.vio, 5)
      + `<line x1="${r1(x(0))}" y1="${r1(y(Sm.y))}" x2="${r1(x(8))}" y2="${r1(y(Sm.y))}" stroke="${CL.verde}" stroke-dasharray="5 3" stroke-width="1.6"/>`
      + (dentro ? `<line x1="${r1(x(x0))}" y1="${r1(y(Sm.y))}" x2="${r1(x(x0))}" y2="${r1(y(0))}" stroke="${CL.verde}" stroke-dasharray="5 3" stroke-width="1.6"/><circle cx="${r1(x(x0))}" cy="${r1(y(Sm.y))}" r="6" fill="${CL.verde}"/>` + tx(x(x0) + 8, y(Sm.y) + 18, fmtN(redondea(x0, 2)) + ' µg/mL', CL.verde) : ''));
    $('caOut').innerHTML = g + leyenda([[CL.vio, t('Patrones medidos')], [CL.azul, t('Recta ajustada')], [CL.verde, t('Muestra desconocida')]])
      + lectura([[t('Pendiente ajustada'), fmtN(redondea(q.b, 1))], [t('Ordenada ajustada'), fmtN(redondea(q.a, 1))], ['R²', fmtN(redondea(q.r2, 4))], [t('Concentración de la muestra'), fmtN(redondea(x0, 2)) + ' µg/mL'], [t('Límite de detección (LOD)'), fmtN(redondea(lod, 2)) + ' µg/mL'], [t('Límite de cuantificación (LOQ)'), fmtN(redondea(loq, 2)) + ' µg/mL']])
      + (dentro ? '' : `<p class="help"><b>${esc(t('La señal de la muestra queda fuera del intervalo de los patrones (0 a 8 µg/mL): diluye la muestra y vuelve a medir, en vez de extrapolar.'))}</b></p>`)
      + `<p class="help">${esc(t('La concentración se lee despejando de la recta: x = (señal − ordenada) / pendiente. LOD = 3,3·σ/S y LOQ = 10·σ/S, con σ la desviación residual de la recta y S su pendiente. Son criterios docentes: la validación de un método real sigue las normas de tu laboratorio. Patrones simulados.'))}</p>`
      + bloqueR(`conc <- c(${STD_CALIB.join(', ')}); senal <- ${vecR(pts.map(p => p.y), 1)}\najuste <- lm(senal ~ conc); S <- coef(ajuste)[2]; sigma <- summary(ajuste)$sigma\n(${Sm.y} - coef(ajuste)[1]) / S      # concentration of the sample\nc(LOD = 3.3 * sigma / S, LOQ = 10 * sigma / S)`);
    const v1 = dilV1(Sm.c1, Sm.c2, Sm.v2), fd = factorDil(Sm.c1, Sm.c2);
    $('caOut2').innerHTML = lectura([[t('Volumen de la madre'), fmtN(redondea(v1, 2)) + ' mL'], [t('Volumen de disolvente'), fmtN(redondea(Sm.v2 - v1, 2)) + ' mL'], [t('Factor de dilución'), '1:' + fmtN(redondea(fd, 1))]])
      + `<p class="help">${esc(t('C1·V1 = C2·V2: se conserva la cantidad de sustancia. Completa con disolvente hasta el volumen final. Comprueba siempre el cálculo con tu tutor o tu protocolo antes de preparar nada en el laboratorio.'))}</p>`
      + bloqueR(`c1 <- ${Sm.c1}; c2 <- ${Sm.c2}; v2 <- ${Sm.v2}      # ug/mL, ug/mL, mL\nv1 <- c2 * v2 / c1               # mL of stock\nc(stock = v1, solvent = v2 - v1)`);
  };
  enlaza('calib', box, calc); $('b-calib').onclick = () => { Sm.seed++; experimento('calib'); SIM.calib.pinta(box); }; calc();
}};

/* 5 · escribir la memoria */
SIM.escrib = {pinta(box) {
  const Sm = lab('escrib').sim; const D = {tot: 10000, wpp: 300, intro: 15, metodos: 20, result: 30, discu: 25, pf: 18, sp: 1.5, lim: 12000, dias: 40, hecho: 2000};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('doc')} ${esc(t('Reparto de la memoria'))}</h3>
    <div class="fa-ctl">${sl('escrib', 'tot', Sm.tot, 4000, 20000, 500, t('Palabras totales de la memoria'))}${sl('escrib', 'wpp', Sm.wpp, 250, 450, 50, t('Palabras por página'))}${sl('escrib', 'intro', Sm.intro, 5, 40, 5, t('Introducción'), '%')}${sl('escrib', 'metodos', Sm.metodos, 5, 40, 5, t('Métodos'), '%')}${sl('escrib', 'result', Sm.result, 5, 50, 5, t('Resultados'), '%')}${sl('escrib', 'discu', Sm.discu, 5, 50, 5, t('Discusión'), '%')}</div>
    <div id="esc1"></div>
    <h3 style="margin-top:18px">${ico('target')} ${esc(t('Legibilidad y ritmo de escritura'))}</h3>
    <div class="fa-ctl">${sl('escrib', 'pf', Sm.pf, 8, 40, 1, t('Palabras por frase'))}${sl('escrib', 'sp', Sm.sp, 1.2, 2.2, 0.05, t('Sílabas por palabra'))}${sl('escrib', 'lim', Sm.lim, 6000, 20000, 500, t('Límite de palabras'))}${sl('escrib', 'hecho', Sm.hecho, 0, 20000, 500, t('Palabras ya escritas'))}${sl('escrib', 'dias', Sm.dias, 5, 120, 5, t('Días que te quedan'), 'días')}</div><div id="esc2"></div>`;
  const calc = () => {
    ['tot', 'wpp', 'pf', 'lim', 'hecho'].forEach(k => salida('escrib', k, Sm[k])); salida('escrib', 'sp', Sm.sp); salida('escrib', 'dias', Sm.dias, 'días'); ['intro', 'metodos', 'result', 'discu'].forEach(k => salida('escrib', k, Sm[k], '%'));
    const pct = [Sm.intro, Sm.metodos, Sm.result, Sm.discu], concl = 100 - pct.reduce((a, b) => a + b, 0), nm = [t('Introducción'), t('Métodos'), t('Resultados'), t('Discusión'), t('Conclusiones')], cs = [CL.peri, CL.azul, CL.vio, CL.verde, CL.naranja], todos = [...pct, concl];
    const items = todos.map((p, i) => ({lab: nm[i], v: Math.max(0, palSeccion(Sm.tot, p)), col: cs[i], txt: fmtN(redondea(palSeccion(Sm.tot, Math.max(0, p)), 0))}));
    $('esc1').innerHTML = barrasSVG(items, {W: 560, H: 230, ymax: nice4(Math.max(...items.map(i => i.v), 400)), yfmt: v => fmtN(redondea(v, 0)), ylab: t('Palabras'), titulo: t('Palabras de cada sección'), ny: 4})
      + (concl < 0 ? `<p class="help"><b>${esc(t('Los porcentajes superan el 100 %: baja alguna sección.'))}</b></p>` : '')
      + lectura([[t('Conclusiones (lo que queda)'), fmtN(concl) + ' %'], [t('Páginas de la memoria'), fmtN(paginasDe(Sm.tot, Sm.wpp))], [t('Páginas de la sección más larga'), fmtN(paginasDe(Math.max(...todos.map(p => palSeccion(Sm.tot, Math.max(0, p)))), Sm.wpp))]])
      + `<p class="help">${esc(t('El reparto (15 % introducción, 20 % métodos, 30 % resultados, 25 % discusión, 10 % conclusiones) es una propuesta docente de partida, no una norma: tu tutor y la normativa del máster mandan. Los límites de extensión reales los marca la normativa de tu titulación.'))}</p>`
      + bloqueR(`total <- ${Sm.tot}; peso <- c(intro = ${Sm.intro}, metodos = ${Sm.metodos}, resultados = ${Sm.result}, discusion = ${Sm.discu})\npeso <- c(peso, conclusiones = 100 - sum(peso))\npalabras <- total * peso / 100\nceiling(palabras / ${Sm.wpp})      # pages per section`);
    const fl = fleschFacil(Sm.pf, Sm.sp), NIV = {'muy facil': t('muy fácil'), 'facil': t('fácil'), 'estandar': t('estándar'), 'algo dificil': t('algo difícil'), 'dificil': t('difícil'), 'muy dificil': t('muy difícil')}, rec = recortePct(Sm.tot, Sm.lim), faltan = Math.max(0, Sm.tot - Sm.hecho);
    $('esc2').innerHTML = lectura([[t('Índice de Flesch'), fmtN(redondea(fl, 1))], [t('Nivel de lectura'), NIV[nivelFlesch(fl)]], [t('Recorte necesario para el límite'), fmtN(redondea(rec, 1)) + ' %'], [t('Palabras que faltan'), fmtN(redondea(faltan, 0))], [t('Palabras al día'), fmtN(redondea(palDia(faltan, Sm.dias), 1))]])
      + `<p class="help">${esc(t('Flesch = 206,835 − 1,015·(palabras por frase) − 84,6·(sílabas por palabra): frases y palabras más cortas suben el índice. Es una fórmula para el inglés: en español o portugués es solo orientativa, y un texto científico claro no siempre tiene un índice alto. La calidad de la escritura y de la interpretación la valora tu tutor, no el código.'))}</p>`
      + bloqueR(`pf <- ${Sm.pf}; sp <- ${Sm.sp}\nflesch <- 206.835 - 1.015 * pf - 84.6 * sp\nc(flesch = flesch, cut_pct = max(0, (${Sm.tot} - ${Sm.lim}) / ${Sm.tot} * 100), words_per_day = ${faltan} / ${Sm.dias})`);
  };
  enlaza('escrib', box, calc); calc();
}};

/* 6 · defensa: tiempo, probabilidad de pasarse y nota final */
SIM.defensa = {pinta(box) {
  const Sm = lab('defensa').sim; const D = {mu: 9.5, sd: 0.8, diap: 12, resp: 75, nm: 7, ne: 7, nr: 7};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('play')} ${esc(t('Tiempo de la exposición'))}</h3>
    <div class="fa-ctl">${sl('defensa', 'mu', Sm.mu, 6, 14, 0.5, t('Duración media de tus ensayos'), 'minutos')}${sl('defensa', 'sd', Sm.sd, 0.2, 2, 0.1, t('Variabilidad entre ensayos (desviación típica)'), 'minutos')}${sl('defensa', 'diap', Sm.diap, 4, 30, 1, t('Diapositivas'))}${sl('defensa', 'resp', Sm.resp, 30, 180, 15, t('Duración de cada respuesta'), 'segundos')}</div><div id="deOut"></div>
    <h3 style="margin-top:18px">${ico('scale')} ${esc(t('Nota final con los pesos de la ficha'))}</h3>
    <div class="fa-ctl">${sl('defensa', 'nm', Sm.nm, 0, 10, 0.5, t('Nota de la memoria (30 %)'))}${sl('defensa', 'ne', Sm.ne, 0, 10, 0.5, t('Nota de la exposición (50 %)'))}${sl('defensa', 'nr', Sm.nr, 0, 10, 0.5, t('Nota de las respuestas (20 %)'))}</div><div id="deOut2"></div>`;
  const calc = () => {
    salida('defensa', 'mu', Sm.mu, 'minutos'); salida('defensa', 'sd', Sm.sd, 'minutos'); salida('defensa', 'diap', Sm.diap); salida('defensa', 'resp', Sm.resp, 'segundos'); salida('defensa', 'nm', Sm.nm); salida('defensa', 'ne', Sm.ne); salida('defensa', 'nr', Sm.nr);
    const pp = probPasarse(Sm.mu, Sm.sd, T_EXPO), z = zLimite(Sm.mu, Sm.sd, T_EXPO), lo = Sm.mu - 4 * Sm.sd, hi = Sm.mu + 4 * Sm.sd, pico = normPdf(Sm.mu, Sm.mu, Sm.sd);
    const g = grafSVG({W: 560, H: 230, xlo: 4, xhi: 16, ylo: 0, yhi: pico * 1.2, ny: 2, nx: 6, xlab: t('Duración de la exposición (minutos)'), ylab: '', yfmt: () => '', xfmt: v => fmtN(redondea(v, 0))}, (x, y) => {
      let area = `M${r1(x(Math.max(T_EXPO, 4)))},${r1(y(0))}`; for (let k = 0; k <= 60; k++) { const v = T_EXPO + (16 - T_EXPO) * k / 60; area += `L${r1(x(v))},${r1(y(normPdf(v, Sm.mu, Sm.sd)))}`; } area += `L${r1(x(16))},${r1(y(0))}Z`;
      return `<path d="${area}" fill="${CL.rojo}" opacity="0.28"/>` + camino(v => normPdf(v, Sm.mu, Sm.sd), 4, 16, x, y, CL.azul, {n: 160}) + `<line x1="${r1(x(T_EXPO))}" y1="${r1(y(0))}" x2="${r1(x(T_EXPO))}" y2="${r1(y(pico * 1.2))}" stroke="${CL.rojo}" stroke-width="2"/>` + tx(x(T_EXPO) + 6, y(pico * 1.1), t('Límite') + ' ' + fmtN(T_EXPO) + ' min', CL.rojo);
    });
    $('deOut').innerHTML = g + leyenda([[CL.azul, t('Duración posible de tu exposición')], [CL.rojo, t('Te pasas del límite')]])
      + lectura([[t('Probabilidad de pasarte'), fmtN(redondea(pp, 1)) + ' %'], [t('z del límite'), fmtN(redondea(z, 2))], [t('Segundos por diapositiva'), fmtN(redondea(T_EXPO * 60 / Sm.diap, 1))], [t('Preguntas que caben en 5 minutos'), fmtN(preguntasCaben(T_DISC, Sm.resp))]])
      + `<p class="help">${esc(t('Si tu media está justo en el límite de 10 minutos, te pasas aproximadamente la mitad de las veces, por pequeña que sea la variabilidad: ensaya para quedarte por debajo con margen. Modelo normal docente de la duración; la discusión con el comité dura 5 minutos.'))}</p>`
      + bloqueR(`mu <- ${Sm.mu}; sd <- ${Sm.sd}; limite <- ${T_EXPO}\n(1 - pnorm(limite, mu, sd)) * 100          # probability of going over (%)\n(limite - mu) / sd                          # z of the limit\nfloor(5 * 60 / ${Sm.resp})                   # complete questions in 5 minutes`);
    const nf = notaFinal(Sm.nm, Sm.ne, Sm.nr), tn = [{lab: t('Memoria (30 %)'), v: PESOS_NOTA.mem * Sm.nm, col: CL.peri, txt: fmtN(redondea(PESOS_NOTA.mem * Sm.nm, 2))}, {lab: t('Exposición (50 %)'), v: PESOS_NOTA.exp * Sm.ne, col: CL.vio, txt: fmtN(redondea(PESOS_NOTA.exp * Sm.ne, 2))}, {lab: t('Respuestas (20 %)'), v: PESOS_NOTA.resp * Sm.nr, col: CL.verde, txt: fmtN(redondea(PESOS_NOTA.resp * Sm.nr, 2))}];
    $('deOut2').innerHTML = barrasSVG(tn, {W: 560, H: 220, ymax: 5, yfmt: v => fmtN(redondea(v, 1)), ylab: t('Puntos de la nota final'), titulo: t('Aportación de cada criterio a la nota final'), ny: 5})
      + lectura([[t('Nota final'), fmtN(redondea(nf, 2))], [t('Referencia de aprobado'), nf >= 5 ? t('por encima de 5') : t('por debajo de 5')]])
      + `<p class="help">${esc(t('Pesos de la ficha: 30 % la presentación escrita de la memoria, 50 % la capacidad de exponer y 20 % la adecuación de las respuestas. El 5 como referencia de aprobado es una convención docente: la nota real la pone el comité de evaluación, no esta app.'))}</p>`
      + bloqueR(`notas <- c(memoria = ${Sm.nm}, exposicion = ${Sm.ne}, respuestas = ${Sm.nr}); pesos <- c(0.3, 0.5, 0.2)\nsum(notas * pesos)                          # final mark`);
  };
  enlaza('defensa', box, calc); calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8716_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8716_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8716_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8716_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8716: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8716_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8716-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8716_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {plan: [true, true, true, false, true], lit: [false, true, true, true, true, false], estad: [true, true, false, true, true, true], calib: [true, true, true, false, true, true], escrib: [false, true, true, true, true, true], defensa: [true, true, true, false, true, true]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.calib = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
