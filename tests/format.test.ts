import { expect, it } from 'vitest';
import { formatQuantity, formatStage, formatStages } from '../src/builds/format';
import type { Quantity, Torque } from '../src/builds/schema';

it.each<[Quantity, string]>([
  [{ value: '24', unit: 'ft-lb' }, '24 ft-lb'],
  [{ value: '.004', unit: 'in' }, '.004"'],
  [{ range: ['15', '18'], unit: 'ft-lb' }, '15 to 18 ft-lb'],
  [{ range: ['.003', '.005'], unit: 'in' }, '.003 to .005"'],
  [{ value: '12', range: ['10.8', '14.5'], about: true, unit: 'ft-lb' }, 'about 12 ft-lb'],
  [{ text: 'snug' }, 'snug'],
])('%j', (q, s) => expect(formatQuantity(q)).toBe(s));

it('formats stages', () => {
  const t = (stages: Torque['stages']) => ({ id: 'T1', fastener: 'x', stages, final: { text: 'x' }, status: 'confirm', confirm: 'x' }) as Torque;
  const plain = t([{ value: '15' }, { value: '20' }, { value: '24' }]);
  expect(formatStages(plain, 'ft-lb')).toBe('15, 20, 24 ft-lb');
  expect(formatStage(plain, 1, 'ft-lb')).toBe('15 ft-lb');
  expect(formatStage(plain, 4, 'ft-lb')).toBeUndefined();
  expect(formatStages(t([{ value: '30' }, { angle: '90' }]), 'ft-lb')).toBe('30 ft-lb, then 90°');
});
