import { describe, it, expect } from 'vitest';
import { leerCSV, ufDelDia, variacion12m, proyectar, VARIACION_RESPALDO } from '../src/uf.js';
import { parsearSII, unir, escribirCSV, leerCSV as leerCSV2 } from '../scripts/uf-lib.mjs';

const csv = 'fecha,valor,fuente\n2025-12-11,39651.25,SII\n2026-12-10,41510,SII\n2026-12-11,41517.96,SII\n2026-12-12,41525.97,SII\n';

describe('uf.csv', () => {
  const filas = leerCSV(csv);
  it('lee las filas', () => expect(filas).toHaveLength(4));
  it('toma el valor del día o el último anterior', () => {
    expect(ufDelDia(filas, '2026-12-11').valor).toBe(41517.96);
    expect(ufDelDia(filas, '2026-12-20').fecha).toBe('2026-12-12');
    expect(ufDelDia(filas, '2024-01-01')).toBeNull();
  });
  it('calcula la variación de 12 meses', () => {
    expect(variacion12m(filas, '2026-12-11')).toBeCloseTo(41517.96 / 39651.25 - 1, 6);
  });
  it('usa +4,5% si falta historia', () => {
    expect(variacion12m(leerCSV('fecha,valor,fuente\n2026-12-11,41517.96,SII\n'), '2026-12-11')).toBe(VARIACION_RESPALDO);
  });
  it('proyecta con variación compuesta', () => {
    expect(proyectar(100, 0.05, 365)).toBeCloseTo(105, 6);
    expect(proyectar(100, 0.05, 0)).toBe(100);
  });
});

describe('lector del SII', () => {
  const html = `<div class='meses' id='mes_enero'><table><tr><th width='40'><strong>1</strong></th>
<td width='200'>38.419,17</td><th width='40'><strong>11</strong></th>
<td width='200'>38.500,00</td></tr></table></div><div class='meses' id='mes_febrero'><table><tr><th><strong>1</strong></th><td>38.600,50</td></tr></table></div>`;
  it('extrae fecha y valor con formato chileno', () => {
    expect(parsearSII(html, 2025)).toEqual([
      { fecha: '2025-01-01', valor: 38419.17 }, { fecha: '2025-01-11', valor: 38500 }, { fecha: '2025-02-01', valor: 38600.5 }]);
  });
  it('une sin duplicar y ordena; el CSV es de ida y vuelta', () => {
    const u = unir([{ fecha: '2025-01-02', valor: 1, fuente: 'SII' }], [{ fecha: '2025-01-01', valor: 2, fuente: 'SII' }, { fecha: '2025-01-02', valor: 3, fuente: 'SII' }]);
    expect(u.map(r => r.valor)).toEqual([2, 3]);
    expect(leerCSV2(escribirCSV(u))).toEqual(u);
  });
});
