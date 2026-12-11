// Actualiza app/public/uf.csv con la UF oficial del SII (año actual y anterior).
// Uso: node scripts/actualizar-uf.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { parsearSII, leerCSV, escribirCSV, unir } from './uf-lib.mjs';

const ARCHIVO = new URL('../public/uf.csv', import.meta.url);
const anioActual = new Date().getFullYear();
const nuevas = [];

for (const anio of [anioActual - 1, anioActual, anioActual + 1]) {
  const url = `https://www.sii.cl/valores_y_fechas/uf/uf${anio}.htm`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'calculadora-ds1 (actualizacion diaria de UF)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const filas = parsearSII(await r.text(), anio).map(f => ({ ...f, fuente: 'SII' }));
    console.log(`${anio}: ${filas.length} valores`);
    nuevas.push(...filas);
  } catch (e) {
    console.error(`No se pudo leer ${url}: ${e.message}`);
  }
}

if (!nuevas.length) { console.error('Sin datos nuevos: se mantiene el archivo actual.'); process.exit(1); }

let viejas = [];
try { viejas = leerCSV(await readFile(ARCHIVO, 'utf8')); } catch {}
const todas = unir(viejas, nuevas);
await writeFile(ARCHIVO, escribirCSV(todas));
console.log(`uf.csv: ${todas.length} filas, de ${todas[0].fecha} a ${todas.at(-1).fecha}`);
