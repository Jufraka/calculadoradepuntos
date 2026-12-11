// Lógica pura del puntaje DS1: sin DOM, sin fechas del sistema. Se prueba con Vitest.
// Reglas: DS N° 1 (V. y U.) de 2011, versión 22-10-2026, arts. 65 y 68.

export const CORTE2 = {"Arica y Parinacota":310.45,"Tarapacá":191.55,"Antofagasta":244.57,"Atacama":296.83,"Coquimbo":316.78,"Valparaíso":240.75,"Metropolitana":430.50,"O'Higgins":355.75,"Maule":332.78,"Ñuble":289.35,"Biobío":527.99,"La Araucanía":348.02,"Los Ríos":360.86,"Los Lagos":332.60,"Aysén":285.68,"Magallanes":332.28};
export const CORTE3 = {"Valparaíso":252.98};
export const MINS = {1:30,2:40,3:80,4:200};
export const BASE = {1:50,2:70,3:120,4:200};
export const RSHLIM = {1:60,2:80};
export const SEMESTRES = [['Semestre más reciente',.75],['Semestre anterior',.5],['El anterior a ese',.25],['El más antiguo',.125]];

// Convierte a número positivo; todo lo demás cuenta como 0.
export const pos = v => { const x = typeof v === 'number' ? v : parseFloat(v); return isFinite(x) && x > 0 ? x : 0; };

export function ahorroPts(ufs, min, t) {
  if (ufs < min) return null;
  const e = Math.floor(ufs - min + 1e-9), k = t >= 3 ? .5 : 1, c = (a, b) => Math.max(0, Math.min(b, a));
  return k * (4 * c(e, 60) + 2 * c(e - 60, 50) + c(e - 110, 50)) + 0.05 * Math.max(0, e - 160);
}

export function base(e) {
  const militar = 20 * pos(e.mil), gend = e.gend ? 40 : 0;
  const fam = 40 * pos(e.integ) + (e.solt ? 35 : 0) + 30 * pos(e.m5) + 20 * pos(e.m618) + 30 * pos(e.disc)
    + (e.edad60 ? 150 : 0) + 30 * pos(e.may60) + (e.valech ? 300 : 0) + (e.destr ? 50 : 0) + 40 * pos(e.bomb) + Math.max(militar, gend);
  const p = Math.max(1, pos(e.pers)), d = Math.max(1, pos(e.dorm)), ix = p / d;
  const hac = ix > 3.5 ? 270 : ix > 3 ? 135 : ix > 2.5 ? 90 : ix > 2 ? 45 : 0;
  const arr = Math.min(240, 80 * Math.floor(pos(e.arr) / 12));
  return { fam, hac, arr, ix, conflict: militar > 0 && gend > 0 };
}

// sems: saldos promedio de los 4 semestres (más reciente primero).
export function permanencia(saldo, sems) {
  let total = 0;
  const detalle = SEMESTRES.map(([, k], i) => {
    const v = parseFloat(sems[i]);
    const minimo = k * saldo;
    const ok = isFinite(v) && saldo > 0 && v >= minimo;
    if (ok) total += 25;
    return { minimo, ok };
  });
  return { total, detalle };
}

export function elegibilidad(e, t, ufs, min) {
  const rsh = +e.rsh, lim = RSHLIM[t] ? (e.edad60 ? 90 : RSHLIM[t]) : null;
  if (ufs < min) return 'Falta ahorro';
  if (lim && rsh > lim) return `Tu RSH supera el ${lim}%`;
  return 'Sí';
}

export function corte(region, t) {
  return t == 2 ? CORTE2[region] : t == 3 ? CORTE3[region] : undefined;
}

// Puntaje completo con los datos actuales.
export function puntaje(e) {
  const t = +e.tramo, uf = pos(e.uf) || 1, min = pos(e.min), saldo = pos(e.saldo), ufs = saldo / uf;
  const b = base(e), pm = permanencia(saldo, e.sems), ant = 25 * pos(e.llam);
  const ap = ahorroPts(ufs, min, t);
  const tot = b.fam + b.hac + (ap || 0) + pm.total + ant + b.arr;
  return { t, uf, min, saldo, ufs, b, pm, ant, ap, tot, el: elegibilidad(e, t, ufs, min), c: corte(e.region, t) };
}

// Puntaje proyectado con un saldo futuro (sin permanencia).
export function puntajeFuturo(e, saldoFinal, llamF) {
  const t = +e.tramo, uf = pos(e.uf) || 1, min = pos(e.min), b = base(e);
  const a = ahorroPts(saldoFinal / uf, min, t);
  return a === null ? null : b.fam + b.hac + b.arr + 25 * pos(llamF) + a;
}

// Depósito diario mínimo (en pesos, redondeado a $100) para igualar el corte a n días. null si no alcanza.
export function depositoNecesario(e, n, llamF, c) {
  const saldo = pos(e.saldo), score = d => puntajeFuturo(e, saldo + d * n, llamF);
  let lo = 0, hi = 500000;
  if ((score(hi) ?? 0) < c) return null;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; ((score(m) ?? -1) >= c) ? hi = m : lo = m; }
  return Math.ceil(hi / 100) * 100;
}
