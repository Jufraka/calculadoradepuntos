// Lectura de la tabla de UF del SII y manejo del CSV. Sin dependencias.
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

// Devuelve [{fecha:'YYYY-MM-DD', valor:number}] desde el HTML de https://www.sii.cl/valores_y_fechas/uf/ufAAAA.htm
export function parsearSII(html, anio) {
  const out = [];
  MESES.forEach((mes, i) => {
    const m = html.match(new RegExp(`id='mes_${mes}'([\\s\\S]*?)(?=id='mes_|$)`));
    if (!m) return;
    for (const c of m[1].matchAll(/<strong>(\d{1,2})<\/strong><\/th>\s*<td[^>]*>([\d.,]+)<\/td>/g)) {
      const valor = parseFloat(c[2].replace(/\./g, '').replace(',', '.'));
      if (isFinite(valor) && valor > 0) {
        out.push({ fecha: `${anio}-${String(i + 1).padStart(2, '0')}-${String(+c[1]).padStart(2, '0')}`, valor });
      }
    }
  });
  return out;
}

export function leerCSV(texto) {
  return texto.split(/\r?\n/).slice(1).filter(Boolean).map(l => {
    const [fecha, valor, fuente] = l.split(',');
    return { fecha, valor: parseFloat(valor), fuente };
  }).filter(r => isFinite(r.valor));
}

export function escribirCSV(filas) {
  return 'fecha,valor,fuente\n' + filas.map(r => `${r.fecha},${r.valor},${r.fuente}`).join('\n') + '\n';
}

// Une filas nuevas con las existentes (las nuevas pisan a las viejas) y ordena por fecha.
export function unir(viejas, nuevas) {
  const mapa = new Map(viejas.map(r => [r.fecha, r]));
  for (const r of nuevas) mapa.set(r.fecha, r);
  return [...mapa.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
