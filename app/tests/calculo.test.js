import { describe, it, expect } from 'vitest';
import { ahorroPts, base, puntaje, puntajeFuturo, depositoNecesario, permanencia, elegibilidad, CORTE2 } from '../src/calculo.js';

// Caso real: postulante de Limache, tramo 2, Región de Valparaíso, vive solo (1 persona, 2 dormitorios).
const limache = {
  tramo: '2', rsh: '80', region: 'Valparaíso', edad60: false,
  integ: 0, m5: 0, m618: 0, disc: 0, may60: 0, mil: 0, bomb: 0,
  solt: false, gend: false, valech: false, destr: false,
  pers: 1, dorm: 2, saldo: 455000, uf: 41517.96, min: 40,
  sems: ['', '', '', ''], llam: 0, arr: 0,
};

describe('caso Limache', () => {
  it('da 321 puntos en el segundo llamado de 2027 con la meta de $5.320.000 y 1 llamado previo', () => {
    expect(puntajeFuturo(limache, 5320000, 1)).toBeCloseTo(321, 5);
  });
  it('supera el corte de Valparaíso (240,75)', () => {
    expect(321).toBeGreaterThan(CORTE2['Valparaíso']);
  });
  it('hoy aún no alcanza el mínimo de 40 UF (455.000 equivale a unas 11 UF)', () => {
    const r = puntaje(limache);
    expect(r.el).toBe('Falta ahorro');
    expect(r.ap).toBeNull();
    expect(r.b.hac).toBe(0);
  });
  it('con la meta de $5.320.000 ya cumple ahorro y RSH', () => {
    const r = puntaje({ ...limache, saldo: 5320000 });
    expect(r.el).toBe('Sí');
  });
  it('el depósito necesario para igualar el corte es menor que $15.000 diarios', () => {
    const n = 324; // días hasta el 31-10-2027 desde el 11-12-2026
    const d = depositoNecesario(limache, n, 1, CORTE2['Valparaíso']);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(15000);
  });
});

describe('ahorroPts', () => {
  it('es null bajo el mínimo y 0 justo en el mínimo', () => {
    expect(ahorroPts(39.9, 40, 2)).toBeNull();
    expect(ahorroPts(40, 40, 2)).toBe(0);
  });
  it('4 puntos por UF las primeras 60, 2 hasta 110, 1 hasta 160', () => {
    expect(ahorroPts(40 + 60, 40, 2)).toBe(240);
    expect(ahorroPts(40 + 110, 40, 2)).toBe(340);
    expect(ahorroPts(40 + 160, 40, 2)).toBe(390);
    expect(ahorroPts(40 + 200, 40, 2)).toBeCloseTo(392, 5);
  });
  it('vale la mitad en tramos 3 y 4', () => {
    expect(ahorroPts(80 + 60, 80, 3)).toBe(120);
  });
});

describe('grupo familiar y hacinamiento', () => {
  it('suma integrantes, menores y 60+', () => {
    const b = base({ ...limache, integ: 2, m5: 1, m618: 1, edad60: true });
    expect(b.fam).toBe(80 + 30 + 20 + 150);
  });
  it('Gendarmería y servicio militar no se suman: cuenta el mayor', () => {
    const b = base({ ...limache, gend: true, mil: 1 });
    expect(b.fam).toBe(40);
    expect(b.conflict).toBe(true);
  });
  it('hacinamiento por tramos de personas por dormitorio', () => {
    const h = (p, d) => base({ ...limache, pers: p, dorm: d }).hac;
    expect(h(4, 2)).toBe(0);
    expect(h(5, 2)).toBe(45);
    expect(h(3, 1)).toBe(90);
    expect(h(7, 2)).toBe(135);
    expect(h(4, 1)).toBe(270);
  });
  it('arriendo: 80 por cada 12 meses, máximo 240', () => {
    expect(base({ ...limache, arr: 24 }).arr).toBe(160);
    expect(base({ ...limache, arr: 100 }).arr).toBe(240);
  });
});

describe('permanencia y elegibilidad', () => {
  it('25 puntos por semestre que llega al porcentaje del saldo', () => {
    const saldo = 1000000;
    expect(permanencia(saldo, [750000, 500000, 250000, 125000]).total).toBe(100);
    expect(permanencia(saldo, [750000, 500000, 0, 0]).total).toBe(50);
    expect(permanencia(0, [1, 1, 1, 1]).total).toBe(0);
  });
  it('RSH sobre 80% no puede postular al tramo 2, salvo 60+ (hasta 90%)', () => {
    const e = { ...limache, rsh: '90' };
    expect(elegibilidad(e, 2, 100, 40)).toBe('Tu RSH supera el 80%');
    expect(elegibilidad({ ...e, edad60: true }, 2, 100, 40)).toBe('Sí');
    expect(elegibilidad(e, 3, 100, 80)).toBe('Sí');
  });
});
