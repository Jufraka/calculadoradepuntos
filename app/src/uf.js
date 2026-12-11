// UF: lectura de uf.csv, valor del día, variación de 12 meses y proyección. Sin DOM.
export const VARIACION_RESPALDO = 0.045; // +4,5% en 2026, si no hay 12 meses de historia

export function leerCSV(texto) {
  return texto.split(/\r?\n/).slice(1).filter(Boolean).map(l => {
    const [fecha, valor, fuente] = l.split(',');
    return { fecha, valor: parseFloat(valor), fuente };
  }).filter(r => isFinite(r.valor)).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

// Última fila con fecha <= hoy (YYYY-MM-DD). null si no hay.
export function ufDelDia(filas, hoy) {
  let r = null;
  for (const f of filas) { if (f.fecha <= hoy) r = f; else break; }
  return r;
}

function restarAnio(iso) { const [y, m, d] = iso.split('-'); return `${+y - 1}-${m}-${d}`; }

// Variación entre la UF de hace un año y la de hoy. Respaldo si falta historia.
export function variacion12m(filas, hoy) {
  const a = ufDelDia(filas, hoy), b = ufDelDia(filas, restarAnio(hoy));
  if (!a || !b) return VARIACION_RESPALDO;
  const v = a.valor / b.valor - 1;
  return isFinite(v) && v > -0.2 && v < 0.5 ? v : VARIACION_RESPALDO;
}

// Valor esperado de la UF dentro de `dias`, con variación anual compuesta.
export function proyectar(uf, variacion, dias) {
  return uf * Math.pow(1 + variacion, Math.max(0, dias) / 365);
}
